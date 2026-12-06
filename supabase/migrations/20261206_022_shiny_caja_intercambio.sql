-- =============================================================================
-- Maledicta TCG · ANOTADOR (06/12/2026)
--  1) Shiny: probabilidad real 0,2% en todos los sobres (la interfaz muestra 0,2%).
--  2) Booster Box: 10 Sobres Inauguración por 250 Lunas que aseguran
--     2 Legendarias y 1 Shiny entre los 10 (garantía validada en el servidor).
--  3) Intercambios: además de cartas, se pueden ofrecer Monedas Luna y sobres cerrados.
-- =============================================================================

-- 1) Shiny 0,2 % -------------------------------------------------------------
update public.catalogo_sobres set prob_shiny = 0.002;
alter table public.catalogo_sobres alter column prob_shiny set default 0.002;

-- 2) Booster Box --------------------------------------------------------------
insert into public.mp_config (clave, valor, descripcion) values
	('caja_precio_lunas', '250', 'Precio en Lunas de la Booster Box'),
	('caja_sobres', '10', 'Sobres que trae la Booster Box'),
	('caja_legendarias', '2', 'Legendarias aseguradas en la Booster Box'),
	('caja_shiny', '1', 'Shiny aseguradas en la Booster Box')
on conflict (clave) do nothing;

-- Garantía pendiente por jugador y tipo de sobre: se cumple en los próximos sobres que abra.
create table if not exists public.cajas_garantia (
	usuario uuid not null references auth.users (id) on delete cascade,
	sobre text not null references public.catalogo_sobres (id),
	sobres_restantes int not null check (sobres_restantes >= 0),
	legendarias_pendientes int not null check (legendarias_pendientes >= 0),
	shiny_pendientes int not null check (shiny_pendientes >= 0),
	actualizado timestamptz not null default now(),
	primary key (usuario, sobre)
);
alter table public.cajas_garantia enable row level security;
drop policy if exists cajas_garantia_leer on public.cajas_garantia;
create policy cajas_garantia_leer on public.cajas_garantia for select to authenticated using (usuario = auth.uid());
revoke all on public.cajas_garantia from anon, authenticated;
grant select on public.cajas_garantia to authenticated;
grant all on public.cajas_garantia to service_role;

create or replace function public.mp_comprar_caja(p_referencia text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_ref text; v_saldo bigint; v_precio int := coalesce(public.mp_cfg('caja_precio_lunas'), 250);
	v_n int := coalesce(public.mp_cfg('caja_sobres'), 10); v_sobre text := 'booster_inauguracion';
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_referencia is null or char_length(p_referencia) < 8 or char_length(p_referencia) > 64 then raise exception 'Referencia inválida.'; end if;
	v_ref := v_uid::text || ':caja:' || p_referencia;
	perform pg_advisory_xact_lock(hashtextextended('mp_compra:' || v_ref, 0));
	if exists (select 1 from public.movimientos_luna where tipo = 'gasto' and referencia = v_ref) then
		select saldo into v_saldo from public.saldos_luna where usuario = v_uid;
		return jsonb_build_object('repetida', true, 'saldo', v_saldo,
			'sobres', (select cantidad from public.sobres_online where usuario = v_uid and sobre = v_sobre));
	end if;
	v_saldo := public.aplicar_movimiento(v_uid, -v_precio::bigint, 'gasto', v_ref, 'Booster Box (10 Sobres Inauguración)');
	insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, v_sobre, v_n)
		on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
	insert into public.cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes)
		values (v_uid, v_sobre, v_n, coalesce(public.mp_cfg('caja_legendarias'), 2), coalesce(public.mp_cfg('caja_shiny'), 1))
		on conflict (usuario, sobre) do update set
			sobres_restantes = cajas_garantia.sobres_restantes + excluded.sobres_restantes,
			legendarias_pendientes = cajas_garantia.legendarias_pendientes + excluded.legendarias_pendientes,
			shiny_pendientes = cajas_garantia.shiny_pendientes + excluded.shiny_pendientes,
			actualizado = now();
	perform public.mp_auditar('compra_caja', v_uid, null, jsonb_build_object('sobre', v_sobre, 'sobres', v_n, 'lunas', v_precio));
	return jsonb_build_object('repetida', false, 'saldo', v_saldo,
		'sobres', (select cantidad from public.sobres_online where usuario = v_uid and sobre = v_sobre));
end $$;
revoke all on function public.mp_comprar_caja(text) from public, anon;
grant execute on function public.mp_comprar_caja(text) to authenticated;

-- Garantía al abrir: se cuentan las Legendarias y Shiny que salen; en los últimos sobres
-- de la caja se fuerzan las que falten (la carta forzada reemplaza una de menor rareza).
create or replace function public.mp_aplicar_garantia(p_uid uuid, p_sobre text, p_cartas jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g public.cajas_garantia; v_res jsonb := p_cartas; v_leg int := 0; v_shiny int := 0; i int; e jsonb;
	v_forzar_leg int; v_carta text; v_id uuid;
begin
	select * into g from public.cajas_garantia where usuario = p_uid and sobre = p_sobre for update;
	if not found or g.sobres_restantes <= 0 then return v_res; end if;
	for i in 0 .. jsonb_array_length(v_res) - 1 loop
		e := v_res -> i;
		if (select rareza from public.catalogo_cartas where id = e ->> 'carta') = 3 then v_leg := v_leg + 1; end if;
		if (e ->> 'shiny')::boolean then v_shiny := v_shiny + 1; end if;
	end loop;
	-- Legendarias que faltan y que ya no entran en los sobres que quedan después de este.
	v_forzar_leg := greatest(0, (g.legendarias_pendientes - v_leg) - (g.sobres_restantes - 1));
	if g.sobres_restantes = 1 then v_forzar_leg := greatest(0, g.legendarias_pendientes - v_leg); end if;
	i := 0;
	while v_forzar_leg > 0 and i < jsonb_array_length(v_res) loop
		e := v_res -> i;
		if coalesce((select rareza from public.catalogo_cartas where id = e ->> 'carta'), 3) < 3 then
			select id into v_carta from public.catalogo_cartas where activa and rareza = 3 order by random() limit 1;
			if v_carta is not null then
				update public.cartas_online set carta_id = v_carta,
					shiny = shiny and (select shiny_posible from public.catalogo_cartas where id = v_carta)
					where id = (e ->> 'id')::uuid;
				v_res := jsonb_set(v_res, array[i::text], jsonb_build_object('id', (v_res -> i) ->> 'id', 'carta', v_carta,
					'shiny', (select shiny from public.cartas_online where id = ((v_res -> i) ->> 'id')::uuid)));
				v_leg := v_leg + 1;
				v_forzar_leg := v_forzar_leg - 1;
			end if;
		end if;
		i := i + 1;
	end loop;
	-- Shiny: en el último sobre de la caja, si todavía falta.
	if g.sobres_restantes = 1 and g.shiny_pendientes - v_shiny > 0 then
		for i in 0 .. jsonb_array_length(v_res) - 1 loop
			exit when g.shiny_pendientes - v_shiny <= 0;
			e := v_res -> i;
			if not (e ->> 'shiny')::boolean and (select shiny_posible from public.catalogo_cartas where id = e ->> 'carta') then
				update public.cartas_online set shiny = true where id = (e ->> 'id')::uuid;
				v_res := jsonb_set(v_res, array[i::text, 'shiny'], 'true'::jsonb);
				v_shiny := v_shiny + 1;
			end if;
		end loop;
	end if;
	update public.cajas_garantia set
		sobres_restantes = sobres_restantes - 1,
		legendarias_pendientes = greatest(0, legendarias_pendientes - v_leg),
		shiny_pendientes = greatest(0, shiny_pendientes - v_shiny),
		actualizado = now()
		where usuario = p_uid and sobre = p_sobre;
	delete from public.cajas_garantia where usuario = p_uid and sobre = p_sobre and sobres_restantes <= 0;
	return v_res;
end $$;
revoke all on function public.mp_aplicar_garantia(uuid, text, jsonb) from public, anon, authenticated;

do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_abrir_sobre_online(text)'::regprocedure);
	if position('mp_aplicar_garantia' in d) = 0 then
		d := replace(d, '	perform public.pase_evento(v_uid, ''sobre_abierto'');',
			'	v_res := public.mp_aplicar_garantia(v_uid, p_sobre, v_res);
	perform public.pase_evento(v_uid, ''sobre_abierto'');');
		if position('mp_aplicar_garantia' in d) = 0 then raise exception 'No se pudo enganchar la garantía'; end if;
		execute d;
	end if;
end $$;

-- 3) Intercambio con Lunas y sobres cerrados ----------------------------------
alter table public.intercambios add column if not exists lunas_a bigint not null default 0 check (lunas_a >= 0);
alter table public.intercambios add column if not exists lunas_b bigint not null default 0 check (lunas_b >= 0);
alter table public.intercambios add column if not exists sobres_a jsonb not null default '{}'::jsonb;
alter table public.intercambios add column if not exists sobres_b jsonb not null default '{}'::jsonb;

alter table public.movimientos_luna drop constraint if exists movimientos_luna_tipo_check;
alter table public.movimientos_luna add constraint movimientos_luna_tipo_check check (tipo = any (array[
	'compra_paypal', 'reembolso_paypal', 'ajuste_admin', 'gasto', 'premio_pase', 'intercambio']));

-- Lunas y sobres que ofrece cada jugador (las cartas se siguen ofreciendo con intercambio_ofertar).
create or replace function public.intercambio_ofertar_extra(p_id uuid, p_lunas bigint, p_sobres jsonb, p_version int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v public.intercambios; v_soy_a boolean; k text; v_n int; v_limpio jsonb := '{}';
begin
	select * into v from public.intercambios where id = p_id for update;
	if not found or v_uid not in (v.jugador_a, v.jugador_b) then raise exception 'El intercambio no existe.'; end if;
	if v.estado <> 'abierto' then raise exception 'El intercambio ya está cerrado (%).', v.estado; end if;
	if p_version is distinct from v.version then raise exception 'La propuesta cambió. Revisala de nuevo.'; end if;
	if p_lunas is null or p_lunas < 0 or p_lunas > 1000000 then raise exception 'Cantidad de Lunas inválida.'; end if;
	if p_lunas > coalesce((select saldo from public.saldos_luna where usuario = v_uid), 0) then
		raise exception 'No tenés tantas Lunas.';
	end if;
	if p_sobres is null or jsonb_typeof(p_sobres) <> 'object' then p_sobres := '{}'; end if;
	for k in select jsonb_object_keys(p_sobres) loop
		v_n := (p_sobres ->> k)::int;
		if v_n is null or v_n < 0 or v_n > 1000 then raise exception 'Cantidad de sobres inválida.'; end if;
		if v_n = 0 then continue; end if;
		if v_n > coalesce((select cantidad from public.sobres_online where usuario = v_uid and sobre = k), 0) then
			raise exception 'No tenés tantos sobres cerrados de ese tipo.';
		end if;
		v_limpio := v_limpio || jsonb_build_object(k, v_n);
	end loop;
	v_soy_a := v_uid = v.jugador_a;
	update public.intercambios set
		lunas_a = case when v_soy_a then p_lunas else lunas_a end,
		lunas_b = case when v_soy_a then lunas_b else p_lunas end,
		sobres_a = case when v_soy_a then v_limpio else sobres_a end,
		sobres_b = case when v_soy_a then sobres_b else v_limpio end,
		version = version + 1, confirmado_a = null, confirmado_b = null, actualizado = now()
		where id = p_id returning * into v;
	perform public.mp_auditar('intercambio_oferta_extra', v_uid, p_id,
		jsonb_build_object('lunas', p_lunas, 'sobres', v_limpio, 'version', v.version));
	return to_jsonb(v);
end $$;
revoke all on function public.intercambio_ofertar_extra(uuid, bigint, jsonb, int) from public, anon;
grant execute on function public.intercambio_ofertar_extra(uuid, bigint, jsonb, int) to authenticated;

-- Movimiento de Lunas y sobres al completar (dentro de intercambio_confirmar).
-- Devuelve el motivo de cancelación ('' si todo se pudo mover).
create or replace function public.mp_intercambio_extras(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v public.intercambios; k text; v_n int;
begin
	select * into v from public.intercambios where id = p_id for update;
	-- Validar primero (todo o nada).
	if v.lunas_a > coalesce((select saldo from public.saldos_luna where usuario = v.jugador_a for update), 0)
			or v.lunas_b > coalesce((select saldo from public.saldos_luna where usuario = v.jugador_b for update), 0) then
		return 'Uno de los jugadores ya no tiene las Lunas ofrecidas.';
	end if;
	for k in select jsonb_object_keys(v.sobres_a) loop
		if (v.sobres_a ->> k)::int > coalesce((select cantidad from public.sobres_online where usuario = v.jugador_a and sobre = k for update), 0) then
			return 'Uno de los jugadores ya no tiene los sobres ofrecidos.';
		end if;
	end loop;
	for k in select jsonb_object_keys(v.sobres_b) loop
		if (v.sobres_b ->> k)::int > coalesce((select cantidad from public.sobres_online where usuario = v.jugador_b and sobre = k for update), 0) then
			return 'Uno de los jugadores ya no tiene los sobres ofrecidos.';
		end if;
	end loop;
	-- Lunas (con registro en movimientos_luna para los dos).
	if v.lunas_a > 0 then
		perform public.aplicar_movimiento(v.jugador_a, -v.lunas_a, 'intercambio', 'intercambio:' || p_id || ':a', 'Intercambio: Lunas entregadas');
		perform public.aplicar_movimiento(v.jugador_b, v.lunas_a, 'intercambio', 'intercambio:' || p_id || ':a>b', 'Intercambio: Lunas recibidas');
	end if;
	if v.lunas_b > 0 then
		perform public.aplicar_movimiento(v.jugador_b, -v.lunas_b, 'intercambio', 'intercambio:' || p_id || ':b', 'Intercambio: Lunas entregadas');
		perform public.aplicar_movimiento(v.jugador_a, v.lunas_b, 'intercambio', 'intercambio:' || p_id || ':b>a', 'Intercambio: Lunas recibidas');
	end if;
	-- Sobres cerrados.
	for k in select jsonb_object_keys(v.sobres_a) loop
		v_n := (v.sobres_a ->> k)::int;
		update public.sobres_online set cantidad = cantidad - v_n where usuario = v.jugador_a and sobre = k;
		insert into public.sobres_online (usuario, sobre, cantidad) values (v.jugador_b, k, v_n)
			on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
	end loop;
	for k in select jsonb_object_keys(v.sobres_b) loop
		v_n := (v.sobres_b ->> k)::int;
		update public.sobres_online set cantidad = cantidad - v_n where usuario = v.jugador_b and sobre = k;
		insert into public.sobres_online (usuario, sobre, cantidad) values (v.jugador_a, k, v_n)
			on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
	end loop;
	return '';
end $$;
revoke all on function public.mp_intercambio_extras(uuid) from public, anon, authenticated;

do $$
declare d text;
begin
	d := pg_get_functiondef('public.intercambio_confirmar(uuid,integer)'::regprocedure);
	if position('mp_intercambio_extras' in d) = 0 then
		-- Una propuesta puede tener solo Lunas o sobres.
		d := replace(d, '	if jsonb_array_length(v.oferta_a) + jsonb_array_length(v.oferta_b) = 0 then
		raise exception ''No hay cartas en la propuesta.'';',
'	if jsonb_array_length(v.oferta_a) + jsonb_array_length(v.oferta_b) = 0 and v.lunas_a + v.lunas_b = 0
			and v.sobres_a = ''{}''::jsonb and v.sobres_b = ''{}''::jsonb then
		raise exception ''No hay nada en la propuesta.'';');
		-- Antes de mover las cartas, mover Lunas y sobres (si falla, se cancela todo).
		d := replace(d, '	if v_motivo is not null then
		perform public.mp_cerrar_intercambio(p_id, ''cancelado'', null, v_motivo);',
'	if v_motivo is null then
		v_motivo := nullif(public.mp_intercambio_extras(p_id), '''');
	end if;
	if v_motivo is not null then
		perform public.mp_cerrar_intercambio(p_id, ''cancelado'', null, v_motivo);');
		if position('mp_intercambio_extras' in d) = 0 or position('No hay nada en la propuesta' in d) = 0 then
			raise exception 'No se pudo enganchar Lunas/sobres en intercambio_confirmar';
		end if;
		execute d;
	end if;
end $$;
