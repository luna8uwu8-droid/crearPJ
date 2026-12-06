do $$
declare
	a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
	sa uuid := gen_random_uuid(); sb uuid := gen_random_uuid(); sc uuid := gen_random_uuid();
	log text := ''; j jsonb; inv uuid; par uuid; tr uuid; ca uuid[]; cb uuid[]; n int; n2 int; ok boolean;
	ver int; err text;
begin
	insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
	values (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'prueba_a@x.test', '{"full_name":"Prueba A"}', now(), now()),
	       (b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'prueba_b@x.test', '{"full_name":"Prueba B"}', now(), now()),
	       (c, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'prueba_c@x.test', '{"full_name":"Prueba C"}', now(), now());

	-- 1-2: conexión simultánea y lobby
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	perform public.mp_conectar(sa, 1);
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	perform public.mp_conectar(sb, 1);
	select count(*) into n from public.presencia where usuario in (a, b) and estado = 'disponible';
	log := log || format('[1-2] lobby con 2 disponibles: %s | ', n = 2);
	begin perform public.mp_conectar(sb, 99); log := log || '[ver] FALLA | ';
	exception when others then log := log || '[ver] versión rechazada OK | '; end;

	-- 3: chat + protección HTML + antispam
	perform public.chat_enviar('<script>alert(1)</script> hola');
	select texto into err from public.chat_mensajes where usuario = b order by id desc limit 1;
	log := log || format('[3] chat guardado sin < >: %s | ', position('<' in err) = 0);
	begin perform public.chat_enviar('spam'); log := log || '[3] antispam FALLA | ';
	exception when others then log := log || '[3] antispam OK | '; end;

	-- kit inicial (sin duplicar)
	perform public.mp_reclamar_kit_inicial();
	j := public.mp_reclamar_kit_inicial();
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	perform public.mp_reclamar_kit_inicial();
	select count(*) into n from public.cartas_online where dueno = a;
	select count(*) into n2 from public.cartas_online where dueno = b;
	log := log || format('[kit] A=%s B=%s 2da vez=%s | ', n, n2, j ->> 'motivo');

	-- 4-5: invitación a combate
	begin perform public.mp_invitar(c, 'combate', 0::smallint); log := log || '[4] invitar desconectado FALLA | ';
	exception when others then log := log || '[4] no se invita a desconectado OK | '; end;
	inv := public.mp_invitar(b, 'combate', 0::smallint);
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	j := public.mp_responder_invitacion(inv, true, 0::smallint);
	par := (j ->> 'partida')::uuid;
	j := public.mp_responder_invitacion(inv, true, 0::smallint);
	log := log || format('[5] partida creada %s, 2da aceptación misma partida: %s | ', par is not null, (j ->> 'partida')::uuid = par);
	select count(*) into n from public.presencia where usuario in (a, b) and estado = 'en_combate';
	log := log || format('[8] ambos en_combate: %s | ', n = 2);
	perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
	perform public.mp_conectar(sc, 1);
	begin perform public.mp_invitar(a, 'intercambio'); log := log || '[ocupado] FALLA | ';
	exception when others then log := log || '[ocupado] no se invita a quien combate OK | '; end;

	-- 6-7: resultado único y estadísticas
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	perform public.mp_rendirse(par);
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	perform public.mp_rendirse(par);   -- no debe cambiar el resultado
	j := public.mp_historial(a);
	log := log || format('[6] ganador A: %s | [7] A: total=%s vict=%s pct=%s | ',
		(select ganador = a from public.partidas where id = par), j ->> 'total', j ->> 'victorias', j ->> 'porcentaje');
	j := public.mp_historial(b);
	log := log || format('B: derrotas=%s oponente=%s | ', j ->> 'derrotas', j -> 'ultimas' -> 0 ->> 'oponente');

	-- 8-11: intercambio con doble confirmación
	inv := public.mp_invitar(b, 'intercambio');
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	tr := (public.mp_responder_invitacion(inv, true) ->> 'intercambio')::uuid;
	select array_agg(id) into cb from (select id from public.cartas_online where dueno = b limit 1) x;
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	select array_agg(id) into ca from (select id from public.cartas_online where dueno = a limit 2) x;
	begin perform public.intercambio_ofertar(tr, cb, 1); log := log || '[robo] FALLA | ';
	exception when others then log := log || '[robo] no se ofrece carta ajena OK | '; end;
	j := public.intercambio_ofertar(tr, ca, 1);                          -- v2
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	j := public.intercambio_ofertar(tr, cb, 2);                          -- v3
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	j := public.intercambio_confirmar(tr, 3);
	log := log || format('[conf] A confirmado=%s | ', j ->> 'confirmado_a');
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	j := public.intercambio_ofertar(tr, '{}', 3);                        -- B cambia: v4
	j := public.intercambio_ofertar(tr, cb, 4);                          -- v5
	log := log || format('[11] confirmaciones invalidadas: %s | ', j -> 'confirmado_a' = 'null'::jsonb);
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	begin perform public.intercambio_confirmar(tr, 3); log := log || '[11] versión vieja FALLA | ';
	exception when others then log := log || '[11] versión vieja rechazada OK | '; end;
	j := public.intercambio_confirmar(tr, 5);
	log := log || format('[conf] solo A -> estado %s | ', j ->> 'estado');
	select count(*) into n from public.cartas_online where dueno in (a, b);
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	j := public.intercambio_confirmar(tr, 5);
	log := log || format('[9] estado %s | A tiene las de B: %s, B tiene las de A: %s | ', j ->> 'estado',
		(select bool_and(dueno = a) from public.cartas_online where id = any(cb)),
		(select bool_and(dueno = b) from public.cartas_online where id = any(ca)));
	select count(*) into n2 from public.cartas_online where dueno in (a, b);
	log := log || format('[10] total antes=%s después=%s, A=%s B=%s, transferencias=%s, bloqueadas=%s | ', n, n2,
		(select count(*) from public.cartas_online where dueno = a), (select count(*) from public.cartas_online where dueno = b),
		(select count(*) from public.transferencias_cartas where intercambio = tr),
		(select count(*) from public.cartas_online where bloqueo_intercambio is not null and dueno in (a, b)));
	j := public.intercambio_confirmar(tr, 5);
	log := log || format('[idem] repetir confirmación: %s y transferencias=%s | ', j ->> 'estado',
		(select count(*) from public.transferencias_cartas where intercambio = tr));

	-- 12: cancelación
	inv := public.mp_invitar(a, 'intercambio');
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	tr := (public.mp_responder_invitacion(inv, true) ->> 'intercambio')::uuid;
	select array_agg(id) into ca from (select id from public.cartas_online where dueno = a limit 3) x;
	perform public.intercambio_ofertar(tr, ca, 1);
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	j := public.intercambio_cancelar(tr);
	log := log || format('[12] cancelado=%s bloqueos liberados=%s dueño intacto=%s disponibles=%s | ', j ->> 'estado',
		(select count(*) = 0 from public.cartas_online where bloqueo_intercambio = tr),
		(select bool_and(dueno = a) from public.cartas_online where id = any(ca)),
		(select count(*) from public.presencia where usuario in (a, b) and estado = 'disponible'));

	-- 13: desconexión durante el intercambio
	inv := public.mp_invitar(a, 'intercambio');
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	tr := (public.mp_responder_invitacion(inv, true) ->> 'intercambio')::uuid;
	perform public.intercambio_ofertar(tr, ca, 1);
	perform public.intercambio_confirmar(tr, 2);
	update public.mp_sesiones set ultimo_latido = now() - interval '3 minutes' where usuario = b;
	perform public.mp_limpiar();
	log := log || format('[13] intercambio=%s motivo=%s bloqueos=%s dueño intacto=%s | ',
		(select estado from public.intercambios where id = tr), (select motivo from public.intercambios where id = tr),
		(select count(*) from public.cartas_online where bloqueo_intercambio = tr),
		(select bool_and(dueno = a) from public.cartas_online where id = any(ca)));

	-- 14: misma carta en dos intercambios a la vez
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	perform public.mp_conectar(sb, 1);
	update public.cartas_online set bloqueo_intercambio = gen_random_uuid() where id = ca[1];   -- simula otro intercambio
	inv := public.mp_invitar(a, 'intercambio');
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	tr := (public.mp_responder_invitacion(inv, true) ->> 'intercambio')::uuid;
	begin perform public.intercambio_ofertar(tr, ca, 1); log := log || '[14] FALLA | ';
	exception when others then get stacked diagnostics err = message_text; log := log || '[14] bloqueada: ' || err || ' | '; end;

	-- sesión duplicada
	perform public.mp_conectar(gen_random_uuid(), 1);
	j := public.mp_latido(sa);
	log := log || format('[sesión] vieja reemplazada: %s | ', j ->> 'motivo');

	-- RLS: B no ve las cartas de A ni puede escribir
	perform set_config('role', 'authenticated', true);
	perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
	select count(*) into n from public.cartas_online where dueno = a;
	log := log || format('[rls] B ve cartas de A: %s | ', n);
	begin update public.cartas_online set dueno = b where dueno = a; get diagnostics n = row_count; log := log || '[rls] update filas=' || n || ' | ';
	exception when others then log := log || '[rls] update directo bloqueado OK | '; end;
	begin perform public.mp_limpiar(); log := log || '[rls] interna FALLA | ';
	exception when others then log := log || '[rls] función interna bloqueada OK | '; end;

	raise exception 'RESULTADOS: %', log;
end $$;
