-- =============================================================================
-- Maledicta TCG · 050: fechas de la Edición Navidad.
--  · ediciones_especiales.desde / hasta: la edición solo sale en los sobres entre esas fechas.
--  · Navidad termina sola el 2 de enero de 2027 a las 00:00 (hora de Buenos Aires).
--    Para extenderla: update public.ediciones_especiales set hasta = '...' where id = 'navidad';
--  · La web (sección TCG) lee estas fechas para mostrar el contador.
-- =============================================================================

alter table public.ediciones_especiales add column if not exists desde timestamptz;
alter table public.ediciones_especiales add column if not exists hasta timestamptz;
update public.ediciones_especiales set hasta = '2027-01-02 00:00:00-03' where id = 'navidad';

-- ---------------------------------------------------------------- abrir sobre (respeta las fechas)
create or replace function public.mp_abrir_sobre_online(p_sobre text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
	v_uid uuid := auth.uid(); s public.catalogo_sobres; v_cant int; v_peso_g numeric;
	v_grupos jsonb := '{}'; v_grupos_g jsonb := '{}'; v_total numeric; v_tiro numeric; v_clave text;
	v_rareza int; v_grimorio boolean; v_carta text; v_shiny boolean; v_id uuid; v_res jsonb := '[]';
	v_mezcla boolean; i int; k text; v_n_nuevas int := 0; v_ed public.ediciones_especiales;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into s from public.catalogo_sobres where id = p_sobre;
	if not found then raise exception 'Ese sobre no existe.'; end if;
	select cantidad into v_cant from public.sobres_online where usuario = v_uid and sobre = p_sobre for update;
	if coalesce(v_cant, 0) < 1 then raise exception 'No tenés sobres de ese tipo para abrir.'; end if;
	if (select count(*) from public.cartas_online where dueno = v_uid) + s.cartas_por_sobre > public.mp_cfg('max_cartas_online') then
		raise exception 'Tu colección online está llena (máximo % cartas).', public.mp_cfg('max_cartas_online');
	end if;
	update public.sobres_online set cantidad = cantidad - 1 where usuario = v_uid and sobre = p_sobre;
	insert into public.colecciones_online (usuario) values (v_uid) on conflict do nothing;

	v_mezcla := exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and tipo in (4, 5))
		and exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and tipo not in (4, 5));
	-- Pesos de los grupos que tienen cartas.
	for k in select jsonb_object_keys(s.pesos) loop
		if exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and rareza = k::int and (not v_mezcla or tipo not in (4, 5)))
				and (s.pesos ->> k)::numeric > 0 then
			v_grupos := v_grupos || jsonb_build_object(k, (s.pesos ->> k)::numeric);
		end if;
		if v_mezcla and exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and rareza = k::int and tipo in (4, 5))
				and (s.pesos ->> k)::numeric > 0 then
			v_grupos_g := v_grupos_g || jsonb_build_object(k, (s.pesos ->> k)::numeric);
		end if;
	end loop;
	if v_mezcla and v_grupos_g <> '{}'::jsonb then
		v_peso_g := coalesce(s.peso_grimorio, (s.pesos ->> '2')::numeric, 0);
		if v_peso_g > 0 then v_grupos := v_grupos || jsonb_build_object('-1', v_peso_g); end if;
	end if;
	if v_grupos = '{}'::jsonb then raise exception 'Este sobre no tiene cartas que puedan salir.'; end if;

	for i in 1 .. s.cartas_por_sobre loop
		-- 0) edición especial: cada carta del sobre tiene su probabilidad propia (Navidad: 1 %)
		v_carta := null;
		for v_ed in select * from public.ediciones_especiales
				where activa and prob > 0 and (desde is null or now() >= desde) and (hasta is null or now() < hasta) order by random() loop
			if random() < v_ed.prob then
				select id into v_carta from public.catalogo_cartas where activa and edicion = v_ed.id order by random() limit 1;
				exit when v_carta is not null;
			end if;
		end loop;
		if v_carta is null then
			-- 1) grupo
			select sum(value::numeric) into v_total from jsonb_each_text(v_grupos);
			v_tiro := random() * v_total;
			v_clave := null;
			for k in select key from jsonb_each_text(v_grupos) loop
				v_clave := k;
				v_tiro := v_tiro - (v_grupos ->> k)::numeric;
				exit when v_tiro < 0;
			end loop;
			v_grimorio := v_clave = '-1';
			-- 2) rareza dentro del Grimorio
			if v_grimorio then
				select sum(value::numeric) into v_total from jsonb_each_text(v_grupos_g);
				v_tiro := random() * v_total;
				for k in select key from jsonb_each_text(v_grupos_g) loop
					v_clave := k;
					v_tiro := v_tiro - (v_grupos_g ->> k)::numeric;
					exit when v_tiro < 0;
				end loop;
			end if;
			v_rareza := v_clave::int;
			-- 3) carta
			select id into v_carta from public.catalogo_cartas
				where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and rareza = v_rareza
					and (not v_mezcla or (tipo in (4, 5)) = v_grimorio)
				order by random() limit 1;
			if s.max_nuevas is not null and v_carta = any(coalesce(s.nuevas, '{}')) then
				if v_n_nuevas >= s.max_nuevas then
					v_carta := null;
					select id into v_carta from public.catalogo_cartas
						where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and not (id = any(s.nuevas)) and rareza = v_rareza
						order by random() limit 1;
					if v_carta is null then
						select id into v_carta from public.catalogo_cartas
							where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and not (id = any(s.nuevas)) and rareza = 0
							order by random() limit 1;
					end if;
				else
					v_n_nuevas := v_n_nuevas + 1;
				end if;
			end if;
		end if;
		-- 4) shiny
		v_shiny := random() < s.prob_shiny and (select shiny_posible from public.catalogo_cartas where id = v_carta);
		insert into public.cartas_online (dueno, carta_id, shiny, origen)
			values (v_uid, v_carta, v_shiny, 'sobre:' || p_sobre) returning id, shiny into v_id, v_shiny;
		v_res := v_res || jsonb_build_array(jsonb_build_object('id', v_id, 'carta', v_carta, 'shiny', v_shiny));
	end loop;
	v_res := public.mp_aplicar_garantia(v_uid, p_sobre, v_res);
	perform public.pase_evento(v_uid, 'sobre_abierto');
	perform public.mp_auditar('abrir_sobre', v_uid, null, jsonb_build_object('sobre', p_sobre, 'cartas', v_res));
	return jsonb_build_object('cartas', v_res, 'quedan', v_cant - 1);
end $function$;
