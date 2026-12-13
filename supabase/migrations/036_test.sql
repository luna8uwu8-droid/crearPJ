do $$ declare a uuid := 'c8e7151d-4645-4853-81be-2bede028c468'; b uuid := '857d29f8-612b-4ad6-b158-67a5a86b2174'; p uuid; out text;
begin
  insert into public.partidas (jugador_a, jugador_b, nombre_a, nombre_b, turno_de, ranked) values (a, b, 'a', 'b', a, true) returning id into p;
  insert into public.partidas_acciones (partida, usuario, version, accion) select p, a, g, '{}'::jsonb from generate_series(1, 3) g;
  update public.partidas set estado = 'finalizada', ganador = a, perdedor = b, resultado = 'victoria', finalizada = now() where id = p;
  select string_agg(mision || '=' || progreso, ', ') into out from public.pase_misiones_progreso where usuario in (a, b) and mision in ('t1_t_ranked', 't1_t_online');
  raise exception 'R % · activas campeones=%', out, (select activa from public.pase_misiones where id = 't1_t_campeones');
end $$;
