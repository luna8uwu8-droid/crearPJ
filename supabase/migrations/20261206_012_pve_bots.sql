-- =============================================================================
-- Maledicta TCG · COMBATE CONTRA BOTS (PvE)
--
-- Módulos:
--   1. Acceso        pve_testers + pve_publico (mp_config): mientras está en
--                    prueba solo juegan la cuenta administradora y los testers.
--   2. Bots          pve_bots: perfiles internos (dificultad 1-5 × estilo táctico).
--   3. Mazos         pve_generar_mazo: 60 cartas al azar del catálogo real (sin Shiny).
--   4. Partidas      pve_partidas: creada → iniciada → finalizada | cancelada.
--                    El combate lo juega el servidor (Edge Function "combate-bot",
--                    mismo motor que el PvP); la IA del bot corre en el servidor.
--   5. Economía      pve_finalizar: +10 oro por victoria, -5 por derrota (nunca
--                    negativo), una sola vez por partida, con registro. En modo
--                    prueba usa una cartera de prueba aparte (pve_cartera_prueba).
--   6. Estadísticas  pve_estadisticas: totales, rachas e historial.
--   7. Pase          eventos bot_* para misiones (pase_evento).
-- =============================================================================

insert into public.mp_config (clave, valor, descripcion) values
	('pve_publico', '0', 'Combate contra bots: 0 = solo testers (cartera de prueba), 1 = todos (oro real)'),
	('pve_oro_victoria', '10', 'Oro por ganar contra un bot'),
	('pve_oro_derrota', '5', 'Oro que se pierde al perder contra un bot (nunca deja saldo negativo)'),
	('pve_tolerancia_min', '10', 'Minutos sin actividad antes de dar por perdida una partida contra bot'),
	('pve_cartera_prueba_inicial', '100', 'Oro inicial de la cartera de prueba de los testers')
on conflict (clave) do nothing;

-- ---------------------------------------------------------------------------
-- 1. Acceso
-- ---------------------------------------------------------------------------
create table if not exists public.pve_testers (
	usuario uuid primary key references auth.users (id) on delete cascade,
	agregado timestamptz not null default now(),
	por uuid
);

create or replace function public.pve_es_publico() returns boolean
language sql stable security definer set search_path = public as $$
	select coalesce(public.mp_cfg('pve_publico'), 0) = 1
$$;

-- Puede jugar: cuando es público, cualquiera con sesión; en prueba, admin y testers.
create or replace function public.pve_puede(p_usuario uuid) returns boolean
language sql stable security definer set search_path = public as $$
	select p_usuario is not null and (public.pve_es_publico()
		or exists (select 1 from public.administradores where usuario = p_usuario)
		or exists (select 1 from public.pve_testers where usuario = p_usuario))
$$;

-- ---------------------------------------------------------------------------
-- 2. Bots (perfiles internos; al jugador solo se le muestra un nombre genérico)
-- ---------------------------------------------------------------------------
create table if not exists public.pve_bots (
	id text primary key,
	nombre text not null,
	dificultad smallint not null check (dificultad between 1 and 5),
	estilo text not null check (estilo in ('agresivo', 'defensivo', 'control', 'equilibrado', 'estrategico')),
	activo boolean not null default true
);

insert into public.pve_bots (id, nombre, dificultad, estilo)
select format('bot_%s_%s_%s', d, e, n),
	(array['Rival desconocido', 'Oponente anónimo', 'Combatiente misterioso', 'Desafiante', 'Enemigo de la arena',
		'Sombra sin nombre', 'Duelista errante', 'Retador encapuchado'])[1 + ((d * 7 + n * 3 + length(e)) % 8)],
	d, e
from generate_series(1, 5) d,
	unnest(array['agresivo', 'defensivo', 'control', 'equilibrado', 'estrategico']) e,
	generate_series(1, 2) n
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Mazo del bot: 60 cartas al azar del catálogo real, activas y que el motor
--    conoce (la lista llega desde la Edge Function). Sin Shiny: el bot no tiene
--    copias físicas, solo ids de carta. Sin límite de copias (regla actual del
--    TCG: max_copies_per_deck = sin límite). Se exige un mínimo de personajes
--    para que el mazo sea jugable.
-- ---------------------------------------------------------------------------
create or replace function public.pve_generar_mazo(p_validas text[]) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_mazo text[]; v_intento int := 0; v_personajes int;
begin
	loop
		v_intento := v_intento + 1;
		select array_agg(c.id) into v_mazo from (
			select (select id from public.catalogo_cartas k where k.activa and k.id = any (p_validas)
				and g.n > 0 order by random() limit 1) id
			from generate_series(1, 60) g(n)) c;
		select count(*) into v_personajes from unnest(v_mazo) x join public.catalogo_cartas k on k.id = x where k.tipo = 0;
		exit when v_personajes >= 15 or v_intento >= 20;
	end loop;
	if v_mazo is null or array_length(v_mazo, 1) <> 60 or array_position(v_mazo, null) is not null then
		raise exception 'No se pudo armar el mazo del bot.';
	end if;
	return to_jsonb(v_mazo);
end $$;

-- ---------------------------------------------------------------------------
-- 4. Partidas
-- ---------------------------------------------------------------------------
create table if not exists public.pve_partidas (
	id uuid primary key default gen_random_uuid(),
	usuario uuid not null references auth.users (id) on delete cascade,
	bot text not null references public.pve_bots (id),
	nombre_bot text not null,
	dificultad smallint not null,
	estilo text not null,
	prueba boolean not null,
	estado text not null default 'creada' check (estado in ('creada', 'iniciada', 'finalizada', 'cancelada')),
	resultado text check (resultado in ('victoria', 'derrota', 'abandono', 'desconexion', 'cancelada')),
	nombre_jugador text not null default 'Jugador',
	mazo_jugador jsonb not null,
	mazo_bot jsonb not null,
	semilla int not null,
	estado_juego jsonb,
	version int not null default 0,
	stats jsonb not null default '{}',
	oro_delta int,
	error text,
	creada timestamptz not null default now(),
	iniciada timestamptz,
	finalizada timestamptz,
	actividad timestamptz not null default now()
);
create index if not exists pve_partidas_usuario on public.pve_partidas (usuario, creada desc);
-- Una sola partida abierta por jugador.
create unique index if not exists pve_partidas_una_abierta on public.pve_partidas (usuario)
	where estado in ('creada', 'iniciada');

-- ---------------------------------------------------------------------------
-- 5. Economía
-- ---------------------------------------------------------------------------
create table if not exists public.pve_cartera_prueba (
	usuario uuid primary key references auth.users (id) on delete cascade,
	oro int not null check (oro >= 0),
	actualizado timestamptz not null default now()
);
create table if not exists public.pve_movimientos (
	id bigserial primary key,
	partida uuid not null unique references public.pve_partidas (id) on delete cascade,  -- uno por partida
	usuario uuid not null references auth.users (id) on delete cascade,
	cantidad int not null,
	oro_resultante bigint not null,
	prueba boolean not null,
	detalle text not null,
	creado timestamptz not null default now()
);

-- Oro disponible para PvE (real o de prueba).
create or replace function public.pve_oro(p_usuario uuid, p_prueba boolean) returns bigint
language plpgsql security definer set search_path = public as $$
begin
	if p_prueba then
		insert into public.pve_cartera_prueba (usuario, oro) values (p_usuario, coalesce(public.mp_cfg('pve_cartera_prueba_inicial'), 100))
			on conflict do nothing;
		return (select oro from public.pve_cartera_prueba where usuario = p_usuario);
	end if;
	return coalesce((select oro from public.oro_jugadores where usuario = p_usuario), 0);
end $$;

-- Cierra una partida y aplica el premio o la penalización UNA sola vez.
-- p_resultado: victoria | derrota | abandono | desconexion. Interno (Edge Function y RPC propios).
create or replace function public.pve_finalizar(p_partida uuid, p_resultado text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p public.pve_partidas; v_gano boolean := p_resultado = 'victoria'; v_actual bigint; v_delta int; v_total bigint;
	v_detalle text; v_stats jsonb; k text;
begin
	if p_resultado not in ('victoria', 'derrota', 'abandono', 'desconexion') then raise exception 'Resultado inválido.'; end if;
	select * into p from public.pve_partidas where id = p_partida for update;
	if not found then raise exception 'La partida no existe.'; end if;
	if p.estado in ('finalizada', 'cancelada') then
		return jsonb_build_object('ya_cerrada', true, 'resultado', p.resultado, 'oro_delta', p.oro_delta,
			'oro_total', public.pve_oro(p.usuario, p.prueba));
	end if;
	perform pg_advisory_xact_lock(hashtextextended('oro:' || p.usuario::text, 0));
	v_actual := public.pve_oro(p.usuario, p.prueba);
	if v_gano then
		v_delta := coalesce(public.mp_cfg('pve_oro_victoria'), 10);
	else
		v_delta := -least(coalesce(public.mp_cfg('pve_oro_derrota'), 5)::bigint, greatest(v_actual, 0))::int;
	end if;
	v_detalle := format('%s contra bot (dificultad %s)%s', case when v_gano then 'Victoria' else 'Derrota' end, p.dificultad,
		case p_resultado when 'abandono' then ' · abandono' when 'desconexion' then ' · desconexión' else '' end);
	if p.prueba then
		update public.pve_cartera_prueba set oro = greatest(oro + v_delta, 0), actualizado = now()
			where usuario = p.usuario returning oro into v_total;
	elsif v_delta <> 0 then
		v_total := public.oro_mover(p.usuario, v_delta, 'pve', v_detalle, p.id::text);
	else
		v_total := v_actual;
	end if;
	insert into public.pve_movimientos (partida, usuario, cantidad, oro_resultante, prueba, detalle)
		values (p.id, p.usuario, v_delta, v_total, p.prueba, v_detalle);
	update public.pve_partidas set estado = 'finalizada', resultado = p_resultado, oro_delta = v_delta,
		finalizada = now(), actividad = now() where id = p.id;
	perform public.mp_auditar('pve_finalizar', p.usuario, p.id,
		jsonb_build_object('resultado', p_resultado, 'oro', v_delta, 'prueba', p.prueba, 'dificultad', p.dificultad));

	-- Misiones del Pase de Batalla (eventos genéricos; las misiones se agregan por temporada).
	v_stats := coalesce(p.stats, '{}');
	perform public.pase_evento(p.usuario, 'bot_jugado');
	perform public.pase_evento(p.usuario, 'combate_jugado');
	if v_gano then
		perform public.pase_evento(p.usuario, 'bot_ganado');
		perform public.pase_evento(p.usuario, 'combate_ganado');
		if p.dificultad >= 3 then perform public.pase_evento(p.usuario, 'bot_ganado_normal'); end if;
		if p.dificultad >= 4 then perform public.pase_evento(p.usuario, 'bot_ganado_dificil'); end if;
		if p.dificultad >= 5 then perform public.pase_evento(p.usuario, 'bot_ganado_experto'); end if;
		if coalesce((v_stats ->> 'vida_perdida')::int, 0) = 0 then
			perform public.pase_evento(p.usuario, 'bot_ganado_sin_danio');
		end if;
	else
		perform public.pase_evento(p.usuario, 'bot_perdido');
	end if;
	perform public.pase_evento(p.usuario, 'bot_hechizo', least(coalesce((v_stats ->> 'hechizos')::int, 0), 50));
	perform public.pase_evento(p.usuario, 'bot_trampa_activada', least(coalesce((v_stats ->> 'trampas_activadas')::int, 0), 50));
	perform public.pase_evento(p.usuario, 'bot_trampa_colocada', least(coalesce((v_stats ->> 'trampas_colocadas')::int, 0), 50));
	perform public.pase_evento(p.usuario, 'carta_jugada', least(coalesce((v_stats ->> 'personajes')::int, 0), 25));
	if jsonb_typeof(v_stats -> 'tipos') = 'array' then
		for k in select jsonb_array_elements_text(v_stats -> 'tipos') loop
			perform public.pase_evento(p.usuario, 'bot_uso_' || k);
		end loop;
	end if;
	return jsonb_build_object('ya_cerrada', false, 'resultado', p_resultado, 'oro_delta', v_delta, 'oro_total', v_total);
end $$;

-- Cancela sin tocar la cartera (errores del servidor). Interno o administración.
create or replace function public.pve_cancelar_interno(p_partida uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public as $$
begin
	update public.pve_partidas set estado = 'cancelada', resultado = 'cancelada', oro_delta = 0, finalizada = now(),
		error = coalesce(error, left(p_motivo, 500))
		where id = p_partida and estado in ('creada', 'iniciada');
end $$;

-- Partidas abiertas sin actividad: si hubo un error del servidor se cancelan
-- (sin tocar la cartera); si no, cuentan como derrota por desconexión.
create or replace function public.pve_cerrar_vencidas(p_usuario uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r record;
begin
	for r in select id, error from public.pve_partidas where usuario = p_usuario and estado in ('creada', 'iniciada')
			and actividad < now() - make_interval(mins => coalesce(public.mp_cfg('pve_tolerancia_min'), 10)) loop
		if r.error is not null then
			perform public.pve_cancelar_interno(r.id, r.error);
		elsif (select estado from public.pve_partidas where id = r.id) = 'creada' then
			perform public.pve_cancelar_interno(r.id, 'No se llegó a jugar.');
		else
			perform public.pve_finalizar(r.id, 'desconexion');
		end if;
	end loop;
end $$;

-- ---------------------------------------------------------------------------
-- RPC del jugador
-- ---------------------------------------------------------------------------
create or replace function public.pve_acceso() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_prueba boolean := not public.pve_es_publico(); v_abierta uuid;
begin
	if v_uid is null or not public.pve_puede(v_uid) then
		return jsonb_build_object('permitido', false);
	end if;
	perform public.pve_cerrar_vencidas(v_uid);
	select id into v_abierta from public.pve_partidas where usuario = v_uid and estado in ('creada', 'iniciada');
	return jsonb_build_object('permitido', true, 'prueba', v_prueba, 'oro', public.pve_oro(v_uid, v_prueba),
		'oro_victoria', coalesce(public.mp_cfg('pve_oro_victoria'), 10), 'oro_derrota', coalesce(public.mp_cfg('pve_oro_derrota'), 5),
		'tolerancia_min', coalesce(public.mp_cfg('pve_tolerancia_min'), 10), 'partida_abierta', v_abierta,
		'partida', (select jsonb_build_object('id', id, 'nombre_bot', nombre_bot, 'dificultad', dificultad, 'estado', estado)
			from public.pve_partidas where id = v_abierta));
end $$;

-- Busca rival: elige un bot al azar (de la dificultad pedida o cualquiera) y crea la partida.
-- p_mazo: índice del mazo del jugador (sus cartas de la colección del servidor).
create or replace function public.pve_crear(p_mazo int, p_dificultad int, p_validas text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_prueba boolean := not public.pve_es_publico(); b public.pve_bots; v_mazo jsonb;
	v_cant int; v_id uuid; v_nombre text;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if not public.pve_puede(v_uid) then raise exception 'El combate contra bots todavía no está disponible.'; end if;
	perform public.pve_cerrar_vencidas(v_uid);
	if exists (select 1 from public.pve_partidas where usuario = v_uid and estado in ('creada', 'iniciada')) then
		raise exception 'Ya tenés una partida contra un bot en curso: continuala o rendite.';
	end if;
	select jsonb_agg(carta_id order by obtenida, id), count(*) into v_mazo, v_cant
		from public.cartas_online where dueno = v_uid and mazo = p_mazo;
	if coalesce(v_cant, 0) = 0 then raise exception 'Ese mazo está vacío.'; end if;
	if v_cant > 80 then raise exception 'Ese mazo tiene más de 80 cartas.'; end if;
	select * into b from public.pve_bots where activo
		and (p_dificultad is null or p_dificultad = 0 or dificultad = p_dificultad) order by random() limit 1;
	if not found then raise exception 'No hay bots de esa dificultad.'; end if;
	select coalesce(nullif(nombre, ''), 'Jugador') into v_nombre from public.perfiles where id = v_uid;
	insert into public.pve_partidas (usuario, bot, nombre_bot, dificultad, estilo, prueba, nombre_jugador,
			mazo_jugador, mazo_bot, semilla)
		values (v_uid, b.id, b.nombre, b.dificultad, b.estilo, v_prueba, coalesce(v_nombre, 'Jugador'),
			v_mazo, public.pve_generar_mazo(p_validas), (floor(random() * 2147483646) + 1)::int)
		returning id into v_id;
	perform public.mp_auditar('pve_crear', v_uid, v_id, jsonb_build_object('bot', b.id, 'prueba', v_prueba));
	return jsonb_build_object('partida', v_id, 'nombre_bot', b.nombre, 'dificultad', b.dificultad, 'prueba', v_prueba);
end $$;

-- Rendirse (o salir del combate): cuenta como derrota.
create or replace function public.pve_rendirse(p_partida uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); p public.pve_partidas;
begin
	select * into p from public.pve_partidas where id = p_partida;
	if not found or p.usuario is distinct from v_uid then raise exception 'Esa partida no es tuya.'; end if;
	if p.estado = 'creada' then
		perform public.pve_cancelar_interno(p_partida, 'Cerrada antes de empezar.');
		return jsonb_build_object('resultado', 'cancelada', 'oro_delta', 0);
	end if;
	return public.pve_finalizar(p_partida, 'abandono');
end $$;

-- Estadísticas e historial (de la cartera real o, en prueba, de la de prueba).
create or replace function public.pve_estadisticas() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_prueba boolean := not public.pve_es_publico(); r record;
	v_racha int := 0; v_mejor int := 0; v_actual int := 0; v_contando boolean := true;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform public.pve_cerrar_vencidas(v_uid);
	for r in select resultado from public.pve_partidas where usuario = v_uid and prueba = v_prueba and estado = 'finalizada'
			order by finalizada loop
		if r.resultado = 'victoria' then v_racha := v_racha + 1; v_mejor := greatest(v_mejor, v_racha);
		else v_racha := 0; end if;
	end loop;
	v_actual := v_racha;
	return (select jsonb_build_object(
		'prueba', v_prueba,
		'jugadas', count(*),
		'victorias', count(*) filter (where resultado = 'victoria'),
		'derrotas', count(*) filter (where resultado <> 'victoria'),
		'porcentaje', case when count(*) = 0 then 0 else round(100.0 * count(*) filter (where resultado = 'victoria') / count(*)) end,
		'oro_ganado', coalesce(sum(oro_delta) filter (where oro_delta > 0), 0),
		'oro_perdido', coalesce(-sum(oro_delta) filter (where oro_delta < 0), 0),
		'max_dificultad', coalesce(max(dificultad) filter (where resultado = 'victoria'), 0),
		'racha', v_actual, 'mejor_racha', v_mejor,
		'oro', public.pve_oro(v_uid, v_prueba),
		'historial', (select coalesce(jsonb_agg(h order by h.fecha desc), '[]') from (
			select finalizada fecha, resultado, dificultad, nombre_bot, oro_delta,
				extract(epoch from (finalizada - coalesce(iniciada, creada)))::int duracion_seg
			from public.pve_partidas where usuario = v_uid and prueba = v_prueba and estado = 'finalizada'
			order by finalizada desc limit 25) h))
		from public.pve_partidas where usuario = v_uid and prueba = v_prueba and estado = 'finalizada');
end $$;

-- ---------------------------------------------------------------------------
-- Internos para la Edge Function (service_role)
-- ---------------------------------------------------------------------------
-- p_nueva: versión nueva (una por tanda de eventos del historial, como en el PvP).
create or replace function public.pve_guardar(p_partida uuid, p_version int, p_nueva int, p_estado jsonb, p_stats jsonb, p_iniciar boolean)
returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
	if p_nueva <= p_version then raise exception 'Versión inválida.'; end if;
	update public.pve_partidas set estado_juego = p_estado, stats = p_stats, version = p_nueva, actividad = now(),
		estado = case when p_iniciar and estado = 'creada' then 'iniciada' else estado end,
		iniciada = case when p_iniciar and iniciada is null then now() else iniciada end
		where id = p_partida and version = p_version and estado in ('creada', 'iniciada')
		returning version into v;
	return coalesce(v, -1);
end $$;

create or replace function public.pve_marcar_error(p_partida uuid, p_error text) returns void
language sql security definer set search_path = public as $$
	update public.pve_partidas set error = left(p_error, 500) where id = p_partida and estado in ('creada', 'iniciada');
$$;

-- ---------------------------------------------------------------------------
-- Administración
-- ---------------------------------------------------------------------------
create or replace function public.admin_pve_tester(p_usuario uuid, p_activo boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
	if not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	if p_activo then
		insert into public.pve_testers (usuario, por) values (p_usuario, auth.uid()) on conflict do nothing;
	else
		delete from public.pve_testers where usuario = p_usuario;
	end if;
	perform public.mp_auditar('pve_tester', p_usuario, null, jsonb_build_object('activo', p_activo, 'admin', auth.uid()));
	return p_activo;
end $$;

create or replace function public.admin_pve_cancelar(p_partida uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public as $$
begin
	if not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	perform public.pve_cancelar_interno(p_partida, 'Administración: ' || coalesce(p_motivo, ''));
	perform public.mp_auditar('pve_cancelar', null, p_partida, jsonb_build_object('motivo', p_motivo, 'admin', auth.uid()));
end $$;

-- ---------------------------------------------------------------------------
-- Seguridad
-- ---------------------------------------------------------------------------
alter table public.pve_testers enable row level security;
alter table public.pve_bots enable row level security;
alter table public.pve_partidas enable row level security;
alter table public.pve_cartera_prueba enable row level security;
alter table public.pve_movimientos enable row level security;
drop policy if exists pve_testers_leer on public.pve_testers;
create policy pve_testers_leer on public.pve_testers for select to authenticated using (usuario = auth.uid() or public.es_admin());
drop policy if exists pve_movimientos_leer on public.pve_movimientos;
create policy pve_movimientos_leer on public.pve_movimientos for select to authenticated using (usuario = auth.uid() or public.es_admin());
drop policy if exists pve_cartera_leer on public.pve_cartera_prueba;
create policy pve_cartera_leer on public.pve_cartera_prueba for select to authenticated using (usuario = auth.uid());
-- pve_partidas y pve_bots no se leen directo (el mazo del bot y el estado completo son secretos).
revoke all on public.pve_testers, public.pve_bots, public.pve_partidas, public.pve_cartera_prueba, public.pve_movimientos
	from anon, authenticated;
grant select on public.pve_testers, public.pve_movimientos, public.pve_cartera_prueba to authenticated;

revoke all on function public.pve_generar_mazo(text[]), public.pve_finalizar(uuid, text), public.pve_cancelar_interno(uuid, text),
	public.pve_cerrar_vencidas(uuid), public.pve_guardar(uuid, int, int, jsonb, jsonb, boolean), public.pve_marcar_error(uuid, text),
	public.pve_oro(uuid, boolean), public.pve_puede(uuid), public.pve_es_publico()
	from public, anon, authenticated;
grant execute on function public.pve_generar_mazo(text[]), public.pve_finalizar(uuid, text), public.pve_cancelar_interno(uuid, text),
	public.pve_cerrar_vencidas(uuid), public.pve_guardar(uuid, int, int, jsonb, jsonb, boolean), public.pve_marcar_error(uuid, text),
	public.pve_oro(uuid, boolean)
	to service_role;
revoke all on function public.pve_acceso(), public.pve_crear(int, int, text[]), public.pve_rendirse(uuid), public.pve_estadisticas(),
	public.admin_pve_tester(uuid, boolean), public.admin_pve_cancelar(uuid, text) from public, anon;
grant execute on function public.pve_acceso(), public.pve_crear(int, int, text[]), public.pve_rendirse(uuid), public.pve_estadisticas(),
	public.admin_pve_tester(uuid, boolean), public.admin_pve_cancelar(uuid, text) to authenticated;

-- Misiones del Pase pensadas para los bots: quedan preparadas e INACTIVAS hasta
-- que el combate contra bots sea público (activarlas con activa = true).
insert into public.pase_misiones (id, temporada, periodo, evento, objetivo, xp, titulo, descripcion, orden, activa) values
	('t1_d_bot_jugar', 't1', 'diaria', 'bot_jugado', 1, 40, 'Calentamiento', 'Jugá 1 partida contra un bot.', 10, false),
	('t1_s_bot_jugar', 't1', 'semanal', 'bot_jugado', 5, 150, 'Sparring', 'Jugá 5 partidas contra bots.', 10, false),
	('t1_s_bot_ganar', 't1', 'semanal', 'bot_ganado', 3, 200, 'Cazabots', 'Ganá 3 partidas contra bots.', 11, false),
	('t1_s_bot_normal', 't1', 'semanal', 'bot_ganado_normal', 3, 220, 'Sin piedad', 'Derrotá a 3 bots de dificultad Normal o superior.', 12, false),
	('t1_s_bot_hechizos', 't1', 'semanal', 'bot_hechizo', 10, 150, 'Hechicero', 'Usá 10 magias en partidas contra bots.', 13, false),
	('t1_s_bot_trampas', 't1', 'semanal', 'bot_trampa_activada', 5, 150, 'Trampero', 'Activá 5 trampas en partidas contra bots.', 14, false),
	('t1_t_bot_ganar', 't1', 'temporada', 'bot_ganado', 10, 400, 'Azote de la arena', 'Ganá 10 partidas contra bots.', 10, false),
	('t1_t_bot_dificil', 't1', 'temporada', 'bot_ganado_dificil', 5, 500, 'Contra los mejores', 'Ganá 5 partidas contra bots Difíciles o Expertos.', 11, false),
	('t1_t_bot_perfecto', 't1', 'temporada', 'bot_ganado_sin_danio', 1, 300, 'Intocable', 'Ganá una partida contra un bot sin perder vida.', 12, false),
	('t1_t_bot_equipo', 't1', 'temporada', 'bot_uso_equipamiento', 3, 250, 'Armería', 'Jugá 3 partidas contra bots usando cartas de Equipamiento.', 13, false)
on conflict (id) do nothing;
