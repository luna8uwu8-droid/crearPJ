do $$
declare out jsonb := '{}'; u uuid; rr public.pve_rangos; nuevo uuid;
begin
	out := out || jsonb_build_object('tabla', (select jsonb_agg(jsonb_build_object('m', medalla, 'pos', pos, 'pts', pts, 'j', juegos) order by medalla desc, pos) from public.rango_tabla()));
	out := out || jsonb_build_object('nombres', jsonb_build_array(public.pve_medalla_nombre(-1), public.pve_medalla_nombre(0), public.pve_medalla_nombre(2)));
	out := out || jsonb_build_object('pub_n', jsonb_array_length(public.ranking_publico()), 'pub0', public.ranking_publico()->0);
	-- jugador nuevo: arranca Unranked
	select id into nuevo from public.perfiles p where not exists (select 1 from public.pve_rangos r where r.usuario = p.id) limit 1;
	if nuevo is not null then rr := public.pve_rango(nuevo); out := out || jsonb_build_object('nuevo', rr.medalla, 'info', public.pve_rango_info(nuevo) - 'ultimo_cambio'); end if;
	-- Bronce fuera del top 15: forzar evaluación
	select usuario into u from public.rango_tabla() where medalla = 0 and pos > 15 limit 1;
	if u is not null then
		update public.pve_rangos set proxima_evaluacion = now() - interval '1 minute' where usuario = u;
		rr := public.pve_rango(u);
		out := out || jsonb_build_object('bronce_fuera', rr.medalla, 'hist', (select to_jsonb(h) - 'usuario' from public.pve_rangos_historial h where usuario = u order by id desc limit 1));
	end if;
	-- Oro en el top 15: no baja por top; con avance alto y fuera del top 10 no sube (simulado sin partidas: solo motivo)
	select usuario into u from public.rango_tabla() where medalla = 2 and pos <= 10 limit 1;
	update public.pve_rangos set proxima_evaluacion = now() - interval '1 minute' where usuario = u;
	rr := public.pve_rango(u);
	out := out || jsonb_build_object('oro_eval', rr.medalla, 'hist_oro', (select to_jsonb(h) - 'usuario' from public.pve_rangos_historial h where usuario = u order by id desc limit 1));
	raise exception 'R %', out;
end $$;
