-- Prueba de 035 (todo se deshace al final con raise exception 'R ...').
create or replace function public.mp_en_linea(p_usuario uuid) returns boolean language sql as $$ select true $$;
create or replace function public.mp_requerir_sesion() returns uuid language sql as $$ select auth.uid() $$;
create or replace function public.mazo_exigir(p_usuario uuid, p_mazo integer, p_prefijo text default '') returns void language plpgsql as $$ begin end $$;
create or replace function public.mp_mazo_contenido(p_usuario uuid, p_mazo smallint) returns jsonb language sql as $$ select '["aethelon"]'::jsonb $$;

do $$
declare u1 uuid := 'c8e7151d-4645-4853-81be-2bede028c468'; u2 uuid := '857d29f8-612b-4ad6-b158-67a5a86b2174';
  u3 uuid; m3 smallint; r jsonb; p uuid; p2 uuid; pv uuid; pv3 uuid; out text := ''; x record; c record;
  procedure_dummy int;
begin
  -- Un jugador por debajo de Oro, con oro >= 5, sin partidas en curso y con un mazo con cartas.
  select co.dueno, co.mazo into u3, m3 from public.cartas_online co
    left join public.pve_rangos pr on pr.usuario = co.dueno
    where co.mazo is not null and coalesce(pr.medalla, 0) < 2
      and not exists (select 1 from public.mp_ocupacion o where o.usuario = co.dueno)
      and not exists (select 1 from public.pve_partidas pp where pp.usuario = co.dueno and pp.estado in ('creada','iniciada'))
      and public.pve_oro(co.dueno, false) >= 5 and public.pve_puede(co.dueno)
    group by co.dueno, co.mazo limit 1;
  out := out || format(E'u3=%s mazo=%s medalla=%s\n', u3, m3, public.rango_medalla_actual(u3));
  delete from public.mp_ocupacion where usuario in (u1, u2);
  update public.pve_partidas set estado = 'cancelada', resultado = 'cancelada', finalizada = now() where usuario in (u1, u2) and estado in ('creada','iniciada');

  -- 1) U1 (Oro) busca: queda buscando.
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  r := public.ranked_buscar(0::smallint); out := out || E'1 U1 buscar: ' || r::text || E'\n';
  -- 2) U3 (bajo Oro) busca: no se empareja con U1 enseguida (tolerancia 0).
  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  r := public.ranked_buscar(m3); out := out || E'2 U3 buscar: ' || (r ->> 'estado') || E'\n';
  -- 3) U2 (Oro) busca: se empareja con U1.
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  r := public.ranked_buscar(0::smallint); out := out || E'3 U2 buscar: ' || r::text || E'\n';
  p := (r ->> 'partida')::uuid;
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  r := public.ranked_estado(); out := out || E'3b U1 estado: ' || r::text || E'\n';
  select * into c from public.partidas where id = p;
  out := out || format(E'3c partida ranked=%s a=%s ocupacion=%s\n', c.ranked, c.jugador_a = u1, (select count(*) from public.mp_ocupacion where ref = p));
  -- 4) Termina: gana U1. Ambos cuentan (Ranked).
  update public.partidas set estado = 'finalizada', ganador = u1, perdedor = u2, resultado = 'victoria', finalizada = now() where id = p;
  delete from public.mp_ocupacion where ref = p;
  select * into c from public.partidas where id = p;
  out := out || format(E'4 cuenta a=%s b=%s\n', c.cuenta_rango_a, c.cuenta_rango_b);
  -- 5) Partida casual U1 (Oro) vs U3: para U1 no cuenta, para U3 sí.
  insert into public.partidas (jugador_a, jugador_b, nombre_a, nombre_b, turno_de) values (u1, u3, 'a', 'b', u1) returning id into p2;
  update public.partidas set estado = 'finalizada', ganador = u1, perdedor = u3, resultado = 'victoria', finalizada = now() where id = p2;
  select * into c from public.partidas where id = p2;
  out := out || format(E'5 casual cuenta U1=%s U3=%s\n', c.cuenta_rango_a, c.cuenta_rango_b);
  -- 6) Bot común: U1 (Oro) no cuenta.
  insert into public.pve_partidas (usuario, bot, nombre_bot, dificultad, estilo, prueba, mazo_jugador, mazo_bot, semilla)
    values (u1, 'bot_4_equilibrado_1', 'x', 4, 'equilibrado', false, '[]', '[]', 1) returning id into pv;
  update public.pve_partidas set estado = 'finalizada', resultado = 'victoria', finalizada = now() where id = pv;
  out := out || format(E'6 bot común U1 cuenta=%s\n', (select cuenta_rango from public.pve_partidas where id = pv));
  -- 7) Conteo del período de U1: 1 partida (la Ranked), 1 victoria.
  select * into x from public.rango_conteo(u1, now() - interval '1 minute');
  out := out || format(E'7 conteo U1 partidas=%s victorias=%s\n', x.partidas, x.victorias);
  -- 8) Bot Ranked para U3: antes de 45 s se rechaza; después se crea.
  perform set_config('request.jwt.claims', json_build_object('sub', u3, 'role', 'authenticated')::text, true);
  begin r := public.ranked_bot(); out := out || E'8 ERROR: aceptó antes de tiempo\n';
  exception when others then out := out || E'8 antes de 45 s: ' || sqlerrm || E'\n'; end;
  update public.ranked_cola set desde = now() - interval '50 seconds' where usuario = u3;
  r := public.ranked_estado(); out := out || format(E'8b estado: bot_disponible=%s espera=%s\n', r ->> 'bot_disponible', r ->> 'espera');
  r := public.ranked_bot(); out := out || E'8c bot: ' || r::text || E'\n';
  pv3 := (r ->> 'partida')::uuid;
  select * into c from public.pve_partidas where id = pv3;
  out := out || format(E'8d pve ranked=%s dificultad=%s bot=%s mazo_bot=%s cola=%s\n', c.ranked, c.dificultad, c.bot, jsonb_array_length(c.mazo_bot),
    (select count(*) from public.ranked_cola where usuario = u3));
  update public.pve_partidas set estado = 'finalizada', resultado = 'victoria', finalizada = now() where id = pv3;
  out := out || format(E'8e cuenta=%s\n', (select cuenta_rango from public.pve_partidas where id = pv3));
  -- 9) Conteo de U3: casual (derrota) + bot Ranked (victoria a 0,67) => 2 partidas, round(0.67)=1.
  select * into x from public.rango_conteo(u3, now() - interval '1 minute');
  out := out || format(E'9 conteo U3 partidas=%s victorias=%s\n', x.partidas, x.victorias);
  -- 10) Salón.
  select e into r from jsonb_array_elements(public.ranking_publico()) e where e ->> 'id' = md5('maledicta:' || u1::text);
  out := out || E'10 salón U1: ' || r::text || E'\n';
  select e into r from jsonb_array_elements(public.ranking_publico()) e where e ->> 'id' = md5('maledicta:' || u3::text);
  out := out || E'10b salón U3: ' || r::text || E'\n';
  -- 11) Evaluación vencida de U1: modo solo_ranked.
  update public.pve_rangos set periodo_inicio = now() - interval '3 days', proxima_evaluacion = now() - interval '1 second' where usuario = u1;
  perform public.pve_rango(u1);
  select * into c from public.pve_rangos_historial where usuario = u1 order by id desc limit 1;
  out := out || format(E'11 eval U1: %s->%s partidas=%s victorias=%s avance=%s modo=%s\n', c.antes, c.despues, c.partidas, c.victorias, c.avance, c.modo);
  out := out || E'11b info: ' || (public.pve_rango_info(u1) - 'ultimo_cambio')::text || E'\n';
  -- 12) Datos migrados.
  out := out || format(E'12 oro_desde nulos en Oro=%s · IA de Oro sin efecto=%s · registro=%s\n',
    (select count(*) from public.pve_rangos where medalla >= 2 and oro_desde is null),
    (select count(*) from public.pve_partidas where cuenta_rango = false),
    (select count(*) from public.ranked_registro));
  -- 13) Cancelar.
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  r := public.ranked_buscar(0::smallint);
  r := public.ranked_cancelar(); out := out || E'13 cancelar: ' || r::text || E'\n';
  raise exception 'R %', out;
end $$;
