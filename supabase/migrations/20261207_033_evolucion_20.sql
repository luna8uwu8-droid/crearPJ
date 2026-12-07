-- =============================================================================
-- Maledicta TCG · Evolución (Dupes): 20 cartas = 1 de la rareza siguiente (07/12/2026)
--
-- Error encontrado: mp_evolucionar guardaba la carta principal y además gastaba
-- 20 copias: cada evolución consumía 21 cartas. Con 20 Comunes no se podía
-- evolucionar y con 21 no quedaba ningún sobrante.
--
-- Regla correcta: cada evolución usa exactamente 20 cartas del mismo personaje y
-- la misma rareza actual: 1 de ellas sube a la rareza siguiente (conserva su id,
-- su mazo y su Shiny) y las otras 19 se gastan. Los sobrantes no se tocan.
-- Las copias que se gastan nunca son Shiny, ni están en un mazo, ni en un
-- intercambio. La principal tampoco puede estar ofrecida en un intercambio.
-- Todo en el servidor, con bloqueo por jugador (sin carreras ni duplicados).
-- =============================================================================

alter table public.evoluciones add column if not exists restituida boolean not null default false;

-- Una evolución sobre una carta principal ya bloqueada (interno).
create or replace function public.mp_evolucionar_una(p_uid uuid, p_carta uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c public.cartas_online; k public.catalogo_cartas; v_actual int; v_n int; v_ids uuid[]; v_cuantas int;
begin
	select * into c from public.cartas_online where id = p_carta for update;
	if not found or c.dueno is distinct from p_uid then raise exception 'Esa carta no es tuya.'; end if;
	if c.bloqueo_intercambio is not null then raise exception 'Esa carta está ofrecida en un intercambio.'; end if;
	select * into k from public.catalogo_cartas where id = c.carta_id;
	if not found or k.tipo not in (0, 3) then raise exception 'Solo evolucionan Personajes y Equipamientos.'; end if;
	v_actual := coalesce(c.rareza_evo, k.rareza);
	if v_actual >= 4 then raise exception 'Esta carta ya es Mítica: es la rareza máxima.'; end if;
	v_n := coalesce(public.mp_cfg('evolucion_copias'), 20);      -- cartas por evolución (la principal incluida)
	select array_agg(id) into v_ids from (
		select id from public.cartas_online
		where dueno = p_uid and carta_id = c.carta_id and id <> c.id and not shiny
			and coalesce(rareza_evo, k.rareza) = v_actual
			and mazo is null and bloqueo_intercambio is null
		order by obtenida desc, id limit v_n - 1 for update) x;
	v_cuantas := coalesce(array_length(v_ids, 1), 0);
	if v_cuantas < v_n - 1 then
		raise exception 'Necesitás % cartas de esta carta con la misma rareza (tenés % libres + la principal).', v_n, v_cuantas;
	end if;
	delete from public.cartas_online where id = any (v_ids);
	update public.cartas_online set rareza_evo = v_actual + 1 where id = c.id;
	insert into public.evoluciones (usuario, carta, carta_id, desde, hasta, consumidas, restituida)
		values (p_uid, c.id, c.carta_id, v_actual, v_actual + 1, to_jsonb(v_ids), true);
	perform public.mp_auditar('evolucion', p_uid, c.id,
		jsonb_build_object('carta', c.carta_id, 'desde', v_actual, 'hasta', v_actual + 1, 'usadas', v_n));
	return jsonb_build_object('carta', c.id, 'carta_id', c.carta_id, 'desde', v_actual, 'hasta', v_actual + 1, 'consumidas', v_n);
end $$;
revoke all on function public.mp_evolucionar_una(uuid, uuid) from public, anon, authenticated;

-- Evolucionar una carta elegida (una vez).
create or replace function public.mp_evolucionar(p_carta uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('coleccion:' || v_uid::text, 0));
	return public.mp_evolucionar_una(v_uid, p_carta);
end $$;
revoke all on function public.mp_evolucionar(uuid) from public, anon;
grant execute on function public.mp_evolucionar(uuid) to authenticated;

-- Evolucionar varias veces seguidas un personaje de una rareza (p. ej. 400 Comunes → 20 Raras).
-- En cada vuelta la principal es: la Shiny, después una que esté en un mazo, después la más antigua.
create or replace function public.mp_evolucionar_lote(p_carta_id text, p_rareza int, p_veces int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); k public.catalogo_cartas; v_principal uuid; v_hechas int := 0; v_libres int; i int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_veces is null or p_veces < 1 or p_veces > 500 then raise exception 'Cantidad inválida.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('coleccion:' || v_uid::text, 0));
	select * into k from public.catalogo_cartas where id = p_carta_id;
	if not found then raise exception 'Esa carta no existe.'; end if;
	for i in 1 .. p_veces loop
		select id into v_principal from public.cartas_online
			where dueno = v_uid and carta_id = p_carta_id and coalesce(rareza_evo, k.rareza) = p_rareza
				and bloqueo_intercambio is null
			order by shiny desc, (mazo is not null) desc, obtenida asc, id limit 1;
		exit when v_principal is null;
		select count(*) into v_libres from public.cartas_online
			where dueno = v_uid and carta_id = p_carta_id and coalesce(rareza_evo, k.rareza) = p_rareza
				and id <> v_principal and not shiny and mazo is null and bloqueo_intercambio is null;
		exit when v_libres < coalesce(public.mp_cfg('evolucion_copias'), 20) - 1;
		perform public.mp_evolucionar_una(v_uid, v_principal);
		v_hechas := v_hechas + 1;
		v_principal := null;
	end loop;
	if v_hechas = 0 then
		raise exception 'Necesitás % cartas de esta carta con la misma rareza para evolucionar.', coalesce(public.mp_cfg('evolucion_copias'), 20);
	end if;
	return jsonb_build_object('carta_id', p_carta_id, 'desde', p_rareza, 'hasta', p_rareza + 1, 'evoluciones', v_hechas);
end $$;
revoke all on function public.mp_evolucionar_lote(text, int, int) from public, anon;
grant execute on function public.mp_evolucionar_lote(text, int, int) to authenticated;

-- Devolver la carta de más que se gastó en cada evolución anterior a este arreglo
-- (con la rareza que tenía). Una sola vez por evolución.
do $$
declare e record;
begin
	for e in select ev.id, ev.usuario, ev.carta_id, ev.desde, k.rareza base
			from public.evoluciones ev join public.catalogo_cartas k on k.id = ev.carta_id
			where not ev.restituida for update of ev loop
		insert into public.cartas_online (dueno, carta_id, shiny, origen, rareza_evo)
			values (e.usuario, e.carta_id, false, 'restitucion_evolucion',
				case when e.desde > e.base then e.desde else null end);
		update public.evoluciones set restituida = true where id = e.id;
		perform public.mp_auditar('evolucion_restitucion', e.usuario, null,
			jsonb_build_object('evolucion', e.id, 'carta', e.carta_id, 'rareza', e.desde));
	end loop;
end $$;
