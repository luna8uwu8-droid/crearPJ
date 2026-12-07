-- =============================================================================
-- Maledicta TCG · SOBRE NUEVO EJÉRCITO (06/12/2026)
--  · 7 cartas: las 9 cartas nuevas mezcladas con las cartas Comunes del catálogo.
--  · Cuesta 10% más que el Sobre Inauguración: 330 de oro y 24 Lunas.
--  · La Booster Box pasa a traer 8 Sobres Inauguración + 2 Sobres Nuevo Ejército,
--    con la garantía (2 Legendarias y 1 Shiny) repartida entre los 10.
--  · Queda INACTIVO hasta publicar el juego (ver 026_activar_anotador).
-- =============================================================================

-- Sobres con lista propia de cartas (null = todo el catálogo).
alter table public.catalogo_sobres add column if not exists cartas text[];

insert into public.catalogo_sobres (id, nombre, precio_lunas, precio_oro, cartas_por_sobre, pesos, peso_grimorio, prob_shiny, activo, cartas)
	select 'sobre_nuevo_ejercito', 'Sobre Nuevo Ejército', 24, 330, 7, '{"0": 70, "1": 20, "2": 8, "3": 2}'::jsonb, null,
		(select prob_shiny from public.catalogo_sobres where id = 'booster_inauguracion'), false, array['aethelon', 'dalia_drake', 'hoar', 'khazareth', 'lyra_de_aelthiriel', 'noire', 'obita_malverna_grimmbook', 'seth_darkheart', 'yukki', 'arenas_devoradoras', 'boveda_de_granito', 'caden', 'cristalizacion_terrenal', 'deshielo_primordial', 'dominio_de_las_dunas', 'espada_dentada', 'espinas_del_exilio', 'espinas_del_pantano', 'fango_corrosivo', 'fragmentos_de_hielo', 'garrote_con_clavos', 'hoz_de_guerra', 'hielo_quebradizo', 'idril', 'hua', 'inubriel', 'ladera_traicionera', 'lago_le_garde', 'llama_subterranea', 'lluvia_torrencial', 'mandibulas_del_cazador', 'mangual', 'manto_de_nieve', 'mayne_asceor', 'maza_de_puas', 'nina', 'placa_de_congelacion', 'pantano_de_los_condenados', 'prision_de_escarcha', 'raices_del_viejo_mundo', 'querubin', 'raices_traicioneras', 'tefi', 'velo_de_escarcha', 'vyke']
on conflict (id) do update set nombre = excluded.nombre, precio_lunas = excluded.precio_lunas, precio_oro = excluded.precio_oro,
	cartas_por_sobre = excluded.cartas_por_sobre, pesos = excluded.pesos, cartas = excluded.cartas;

-- Al abrir: si el sobre tiene lista propia, solo salen cartas de esa lista.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_abrir_sobre_online(text)'::regprocedure);
	if position('s.cartas is null' in d) = 0 then
		d := replace(d, 'from public.catalogo_cartas where activa', 'from public.catalogo_cartas where activa and (s.cartas is null or id = any(s.cartas))');
		d := replace(d, '		select id into v_carta from public.catalogo_cartas
			where activa and rareza = v_rareza',
			'		select id into v_carta from public.catalogo_cartas
			where activa and (s.cartas is null or id = any(s.cartas)) and rareza = v_rareza');
		if position('where activa and (s.cartas is null or id = any(s.cartas)) and rareza = v_rareza' in d) = 0 then
			raise exception 'No se pudo aplicar la lista del sobre';
		end if;
		execute d;
	end if;
end $$;

-- Garantía de la caja: una sola cuenta para los 10 sobres (de los dos tipos).
alter table public.cajas_garantia drop constraint if exists cajas_garantia_sobre_fkey;
update public.cajas_garantia set sobre = 'caja' where sobre = 'booster_inauguracion';

create or replace function public.mp_comprar_caja(p_referencia text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_ref text; v_saldo bigint; v_precio int := coalesce(public.mp_cfg('caja_precio_lunas'), 250);
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_referencia is null or char_length(p_referencia) < 8 or char_length(p_referencia) > 64 then raise exception 'Referencia inválida.'; end if;
	if not exists (select 1 from public.catalogo_sobres where id = 'sobre_nuevo_ejercito' and activo) then
		raise exception 'La Booster Box todavía no está a la venta.';
	end if;
	v_ref := v_uid::text || ':caja:' || p_referencia;
	perform pg_advisory_xact_lock(hashtextextended('mp_compra:' || v_ref, 0));
	if exists (select 1 from public.movimientos_luna where tipo = 'gasto' and referencia = v_ref) then
		select saldo into v_saldo from public.saldos_luna where usuario = v_uid;
		return jsonb_build_object('repetida', true, 'saldo', v_saldo);
	end if;
	v_saldo := public.aplicar_movimiento(v_uid, -v_precio::bigint, 'gasto', v_ref, 'Booster Box (8 Inauguración + 2 Nuevo Ejército)');
	insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, 'booster_inauguracion', 8), (v_uid, 'sobre_nuevo_ejercito', 2)
		on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
	insert into public.cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes)
		values (v_uid, 'caja', 10, coalesce(public.mp_cfg('caja_legendarias'), 2), coalesce(public.mp_cfg('caja_shiny'), 1))
		on conflict (usuario, sobre) do update set
			sobres_restantes = cajas_garantia.sobres_restantes + excluded.sobres_restantes,
			legendarias_pendientes = cajas_garantia.legendarias_pendientes + excluded.legendarias_pendientes,
			shiny_pendientes = cajas_garantia.shiny_pendientes + excluded.shiny_pendientes,
			actualizado = now();
	perform public.mp_auditar('compra_caja', v_uid, null, jsonb_build_object('inauguracion', 8, 'nuevo_ejercito', 2, 'lunas', v_precio));
	return jsonb_build_object('repetida', false, 'saldo', v_saldo);
end $$;
revoke all on function public.mp_comprar_caja(text) from public, anon;
grant execute on function public.mp_comprar_caja(text) to authenticated;

-- La garantía cuenta los sobres de la caja de cualquiera de los dos tipos; la
-- Legendaria forzada sale de las cartas que puede traer ESE sobre.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_aplicar_garantia(uuid,text,jsonb)'::regprocedure);
	if position('''caja''' in d) = 0 then
		d := replace(d, '	select * into g from public.cajas_garantia where usuario = p_uid and sobre = p_sobre for update;',
'	if p_sobre not in (''booster_inauguracion'', ''sobre_nuevo_ejercito'') then return v_res; end if;
	select * into g from public.cajas_garantia where usuario = p_uid and sobre = ''caja'' for update;');
		d := replace(d, '			select id into v_carta from public.catalogo_cartas where activa and rareza = 3 order by random() limit 1;',
'			select id into v_carta from public.catalogo_cartas c where c.activa and c.rareza = 3
				and ((select cartas from public.catalogo_sobres where id = p_sobre) is null
					or c.id in (select unnest(cartas) from public.catalogo_sobres where id = p_sobre)) order by random() limit 1;');
		d := replace(d, '		where usuario = p_uid and sobre = p_sobre;
	delete from public.cajas_garantia where usuario = p_uid and sobre = p_sobre and sobres_restantes <= 0;',
'		where usuario = p_uid and sobre = ''caja'';
	delete from public.cajas_garantia where usuario = p_uid and sobre = ''caja'' and sobres_restantes <= 0;');
		if position('sobre = ''caja'' for update' in d) = 0 or position('c.id in (select unnest' in d) = 0
				or position('sobre = ''caja'' and sobres_restantes' in d) = 0 then
			raise exception 'No se pudo actualizar la garantía';
		end if;
		execute d;
	end if;
end $$;

-- Corrección: la lista del sobre se compara con IN (unnest(...)).
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_aplicar_garantia(uuid,text,jsonb)'::regprocedure);
	if position('c.id = any((select cartas' in d) > 0 then
		d := replace(d, 'or c.id = any((select cartas from public.catalogo_sobres where id = p_sobre)))',
			'or c.id in (select unnest(cartas) from public.catalogo_sobres where id = p_sobre))');
		execute d;
	end if;
end $$;
