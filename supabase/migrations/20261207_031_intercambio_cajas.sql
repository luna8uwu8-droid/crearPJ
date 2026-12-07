-- =============================================================================
-- Maledicta TCG · Booster Box en los intercambios (07/12/2026)
-- Una Booster Box cerrada se puede ofrecer como un ítem más. Al cambiarla se
-- mueve la caja completa: sus 10 sobres (8 Inauguración + 2 Nuevo Ejército)
-- y su garantía (2 Legendarias + 1 Shiny), que el que la recibe conserva.
-- Solo cuentan las cajas enteras: si ya abriste sobres de una caja, esa caja
-- no se puede cambiar como caja (sus sobres sueltos sí).
-- Todo lo valida y lo mueve el servidor.
-- =============================================================================
alter table public.intercambios add column if not exists cajas_a int not null default 0 check (cajas_a >= 0);
alter table public.intercambios add column if not exists cajas_b int not null default 0 check (cajas_b >= 0);

-- Cajas enteras que tiene un jugador (sin abrir ningún sobre de ellas).
create or replace function public.mp_cajas_enteras(p_uid uuid) returns int
language sql stable security definer set search_path = public as $$
	select coalesce((
		select greatest(0, least(
			coalesce((g.detalle ->> 'booster_inauguracion')::int, 0) / 8,
			coalesce((g.detalle ->> 'sobre_nuevo_ejercito')::int, 0) / 2,
			g.sobres_restantes / 10,
			g.legendarias_pendientes / 2,
			g.shiny_pendientes,
			coalesce((select cantidad from public.sobres_online where usuario = p_uid and sobre = 'booster_inauguracion'), 0) / 8,
			coalesce((select cantidad from public.sobres_online where usuario = p_uid and sobre = 'sobre_nuevo_ejercito'), 0) / 2))
		from public.cajas_garantia g where g.usuario = p_uid and g.sobre = 'caja'), 0)
$$;
revoke all on function public.mp_cajas_enteras(uuid) from public, anon, authenticated;

create or replace function public.mp_mis_cajas() returns int
language sql stable security definer set search_path = public as $$
	select public.mp_cajas_enteras(auth.uid())
$$;
revoke all on function public.mp_mis_cajas() from public, anon;
grant execute on function public.mp_mis_cajas() to authenticated;

-- ¿Alcanza lo que tiene el jugador para dar estas cajas y estos sobres sueltos a la vez?
create or replace function public.mp_puede_dar(p_uid uuid, p_cajas int, p_sobres jsonb) returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
	if p_cajas <= 0 then return true; end if;
	if p_cajas > public.mp_cajas_enteras(p_uid) then return false; end if;
	if coalesce((p_sobres ->> 'booster_inauguracion')::int, 0) + 8 * p_cajas
			> coalesce((select cantidad from public.sobres_online where usuario = p_uid and sobre = 'booster_inauguracion'), 0)
		or coalesce((p_sobres ->> 'sobre_nuevo_ejercito')::int, 0) + 2 * p_cajas
			> coalesce((select cantidad from public.sobres_online where usuario = p_uid and sobre = 'sobre_nuevo_ejercito'), 0) then
		return false;
	end if;
	return true;
end $$;
revoke all on function public.mp_puede_dar(uuid, int, jsonb) from public, anon, authenticated;

-- Oferta con cajas: hace lo mismo que la oferta de Lunas y sobres y además guarda las cajas.
create or replace function public.intercambio_ofertar_extra(p_id uuid, p_lunas bigint, p_sobres jsonb, p_cajas int, p_version int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v public.intercambios; v_soy_a boolean;
begin
	if p_cajas is null or p_cajas < 0 or p_cajas > 100 then raise exception 'Cantidad de cajas inválida.'; end if;
	perform public.intercambio_ofertar_extra(p_id, p_lunas, p_sobres, p_version);
	select * into v from public.intercambios where id = p_id for update;
	v_soy_a := v_uid = v.jugador_a;
	if not public.mp_puede_dar(v_uid, p_cajas, case when v_soy_a then v.sobres_a else v.sobres_b end) then
		raise exception 'No tenés tantas Booster Box cerradas (o los sobres sueltos que ofreciste son de esas cajas).';
	end if;
	update public.intercambios set
		cajas_a = case when v_soy_a then p_cajas else cajas_a end,
		cajas_b = case when v_soy_a then cajas_b else p_cajas end
		where id = p_id returning * into v;
	if p_cajas > 0 then
		perform public.mp_auditar('intercambio_oferta_cajas', v_uid, p_id, jsonb_build_object('cajas', p_cajas, 'version', v.version));
	end if;
	return to_jsonb(v);
end $$;
revoke all on function public.intercambio_ofertar_extra(uuid, bigint, jsonb, int, int) from public, anon;
grant execute on function public.intercambio_ofertar_extra(uuid, bigint, jsonb, int, int) to authenticated;

-- Al confirmar: primero se valida TODO lo extra (Lunas, sobres y cajas) y recién
-- ahí se mueven las cajas. Devuelve el motivo si algo no alcanza ('' si está bien).
create or replace function public.mp_intercambio_cajas(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v public.intercambios; r record; g public.cajas_garantia;
begin
	select * into v from public.intercambios where id = p_id for update;
	if v.cajas_a + v.cajas_b = 0 then return ''; end if;
	perform 1 from public.cajas_garantia where usuario in (v.jugador_a, v.jugador_b) and sobre = 'caja' for update;
	perform 1 from public.sobres_online where usuario in (v.jugador_a, v.jugador_b) for update;
	if v.lunas_a > coalesce((select saldo from public.saldos_luna where usuario = v.jugador_a), 0)
			or v.lunas_b > coalesce((select saldo from public.saldos_luna where usuario = v.jugador_b), 0) then
		return 'Uno de los jugadores ya no tiene las Lunas ofrecidas.';
	end if;
	if not public.mp_puede_dar(v.jugador_a, v.cajas_a, v.sobres_a) or not public.mp_puede_dar(v.jugador_b, v.cajas_b, v.sobres_b) then
		return 'Uno de los jugadores ya no tiene las Booster Box ofrecidas.';
	end if;
	-- Los sobres sueltos de otros tipos también se validan acá (todo o nada).
	for r in select x.de, s.key k, s.value::int n
			from (values (v.jugador_a, v.sobres_a), (v.jugador_b, v.sobres_b)) x(de, sobres),
				jsonb_each_text(x.sobres) s loop
		if r.n > coalesce((select cantidad from public.sobres_online where usuario = r.de and sobre = r.k), 0) then
			return 'Uno de los jugadores ya no tiene los sobres ofrecidos.';
		end if;
	end loop;
	for r in select * from (values (v.jugador_a, v.jugador_b, v.cajas_a), (v.jugador_b, v.jugador_a, v.cajas_b)) x(de, para, n) where n > 0 loop
		-- Sale de quien la da: 10 sobres y su garantía.
		update public.cajas_garantia set
			sobres_restantes = sobres_restantes - 10 * r.n,
			legendarias_pendientes = legendarias_pendientes - 2 * r.n,
			shiny_pendientes = shiny_pendientes - r.n,
			detalle = jsonb_build_object(
				'booster_inauguracion', (detalle ->> 'booster_inauguracion')::int - 8 * r.n,
				'sobre_nuevo_ejercito', (detalle ->> 'sobre_nuevo_ejercito')::int - 2 * r.n),
			actualizado = now()
			where usuario = r.de and sobre = 'caja';
		delete from public.cajas_garantia where usuario = r.de and sobre = 'caja' and sobres_restantes <= 0;
		update public.sobres_online set cantidad = cantidad - 8 * r.n where usuario = r.de and sobre = 'booster_inauguracion';
		update public.sobres_online set cantidad = cantidad - 2 * r.n where usuario = r.de and sobre = 'sobre_nuevo_ejercito';
		-- Entra a quien la recibe.
		insert into public.cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes, detalle)
			values (r.para, 'caja', 10 * r.n, 2 * r.n, r.n,
				jsonb_build_object('booster_inauguracion', 8 * r.n, 'sobre_nuevo_ejercito', 2 * r.n))
			on conflict (usuario, sobre) do update set
				sobres_restantes = cajas_garantia.sobres_restantes + excluded.sobres_restantes,
				legendarias_pendientes = cajas_garantia.legendarias_pendientes + excluded.legendarias_pendientes,
				shiny_pendientes = cajas_garantia.shiny_pendientes + excluded.shiny_pendientes,
				detalle = jsonb_build_object(
					'booster_inauguracion', coalesce((cajas_garantia.detalle ->> 'booster_inauguracion')::int, 0) + 8 * r.n,
					'sobre_nuevo_ejercito', coalesce((cajas_garantia.detalle ->> 'sobre_nuevo_ejercito')::int, 0) + 2 * r.n),
				actualizado = now();
		insert into public.sobres_online (usuario, sobre, cantidad) values
			(r.para, 'booster_inauguracion', 8 * r.n), (r.para, 'sobre_nuevo_ejercito', 2 * r.n)
			on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
		perform public.mp_auditar('intercambio_cajas', r.de, p_id, jsonb_build_object('para', r.para, 'cajas', r.n));
	end loop;
	return '';
end $$;
revoke all on function public.mp_intercambio_cajas(uuid) from public, anon, authenticated;

-- Una propuesta puede tener solo cajas, y las cajas se validan/mueven antes que el resto.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.intercambio_confirmar(uuid,integer)'::regprocedure);
	if position('mp_intercambio_cajas' in d) = 0 then
		d := replace(d, '			and v.sobres_a = ''{}''::jsonb and v.sobres_b = ''{}''::jsonb then',
			'			and v.sobres_a = ''{}''::jsonb and v.sobres_b = ''{}''::jsonb and v.cajas_a + v.cajas_b = 0 then');
		d := replace(d, '		v_motivo := nullif(public.mp_intercambio_extras(p_id), '''');',
			'		v_motivo := nullif(public.mp_intercambio_cajas(p_id), '''');
		if v_motivo is null then
			v_motivo := nullif(public.mp_intercambio_extras(p_id), '''');
		end if;');
		if position('mp_intercambio_cajas' in d) = 0 or position('v.cajas_a + v.cajas_b = 0' in d) = 0 then
			raise exception 'No se pudo enganchar las cajas en intercambio_confirmar';
		end if;
		execute d;
	end if;
end $$;
