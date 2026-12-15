-- (en la prueba todos cuentan como conectados; se revierte al final)
create or replace function public.mp_en_linea(p_usuario uuid) returns boolean language sql stable as $f$ select true $f$;
do $$
declare luna uuid; otros uuid[]; r jsonb; out text := ''; err text; t uuid; tp record; p uuid; n int; ok boolean;
	lunas0 bigint; oro_camp0 bigint; camp uuid;
begin
	select id into luna from perfiles where nombre = 'soy_luna_88';
	-- 3 jugadores con mazo 0 armado (para el torneo): Luna + 2
	select array_agg(dueno) into otros from (select dueno from cartas_online where mazo = 0 and dueno <> luna group by dueno having count(*) >= 10 limit 2) x;
	insert into presencia (usuario, nombre, estado, latido) select u, mp_nombre(u), 'disponible', now() from unnest(array[luna] || otros) u
		on conflict (usuario) do update set latido = now();
	-- Admin
	perform set_config('request.jwt.claims', json_build_object('sub', luna, 'role', 'authenticated')::text, true);
	lunas0 := coalesce((select saldo from saldos_luna where usuario = luna), 0);
	out := out || ' | lunas:' || (admin_damelunas(1000) ->> 'texto');
	out := out || ' | saldo_ok:' || ((select saldo from saldos_luna where usuario = luna) = lunas0 + 1000);
	out := out || ' | oro:' || (admin_dar_oro('yo', 50) ->> 'texto');
	out := out || ' | sobres:' || (admin_dar_sobres('yo', 'sobre_nuevo_ejercito', 2) ->> 'texto');
	out := out || ' | carta:' || (admin_dar_carta('yo', 'Inubriel', true) ->> 'texto');
	out := out || ' | buscar:' || jsonb_array_length(admin_buscar('luna'));
	out := out || ' | online:' || jsonb_typeof(admin_consulta('online'));
	out := out || ' | partidas:' || jsonb_typeof(admin_consulta('partidas'));
	out := out || ' | kaiser:' || (admin_kaiser('abrir', 2) ->> 'texto');
	out := out || ' | silenciar:' || (admin_silenciar(mp_nombre(otros[1]), 5, 'prueba') ->> 'texto');
	out := out || ' | anuncio:' || (admin_anuncio('Hola a todos') ->> 'texto');
	-- Torneo de anfitriona: 3 jugadores en formato 4 -> 1 pase libre
	r := admin_torneo_crear('Copa Prueba', 4, 5, 100, 50, 'sobre_nuevo_ejercito', 1);
	out := out || ' | torneo:' || (r ->> 'texto');
	select id into t from torneos where nombre = 'Copa Prueba' order by creado desc limit 1;
	perform torneo_inscribir_especial(t, 0::smallint);
	perform set_config('request.jwt.claims', json_build_object('sub', otros[1], 'role', 'authenticated')::text, true);
	-- no admin: comandos bloqueados
	begin perform admin_damelunas(5); out := out || ' | FALLA: no-admin pudo'; exception when others then out := out || ' | noadmin:' || sqlerrm; end;
	-- silenciado: chat bloqueado
	begin perform chat_enviar('hola'); out := out || ' | FALLA silencio'; exception when others then out := out || ' | silencio:' || left(sqlerrm, 30); end;
	perform oro_mover(otros[1], 100, 'prueba', 'prueba', null);
	perform torneo_inscribir_especial(t, 0::smallint);
	perform set_config('request.jwt.claims', json_build_object('sub', otros[2], 'role', 'authenticated')::text, true);
	perform oro_mover(otros[2], 100, 'prueba', 'prueba', null);
	perform torneo_inscribir_especial(t, 0::smallint);
	perform set_config('request.jwt.claims', json_build_object('sub', luna, 'role', 'authenticated')::text, true);
	-- liberar ocupaciones de prueba para que arranquen las partidas
	delete from mp_ocupacion where usuario in (luna, otros[1], otros[2]);
	out := out || ' | empezar:' || (admin_torneo_empezar(left(t::text, 8)) ->> 'texto');
	select count(*) into n from torneo_partidas where torneo = t and ronda = 1;
	out := out || ' | r1_cruces:' || n || ' pases:' || (select count(*) from torneo_partidas where torneo = t and ronda = 1 and jugador_b is null and ganador is not null);
	-- espectador de la partida real de la ronda 1 (Luna no juega en ella? si juega, mira otro)
	select partida into p from torneo_partidas where torneo = t and ronda = 1 and partida is not null limit 1;
	out := out || ' | en_vivo:' || jsonb_array_length(partidas_en_vivo());
	r := mp_espectar_permiso(p, (select id from perfiles where id not in (luna, otros[1], otros[2]) limit 1));
	out := out || ' | permiso:' || (r ->> 'ok') || ' retraso:' || (r ->> 'retraso');
	-- cerrar la partida de la ronda 1 -> final
	select * into tp from torneo_partidas where torneo = t and ronda = 1 and partida is not null limit 1;
	perform mp_cerrar_partida(tp.partida, tp.jugador_a, 'victoria');
	select count(*) into n from torneo_partidas where torneo = t and ronda = 2;
	out := out || ' | final_armada:' || n;
	select * into tp from torneo_partidas where torneo = t and ronda = 2;
	camp := tp.jugador_a;
	oro_camp0 := (select oro from oro_jugadores where usuario = camp);
	delete from mp_ocupacion where usuario in (tp.jugador_a, tp.jugador_b) and ref <> coalesce(tp.partida, '00000000-0000-0000-0000-000000000000');
	if tp.partida is null then
		perform torneo_reintentar(t);
		select * into tp from torneo_partidas where torneo = t and ronda = 2;
	end if;
	perform mp_cerrar_partida(tp.partida, camp, 'victoria');
	out := out || ' | estado:' || (select estado from torneos where id = t) || ' campeon_ok:' || ((select campeon from torneos where id = t) = camp)
		|| ' oro_ganado:' || ((select oro from oro_jugadores where usuario = camp) - oro_camp0)
		|| ' sobres:' || coalesce((select cantidad from sobres_online where usuario = camp and sobre = 'sobre_nuevo_ejercito'), 0);
	-- chat de partida (Luna es admin: puede escribir en cualquiera)
	r := partida_chat_enviar(p, 'buena partida');
	out := out || ' | chat:' || jsonb_array_length(partida_chat_leer(p, 0) -> 'mensajes');
	raise exception 'RES%', out;
end $$;
