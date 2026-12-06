-- =============================================================================
-- Maledicta TCG · EVOLUCIÓN: las copias deben tener la MISMA rareza actual
--
-- Para subir una carta de rareza X a X+1 se consumen 20 copias de la misma
-- carta que también estén en rareza X (rareza base si no evolucionaron, o su
-- rareza evolucionada). Siguen sin consumirse Shiny, copias en mazos ni con
-- bloqueo de intercambio.
-- =============================================================================
create or replace function public.mp_evolucionar(p_carta uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); c public.cartas_online; k public.catalogo_cartas; v_actual int; v_n int;
	v_ids uuid[]; v_cuantas int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('coleccion:' || v_uid::text, 0));
	select * into c from public.cartas_online where id = p_carta for update;
	if not found or c.dueno is distinct from v_uid then raise exception 'Esa carta no es tuya.'; end if;
	select * into k from public.catalogo_cartas where id = c.carta_id;
	if not found or k.tipo not in (0, 3) then raise exception 'Solo evolucionan Personajes y Equipamientos.'; end if;
	v_actual := coalesce(c.rareza_evo, k.rareza);
	if v_actual >= 4 then raise exception 'Esta carta ya es Mítica: es la rareza máxima.'; end if;
	v_n := coalesce(public.mp_cfg('evolucion_copias'), 20);
	select array_agg(id) into v_ids from (
		select id from public.cartas_online
		where dueno = v_uid and carta_id = c.carta_id and id <> c.id and not shiny
			and coalesce(rareza_evo, k.rareza) = v_actual
			and mazo is null and bloqueo_intercambio is null
		order by obtenida desc, id limit v_n for update) x;
	v_cuantas := coalesce(array_length(v_ids, 1), 0);
	if v_cuantas < v_n then
		raise exception 'Necesitás % copias libres de esta carta con su misma rareza (fuera de los mazos y sin ser Shiny); tenés %.', v_n, v_cuantas;
	end if;
	delete from public.cartas_online where id = any (v_ids);
	update public.cartas_online set rareza_evo = v_actual + 1 where id = c.id;
	insert into public.evoluciones (usuario, carta, carta_id, desde, hasta, consumidas)
		values (v_uid, c.id, c.carta_id, v_actual, v_actual + 1, to_jsonb(v_ids));
	perform public.mp_auditar('evolucion', v_uid, c.id,
		jsonb_build_object('carta', c.carta_id, 'desde', v_actual, 'hasta', v_actual + 1, 'consumidas', v_n));
	return jsonb_build_object('carta', c.id, 'carta_id', c.carta_id, 'desde', v_actual, 'hasta', v_actual + 1, 'consumidas', v_n);
end $$;
revoke all on function public.mp_evolucionar(uuid) from public, anon;
grant execute on function public.mp_evolucionar(uuid) to authenticated;
