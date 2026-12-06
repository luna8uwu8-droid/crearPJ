-- =============================================================================
-- Maledicta TCG · Migración 001 · Multijugador online
-- Fecha: 2026-12-05
--
-- Agrega: configuración, catálogo de cartas, colección online (cartas con ID
-- único que viven en el servidor), mazos online, presencia/lobby, chat,
-- invitaciones, partidas PvP, historial/estadísticas, intercambios con doble
-- confirmación y ejecución atómica, transferencias, auditoría y limpieza.
--
-- Reglas de seguridad:
--  * El cliente solo LEE (y solo lo suyo / lo público). Toda escritura pasa por
--    funciones SECURITY DEFINER que validan con auth.uid().
--  * Las cartas solo cambian de dueño dentro de intercambio_confirmar, en una
--    única transacción, con bloqueo de filas.
--  * El estado interno de las partidas (manos, mazos) no es legible por los
--    clientes: lo maneja la función de combate del servidor (service_role).
-- No toca tablas ni funciones existentes (perfiles, Lunas, PayPal).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Configuración
-- -----------------------------------------------------------------------------
create table if not exists public.mp_config (
	clave text primary key,
	valor jsonb not null,
	descripcion text
);
alter table public.mp_config enable row level security;
drop policy if exists mp_config_leer on public.mp_config;
create policy mp_config_leer on public.mp_config for select to authenticated, anon using (true);

insert into public.mp_config (clave, valor, descripcion) values
	('protocolo_version', '1', 'Versión del protocolo cliente-servidor. Un cliente con otra versión no puede conectarse.'),
	('presencia_timeout_seg', '45', 'Sin latido durante este tiempo = desconectado.'),
	('invitacion_seg', '60', 'Tiempo para responder una invitación.'),
	('intercambio_inactividad_seg', '300', 'Un intercambio sin cambios durante este tiempo se cierra.'),
	('intercambio_desconexion_seg', '60', 'Si un participante del intercambio se desconecta este tiempo, se cancela.'),
	('abandono_seg', '120', 'Tiempo desconectado en combate para que el rival pueda reclamar la victoria por abandono.'),
	('chat_largo_max', '200', 'Largo máximo de un mensaje del chat.'),
	('chat_mensajes_por_10s', '5', 'Máximo de mensajes de chat por jugador cada 10 segundos.'),
	('invitaciones_por_minuto', '10', 'Máximo de invitaciones enviadas por minuto.'),
	('max_cartas_online', '2000', 'Máximo de cartas en la colección online (valor provisorio).'),
	('max_cartas_por_oferta', '20', 'Máximo de cartas que un jugador puede ofrecer en un intercambio (valor provisorio).'),
	('mazo_max', '80', 'Máximo de cartas por mazo.')
on conflict (clave) do nothing;

create or replace function public.mp_cfg(p_clave text) returns int
language sql stable security definer set search_path = public as $$
	select (valor #>> '{}')::int from public.mp_config where clave = p_clave
$$;

-- -----------------------------------------------------------------------------
-- Catálogo de cartas (lo genera el juego a partir de resources/cards/*.tres)
-- tipo: 0 personaje, 1 hechizo rápido, 2 hechizo temporal, 3 equipamiento,
--       4 magia (Grimorio), 5 trampa (Grimorio). rareza: 0 común .. 3 legendaria
-- -----------------------------------------------------------------------------
create table if not exists public.catalogo_cartas (
	id text primary key,
	nombre text not null,
	rareza smallint not null check (rareza between 0 and 3),
	tipo smallint not null check (tipo between 0 and 5),
	coste smallint not null default 0,
	shiny_posible boolean not null default true,
	activa boolean not null default true
);
alter table public.catalogo_cartas enable row level security;
drop policy if exists catalogo_leer on public.catalogo_cartas;
create policy catalogo_leer on public.catalogo_cartas for select to authenticated, anon using (true);

-- Kit inicial de la colección online (mismo contenido que starter_kit.tres).
create table if not exists public.mp_kit_inicial (
	carta_id text primary key references public.catalogo_cartas(id),
	cantidad smallint not null check (cantidad between 1 and 10)
);
alter table public.mp_kit_inicial enable row level security;
drop policy if exists kit_leer on public.mp_kit_inicial;
create policy kit_leer on public.mp_kit_inicial for select to authenticated using (true);

-- -----------------------------------------------------------------------------
-- Colección online: cada fila es UNA copia física con ID único.
-- Un único campo "dueno" => una carta nunca pertenece a dos cuentas.
-- -----------------------------------------------------------------------------
create table if not exists public.colecciones_online (
	usuario uuid primary key references auth.users(id) on delete cascade,
	kit_entregado timestamptz,
	creada timestamptz not null default now()
);
alter table public.colecciones_online enable row level security;
drop policy if exists colecciones_leer on public.colecciones_online;
create policy colecciones_leer on public.colecciones_online for select to authenticated using (usuario = auth.uid());

create table if not exists public.cartas_online (
	id uuid primary key default gen_random_uuid(),
	dueno uuid not null references auth.users(id) on delete cascade,
	carta_id text not null references public.catalogo_cartas(id),
	shiny boolean not null default false,
	mazo smallint check (mazo between 0 and 4),
	origen text not null default '',
	obtenida timestamptz not null default now(),
	bloqueo_intercambio uuid
);
create index if not exists cartas_online_dueno on public.cartas_online (dueno);
create index if not exists cartas_online_bloqueo on public.cartas_online (bloqueo_intercambio) where bloqueo_intercambio is not null;
alter table public.cartas_online enable row level security;
drop policy if exists cartas_leer on public.cartas_online;
create policy cartas_leer on public.cartas_online for select to authenticated using (dueno = auth.uid());

create table if not exists public.mazos_online (
	usuario uuid not null references auth.users(id) on delete cascade,
	indice smallint not null check (indice between 0 and 4),
	nombre text not null,
	primary key (usuario, indice)
);
alter table public.mazos_online enable row level security;
drop policy if exists mazos_leer on public.mazos_online;
create policy mazos_leer on public.mazos_online for select to authenticated using (usuario = auth.uid());

-- -----------------------------------------------------------------------------
-- Presencia y sesiones
-- -----------------------------------------------------------------------------
-- Datos públicos del lobby (lo leen todos; se sincroniza en tiempo real).
create table if not exists public.presencia (
	usuario uuid primary key references auth.users(id) on delete cascade,
	nombre text not null,
	avatar_url text,
	estado text not null default 'disponible'
		check (estado in ('disponible', 'ausente', 'en_combate', 'intercambiando')),
	latido timestamptz not null default now(),
	conectado_desde timestamptz not null default now()
);
alter table public.presencia enable row level security;
drop policy if exists presencia_leer on public.presencia;
create policy presencia_leer on public.presencia for select to authenticated using (true);

-- Datos privados de la sesión (nunca los lee un cliente).
create table if not exists public.mp_sesiones (
	usuario uuid primary key references auth.users(id) on delete cascade,
	sesion uuid not null,
	ausente boolean not null default false,
	ultimo_latido timestamptz not null default now(),
	version_protocolo int not null
);
alter table public.mp_sesiones enable row level security;

-- Qué está haciendo cada jugador (combate o intercambio). La clave primaria
-- garantiza que nadie esté en dos actividades a la vez.
create table if not exists public.mp_ocupacion (
	usuario uuid primary key references auth.users(id) on delete cascade,
	tipo text not null check (tipo in ('combate', 'intercambio')),
	ref uuid not null,
	desde timestamptz not null default now()
);
alter table public.mp_ocupacion enable row level security;

-- -----------------------------------------------------------------------------
-- Chat general
-- -----------------------------------------------------------------------------
create table if not exists public.chat_mensajes (
	id bigint generated always as identity primary key,
	usuario uuid not null references auth.users(id) on delete cascade,
	nombre text not null,
	texto text not null,
	creado timestamptz not null default now()
);
create index if not exists chat_mensajes_creado on public.chat_mensajes (creado desc);
create index if not exists chat_mensajes_usuario on public.chat_mensajes (usuario, creado desc);
alter table public.chat_mensajes enable row level security;
drop policy if exists chat_leer on public.chat_mensajes;
create policy chat_leer on public.chat_mensajes for select to authenticated using (creado > now() - interval '2 days');

-- -----------------------------------------------------------------------------
-- Invitaciones (combate o intercambio)
-- -----------------------------------------------------------------------------
create table if not exists public.invitaciones (
	id uuid primary key default gen_random_uuid(),
	tipo text not null check (tipo in ('combate', 'intercambio')),
	de uuid not null references auth.users(id) on delete cascade,
	para uuid not null references auth.users(id) on delete cascade,
	de_nombre text not null,
	estado text not null default 'pendiente'
		check (estado in ('pendiente', 'aceptada', 'rechazada', 'caducada', 'cancelada')),
	mazo_de smallint,
	creada timestamptz not null default now(),
	vence timestamptz not null,
	respondida timestamptz,
	partida uuid,
	intercambio uuid,
	check (de <> para)
);
create unique index if not exists invitaciones_una_pendiente on public.invitaciones (de, para, tipo) where estado = 'pendiente';
create index if not exists invitaciones_para on public.invitaciones (para, estado);
alter table public.invitaciones enable row level security;
drop policy if exists invitaciones_leer on public.invitaciones;
create policy invitaciones_leer on public.invitaciones for select to authenticated using (auth.uid() in (de, para));

-- -----------------------------------------------------------------------------
-- Partidas PvP (historial = esta misma tabla: un registro por partida)
-- -----------------------------------------------------------------------------
create table if not exists public.partidas (
	id uuid primary key default gen_random_uuid(),
	jugador_a uuid not null references auth.users(id),
	jugador_b uuid not null references auth.users(id),
	nombre_a text not null,
	nombre_b text not null,
	estado text not null default 'en_curso'
		check (estado in ('en_curso', 'finalizada', 'abandonada', 'anulada')),
	ganador uuid references auth.users(id),
	perdedor uuid references auth.users(id),
	resultado text check (resultado in ('victoria', 'abandono', 'rendicion', 'empate', 'anulada')),
	iniciada timestamptz not null default now(),
	finalizada timestamptz,
	duracion_seg int,
	version int not null default 0,
	turno_de uuid,
	ultimo_movimiento timestamptz not null default now(),
	invitacion uuid unique,
	check (jugador_a <> jugador_b),
	check (estado = 'en_curso' or finalizada is not null)
);
create index if not exists partidas_a on public.partidas (jugador_a, iniciada desc);
create index if not exists partidas_b on public.partidas (jugador_b, iniciada desc);
alter table public.partidas enable row level security;
drop policy if exists partidas_leer on public.partidas;
create policy partidas_leer on public.partidas for select to authenticated using (true);

-- Estado interno (oculto): mazos de cada jugador y estado del motor de reglas.
create table if not exists public.partidas_estado (
	partida uuid primary key references public.partidas(id) on delete cascade,
	mazo_a jsonb not null,
	mazo_b jsonb not null,
	estado_juego jsonb,
	semilla bigint not null default (floor(random() * 2147483647))::bigint
);
alter table public.partidas_estado enable row level security;

create table if not exists public.partidas_acciones (
	id bigint generated always as identity primary key,
	partida uuid not null references public.partidas(id) on delete cascade,
	usuario uuid,
	version int not null,
	accion jsonb not null,
	creado timestamptz not null default now(),
	unique (partida, version)
);
alter table public.partidas_acciones enable row level security;

-- -----------------------------------------------------------------------------
-- Intercambios
-- -----------------------------------------------------------------------------
create table if not exists public.intercambios (
	id uuid primary key default gen_random_uuid(),
	jugador_a uuid not null references auth.users(id),
	jugador_b uuid not null references auth.users(id),
	nombre_a text not null,
	nombre_b text not null,
	estado text not null default 'abierto'
		check (estado in ('abierto', 'completado', 'cancelado', 'caducado')),
	version int not null default 1,
	oferta_a jsonb not null default '[]',
	oferta_b jsonb not null default '[]',
	confirmado_a int,
	confirmado_b int,
	creado timestamptz not null default now(),
	actualizado timestamptz not null default now(),
	cerrado timestamptz,
	cerrado_por uuid,
	motivo text,
	invitacion uuid unique,
	check (jugador_a <> jugador_b)
);
alter table public.intercambios enable row level security;
drop policy if exists intercambios_leer on public.intercambios;
create policy intercambios_leer on public.intercambios for select to authenticated using (auth.uid() in (jugador_a, jugador_b));

-- Registro permanente de transferencias de cartas.
create table if not exists public.transferencias_cartas (
	id bigint generated always as identity primary key,
	intercambio uuid not null references public.intercambios(id),
	carta uuid not null,
	carta_id text not null,
	shiny boolean not null,
	de uuid not null,
	para uuid not null,
	creado timestamptz not null default now(),
	unique (intercambio, carta)
);
alter table public.transferencias_cartas enable row level security;
drop policy if exists transferencias_leer on public.transferencias_cartas;
create policy transferencias_leer on public.transferencias_cartas for select to authenticated using (auth.uid() in (de, para));

-- -----------------------------------------------------------------------------
-- Auditoría y errores
-- -----------------------------------------------------------------------------
create table if not exists public.mp_auditoria (
	id bigint generated always as identity primary key,
	tipo text not null,
	usuario uuid,
	ref uuid,
	datos jsonb not null default '{}',
	creado timestamptz not null default now()
);
create index if not exists mp_auditoria_ref on public.mp_auditoria (ref);
alter table public.mp_auditoria enable row level security;

create table if not exists public.mp_errores (
	id bigint generated always as identity primary key,
	usuario uuid,
	contexto text not null,
	mensaje text not null,
	version_cliente text,
	creado timestamptz not null default now()
);
alter table public.mp_errores enable row level security;

-- =============================================================================
-- Funciones auxiliares (internas)
-- =============================================================================
create or replace function public.mp_auditar(p_tipo text, p_usuario uuid, p_ref uuid, p_datos jsonb default '{}')
returns void language sql security definer set search_path = public as $$
	insert into public.mp_auditoria (tipo, usuario, ref, datos) values (p_tipo, p_usuario, p_ref, coalesce(p_datos, '{}'));
$$;

create or replace function public.mp_nombre(p_usuario uuid) returns text
language sql stable security definer set search_path = public as $$
	select coalesce((select nullif(left(trim(nombre), 24), '') from public.perfiles where id = p_usuario), 'Jugador')
$$;

create or replace function public.mp_en_linea(p_usuario uuid) returns boolean
language sql stable security definer set search_path = public as $$
	select exists (select 1 from public.mp_sesiones
		where usuario = p_usuario
		and ultimo_latido > now() - make_interval(secs => public.mp_cfg('presencia_timeout_seg')))
$$;

-- Estado visible del jugador según lo que está haciendo.
create or replace function public.mp_estado_de(p_usuario uuid) returns text
language sql stable security definer set search_path = public as $$
	select case
		when not public.mp_en_linea(p_usuario) then 'desconectado'
		when exists (select 1 from public.mp_ocupacion where usuario = p_usuario and tipo = 'combate') then 'en_combate'
		when exists (select 1 from public.mp_ocupacion where usuario = p_usuario and tipo = 'intercambio') then 'intercambiando'
		when exists (select 1 from public.mp_sesiones where usuario = p_usuario and ausente) then 'ausente'
		else 'disponible' end
$$;

-- Recalcula el estado público del lobby de un jugador.
create or replace function public.mp_refrescar_estado(p_usuario uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v text := public.mp_estado_de(p_usuario);
begin
	if v = 'desconectado' then
		delete from public.presencia where usuario = p_usuario;
	else
		update public.presencia set estado = v where usuario = p_usuario and estado <> v;
	end if;
end $$;

-- Bloqueo por jugador para serializar operaciones que lo involucran
-- (siempre en el mismo orden para evitar bloqueos mutuos).
create or replace function public.mp_bloquear_jugadores(p_a uuid, p_b uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
	if p_a::text < p_b::text then
		perform pg_advisory_xact_lock(hashtextextended('mp_jugador:' || p_a::text, 0));
		perform pg_advisory_xact_lock(hashtextextended('mp_jugador:' || p_b::text, 0));
	else
		perform pg_advisory_xact_lock(hashtextextended('mp_jugador:' || p_b::text, 0));
		perform pg_advisory_xact_lock(hashtextextended('mp_jugador:' || p_a::text, 0));
	end if;
end $$;

create or replace function public.mp_requerir_sesion() returns uuid
language plpgsql stable security definer set search_path = public as $$
begin
	if auth.uid() is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if not public.mp_en_linea(auth.uid()) then raise exception 'No estás conectado al lobby.'; end if;
	return auth.uid();
end $$;

-- Libera las cartas y la ocupación de un intercambio que se cierra.
create or replace function public.mp_cerrar_intercambio(p_id uuid, p_estado text, p_por uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public as $$
declare v public.intercambios;
begin
	update public.intercambios
		set estado = p_estado, cerrado = now(), cerrado_por = p_por, motivo = p_motivo,
			confirmado_a = null, confirmado_b = null, actualizado = now()
		where id = p_id and estado = 'abierto'
		returning * into v;
	if not found then return; end if;
	update public.cartas_online set bloqueo_intercambio = null where bloqueo_intercambio = p_id;
	delete from public.mp_ocupacion where tipo = 'intercambio' and ref = p_id;
	perform public.mp_refrescar_estado(v.jugador_a);
	perform public.mp_refrescar_estado(v.jugador_b);
	perform public.mp_auditar('intercambio_' || p_estado, p_por, p_id, jsonb_build_object('motivo', p_motivo));
end $$;

-- Cierra una partida con un único resultado definitivo. Devuelve false si ya estaba cerrada.
create or replace function public.mp_cerrar_partida(p_partida uuid, p_ganador uuid, p_resultado text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v public.partidas;
begin
	select * into v from public.partidas where id = p_partida for update;
	if not found or v.estado <> 'en_curso' then return false; end if;
	if p_ganador is not null and p_ganador not in (v.jugador_a, v.jugador_b) then
		raise exception 'Ganador inválido';
	end if;
	update public.partidas set
		estado = case when p_resultado = 'abandono' then 'abandonada'
			when p_resultado = 'anulada' then 'anulada' else 'finalizada' end,
		ganador = p_ganador,
		perdedor = case when p_ganador is null then null
			when p_ganador = v.jugador_a then v.jugador_b else v.jugador_a end,
		resultado = p_resultado,
		finalizada = now(),
		duracion_seg = greatest(0, extract(epoch from now() - v.iniciada)::int),
		version = v.version + 1
	where id = p_partida;
	delete from public.mp_ocupacion where tipo = 'combate' and ref = p_partida;
	perform public.mp_refrescar_estado(v.jugador_a);
	perform public.mp_refrescar_estado(v.jugador_b);
	perform public.mp_auditar('partida_cerrada', p_ganador, p_partida, jsonb_build_object('resultado', p_resultado));
	return true;
end $$;

-- =============================================================================
-- Limpieza periódica: invitaciones vencidas, intercambios inactivos o con
-- jugadores desconectados, presencias viejas.
-- =============================================================================
create or replace function public.mp_limpiar() returns void
language plpgsql security definer set search_path = public as $$
declare r record;
begin
	update public.invitaciones set estado = 'caducada', respondida = now()
		where estado = 'pendiente' and vence < now();

	for r in select id from public.intercambios where estado = 'abierto'
		and actualizado < now() - make_interval(secs => public.mp_cfg('intercambio_inactividad_seg'))
	loop
		perform public.mp_cerrar_intercambio(r.id, 'caducado', null, 'Se cerró por inactividad.');
	end loop;

	for r in select i.id from public.intercambios i where i.estado = 'abierto' and exists (
		select 1 from public.mp_sesiones s where s.usuario in (i.jugador_a, i.jugador_b)
			and s.ultimo_latido < now() - make_interval(secs => public.mp_cfg('intercambio_desconexion_seg'))
		union all
		select 1 where not exists (select 1 from public.mp_sesiones s where s.usuario = i.jugador_a)
			or not exists (select 1 from public.mp_sesiones s where s.usuario = i.jugador_b))
	loop
		perform public.mp_cerrar_intercambio(r.id, 'cancelado', null, 'Un jugador se desconectó.');
	end loop;

	delete from public.presencia p where not public.mp_en_linea(p.usuario);
	delete from public.chat_mensajes where creado < now() - interval '7 days';
end $$;

-- =============================================================================
-- API para el juego (RPC). Todas validan auth.uid().
-- =============================================================================

-- Conectarse al lobby. Una sesión nueva reemplaza a la anterior (control de
-- sesiones duplicadas): la vieja recibe "reemplazada" en su próximo latido.
create or replace function public.mp_conectar(p_sesion uuid, p_version int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_reemplazo boolean := false; v_avatar text;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_sesion is null then raise exception 'Sesión inválida.'; end if;
	if p_version is distinct from public.mp_cfg('protocolo_version') then
		raise exception 'Versión incompatible: actualizá el juego (servidor v%, juego v%).', public.mp_cfg('protocolo_version'), p_version;
	end if;
	select (sesion <> p_sesion and ultimo_latido > now() - make_interval(secs => public.mp_cfg('presencia_timeout_seg')))
		into v_reemplazo from public.mp_sesiones where usuario = v_uid;
	insert into public.mp_sesiones (usuario, sesion, ausente, ultimo_latido, version_protocolo)
		values (v_uid, p_sesion, false, now(), p_version)
		on conflict (usuario) do update set sesion = excluded.sesion, ausente = false,
			ultimo_latido = now(), version_protocolo = excluded.version_protocolo;
	select avatar_url into v_avatar from public.perfiles where id = v_uid;
	insert into public.presencia (usuario, nombre, avatar_url, estado, latido, conectado_desde)
		values (v_uid, public.mp_nombre(v_uid), v_avatar, 'disponible', now(), now())
		on conflict (usuario) do update set nombre = excluded.nombre, avatar_url = excluded.avatar_url, latido = now();
	perform public.mp_refrescar_estado(v_uid);
	perform public.mp_auditar('conexion', v_uid, p_sesion, jsonb_build_object('reemplazo', coalesce(v_reemplazo, false)));
	return jsonb_build_object('ok', true, 'usuario', v_uid, 'nombre', public.mp_nombre(v_uid),
		'reemplazo_otra_sesion', coalesce(v_reemplazo, false),
		'ocupacion', (select jsonb_build_object('tipo', tipo, 'ref', ref) from public.mp_ocupacion where usuario = v_uid),
		'servidor_ahora', now());
end $$;

-- Latido cada ~15 s. Mantiene la presencia y avisa si otra sesión tomó el control.
create or replace function public.mp_latido(p_sesion uuid, p_ausente boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_sesion uuid; v_ultima timestamptz;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select sesion into v_sesion from public.mp_sesiones where usuario = v_uid for update;
	if v_sesion is null then
		return jsonb_build_object('ok', false, 'motivo', 'sin_sesion');
	end if;
	if v_sesion <> p_sesion then
		return jsonb_build_object('ok', false, 'motivo', 'reemplazada');
	end if;
	update public.mp_sesiones set ultimo_latido = now(), ausente = coalesce(p_ausente, false) where usuario = v_uid;
	update public.presencia set latido = now() where usuario = v_uid;
	if not found then
		insert into public.presencia (usuario, nombre, avatar_url) select v_uid, public.mp_nombre(v_uid), avatar_url from public.perfiles where id = v_uid
			on conflict (usuario) do nothing;
	end if;
	perform public.mp_refrescar_estado(v_uid);
	-- Limpieza oportunista como mucho cada 10 s.
	select (valor #>> '{}')::timestamptz into v_ultima from public.mp_config where clave = '_ultima_limpieza';
	if v_ultima is null or v_ultima < now() - interval '10 seconds' then
		insert into public.mp_config (clave, valor) values ('_ultima_limpieza', to_jsonb(now()))
			on conflict (clave) do update set valor = excluded.valor;
		perform public.mp_limpiar();
	end if;
	return jsonb_build_object('ok', true,
		'ocupacion', (select jsonb_build_object('tipo', tipo, 'ref', ref) from public.mp_ocupacion where usuario = v_uid),
		'servidor_ahora', now());
end $$;

create or replace function public.mp_desconectar(p_sesion uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
	if v_uid is null then return; end if;
	update public.mp_sesiones set ultimo_latido = now() - interval '1 day'
		where usuario = v_uid and sesion = p_sesion;
	if found then
		delete from public.presencia where usuario = v_uid;
		perform public.mp_auditar('desconexion', v_uid, p_sesion);
	end if;
end $$;

-- Chat: texto plano, sin etiquetas, con límite de frecuencia.
create or replace function public.chat_enviar(p_texto text) returns bigint
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v_texto text; v_id bigint;
begin
	perform pg_advisory_xact_lock(hashtextextended('mp_chat:' || v_uid::text, 0));
	v_texto := coalesce(p_texto, '');
	v_texto := regexp_replace(v_texto, '[[:cntrl:]\u200B-\u200F\u202A-\u202E\u2066-\u2069]', ' ', 'g');
	v_texto := replace(replace(v_texto, '<', '‹'), '>', '›');
	v_texto := btrim(regexp_replace(v_texto, '\s+', ' ', 'g'));
	if v_texto = '' then raise exception 'El mensaje está vacío.'; end if;
	if char_length(v_texto) > public.mp_cfg('chat_largo_max') then
		raise exception 'El mensaje es demasiado largo (máximo % caracteres).', public.mp_cfg('chat_largo_max');
	end if;
	if exists (select 1 from public.chat_mensajes where usuario = v_uid and creado > now() - interval '1 second') then
		raise exception 'Estás escribiendo muy rápido.';
	end if;
	if (select count(*) from public.chat_mensajes where usuario = v_uid and creado > now() - interval '10 seconds')
		>= public.mp_cfg('chat_mensajes_por_10s') then
		raise exception 'Estás escribiendo muy rápido. Esperá unos segundos.';
	end if;
	insert into public.chat_mensajes (usuario, nombre, texto) values (v_uid, public.mp_nombre(v_uid), v_texto)
		returning id into v_id;
	return v_id;
end $$;

-- Valida un mazo online y devuelve su contenido (carta_id + shiny).
create or replace function public.mp_mazo_contenido(p_usuario uuid, p_mazo smallint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_total int; v jsonb;
begin
	if p_mazo is null or p_mazo < 0 or p_mazo > 4 then raise exception 'Elegí un mazo.'; end if;
	select count(*), jsonb_agg(jsonb_build_object('instancia', id, 'carta', carta_id, 'shiny', shiny) order by obtenida, id)
		into v_total, v from public.cartas_online where dueno = p_usuario and mazo = p_mazo;
	if v_total = 0 then raise exception 'Ese mazo está vacío.'; end if;
	if v_total > public.mp_cfg('mazo_max') then raise exception 'El mazo supera las % cartas.', public.mp_cfg('mazo_max'); end if;
	return v;
end $$;

-- Invitar a combatir o a intercambiar.
create or replace function public.mp_invitar(p_para uuid, p_tipo text, p_mazo smallint default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v_id uuid; v_estado text;
begin
	if p_tipo not in ('combate', 'intercambio') then raise exception 'Tipo de invitación inválido.'; end if;
	if p_para is null or p_para = v_uid then raise exception 'Elegí a otro jugador.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('mp_invitar:' || v_uid::text, 0));
	if (select count(*) from public.invitaciones where de = v_uid and creada > now() - interval '1 minute')
		>= public.mp_cfg('invitaciones_por_minuto') then
		raise exception 'Enviaste demasiadas invitaciones. Esperá un momento.';
	end if;
	if public.mp_estado_de(v_uid) not in ('disponible', 'ausente') then
		raise exception 'No podés invitar mientras estás en un combate o intercambio.';
	end if;
	v_estado := public.mp_estado_de(p_para);
	if v_estado = 'desconectado' then raise exception 'Ese jugador no está conectado.'; end if;
	if v_estado in ('en_combate', 'intercambiando') then raise exception 'Ese jugador está ocupado.'; end if;
	if p_tipo = 'combate' then perform public.mp_mazo_contenido(v_uid, p_mazo); end if;
	update public.invitaciones set estado = 'caducada', respondida = now()
		where de = v_uid and para = p_para and tipo = p_tipo and estado = 'pendiente' and vence < now();
	if exists (select 1 from public.invitaciones where de = v_uid and para = p_para and tipo = p_tipo and estado = 'pendiente') then
		raise exception 'Ya le enviaste una invitación a ese jugador.';
	end if;
	insert into public.invitaciones (tipo, de, para, de_nombre, mazo_de, vence)
		values (p_tipo, v_uid, p_para, public.mp_nombre(v_uid), case when p_tipo = 'combate' then p_mazo end,
			now() + make_interval(secs => public.mp_cfg('invitacion_seg')))
		returning id into v_id;
	perform public.mp_auditar('invitacion', v_uid, v_id, jsonb_build_object('tipo', p_tipo, 'para', p_para));
	return v_id;
end $$;

create or replace function public.mp_cancelar_invitacion(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
	if auth.uid() is null then raise exception 'Tenés que iniciar sesión.'; end if;
	update public.invitaciones set estado = 'cancelada', respondida = now()
		where id = p_id and de = auth.uid() and estado = 'pendiente';
end $$;

-- Responder una invitación. Aceptar crea la partida o el intercambio en la
-- misma transacción. Una invitación solo puede aceptarse una vez.
create or replace function public.mp_responder_invitacion(p_id uuid, p_aceptar boolean, p_mazo smallint default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v public.invitaciones; v_ref uuid; v_mazo_a jsonb; v_mazo_b jsonb;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into v from public.invitaciones where id = p_id for update;
	if not found or v.para <> v_uid then raise exception 'La invitación no existe.'; end if;
	if v.estado = 'aceptada' then
		return jsonb_build_object('estado', 'aceptada', 'partida', v.partida, 'intercambio', v.intercambio);
	end if;
	if v.estado <> 'pendiente' then raise exception 'La invitación ya no está disponible (%).', v.estado; end if;
	if v.vence < now() then
		update public.invitaciones set estado = 'caducada', respondida = now() where id = p_id;
		return jsonb_build_object('estado', 'caducada');
	end if;
	if not coalesce(p_aceptar, false) then
		update public.invitaciones set estado = 'rechazada', respondida = now() where id = p_id;
		return jsonb_build_object('estado', 'rechazada');
	end if;

	perform public.mp_requerir_sesion();
	perform public.mp_bloquear_jugadores(v.de, v.para);
	if not public.mp_en_linea(v.de) then raise exception 'El otro jugador ya no está conectado.'; end if;
	if exists (select 1 from public.mp_ocupacion where usuario in (v.de, v.para)) then
		raise exception 'Uno de los jugadores ya está en un combate o intercambio.';
	end if;

	if v.tipo = 'combate' then
		v_mazo_a := public.mp_mazo_contenido(v.de, v.mazo_de);
		v_mazo_b := public.mp_mazo_contenido(v.para, p_mazo);
		insert into public.partidas (jugador_a, jugador_b, nombre_a, nombre_b, turno_de, invitacion)
			values (v.de, v.para, public.mp_nombre(v.de), public.mp_nombre(v.para), v.de, v.id)
			returning id into v_ref;
		insert into public.partidas_estado (partida, mazo_a, mazo_b) values (v_ref, v_mazo_a, v_mazo_b);
		insert into public.mp_ocupacion (usuario, tipo, ref) values (v.de, 'combate', v_ref), (v.para, 'combate', v_ref);
		update public.invitaciones set estado = 'aceptada', respondida = now(), partida = v_ref where id = p_id;
	else
		insert into public.intercambios (jugador_a, jugador_b, nombre_a, nombre_b, invitacion)
			values (v.de, v.para, public.mp_nombre(v.de), public.mp_nombre(v.para), v.id)
			returning id into v_ref;
		insert into public.mp_ocupacion (usuario, tipo, ref) values (v.de, 'intercambio', v_ref), (v.para, 'intercambio', v_ref);
		update public.invitaciones set estado = 'aceptada', respondida = now(), intercambio = v_ref where id = p_id;
	end if;
	-- Las demás invitaciones pendientes de ambos quedan canceladas.
	update public.invitaciones set estado = 'cancelada', respondida = now()
		where estado = 'pendiente' and id <> p_id and (de in (v.de, v.para) or para in (v.de, v.para));
	perform public.mp_refrescar_estado(v.de);
	perform public.mp_refrescar_estado(v.para);
	perform public.mp_auditar('invitacion_aceptada', v_uid, v_ref, jsonb_build_object('tipo', v.tipo, 'invitacion', v.id));
	return jsonb_build_object('estado', 'aceptada', 'tipo', v.tipo,
		'partida', case when v.tipo = 'combate' then v_ref end,
		'intercambio', case when v.tipo = 'intercambio' then v_ref end);
end $$;

-- Rendirse en una partida.
create or replace function public.mp_rendirse(p_partida uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v public.partidas;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into v from public.partidas where id = p_partida;
	if not found or v_uid not in (v.jugador_a, v.jugador_b) then raise exception 'La partida no existe.'; end if;
	perform public.mp_cerrar_partida(p_partida, case when v_uid = v.jugador_a then v.jugador_b else v.jugador_a end, 'rendicion');
	return (select to_jsonb(p) - 'version' from public.partidas p where id = p_partida);
end $$;

-- Reclamar la victoria si el rival lleva demasiado tiempo desconectado.
create or replace function public.mp_reclamar_abandono(p_partida uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v public.partidas; v_rival uuid; v_ultimo timestamptz;
begin
	select * into v from public.partidas where id = p_partida;
	if not found or v_uid not in (v.jugador_a, v.jugador_b) then raise exception 'La partida no existe.'; end if;
	if v.estado <> 'en_curso' then return to_jsonb(v); end if;
	v_rival := case when v_uid = v.jugador_a then v.jugador_b else v.jugador_a end;
	select ultimo_latido into v_ultimo from public.mp_sesiones where usuario = v_rival;
	if v_ultimo is not null and v_ultimo > now() - make_interval(secs => public.mp_cfg('abandono_seg')) then
		raise exception 'Tu rival todavía puede reconectarse.';
	end if;
	perform public.mp_cerrar_partida(p_partida, v_uid, 'abandono');
	return (select to_jsonb(p) from public.partidas p where id = p_partida);
end $$;

-- Estadísticas e historial de combates de un jugador.
create or replace function public.mp_historial(p_usuario uuid default null, p_limite int default 10) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := coalesce(p_usuario, auth.uid()); v_total int; v_victorias int; v_derrotas int;
begin
	if auth.uid() is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select count(*) filter (where estado in ('finalizada', 'abandonada')),
		count(*) filter (where ganador = v_uid),
		count(*) filter (where perdedor = v_uid)
		into v_total, v_victorias, v_derrotas
		from public.partidas where v_uid in (jugador_a, jugador_b);
	return jsonb_build_object(
		'usuario', v_uid,
		'total', v_total, 'victorias', v_victorias, 'derrotas', v_derrotas,
		'porcentaje', case when v_total > 0 then round(100.0 * v_victorias / v_total, 1) else 0 end,
		'ultimas', coalesce((select jsonb_agg(x order by x.iniciada desc) from (
			select p.id, p.iniciada, p.finalizada, p.duracion_seg, p.estado, p.resultado,
				case when p.jugador_a = v_uid then p.nombre_b else p.nombre_a end as oponente,
				case when p.ganador = v_uid then 'victoria' when p.perdedor = v_uid then 'derrota'
					when p.estado = 'en_curso' then 'en_curso' else 'sin_resultado' end as para_mi
			from public.partidas p where v_uid in (p.jugador_a, p.jugador_b)
			order by p.iniciada desc limit greatest(1, least(coalesce(p_limite, 10), 50))) x), '[]'::jsonb));
end $$;

-- =============================================================================
-- Colección online
-- =============================================================================
create or replace function public.mp_reclamar_kit_inicial() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_ya timestamptz; v_total int := 0;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	insert into public.colecciones_online (usuario) values (v_uid) on conflict (usuario) do nothing;
	select kit_entregado into v_ya from public.colecciones_online where usuario = v_uid for update;
	if v_ya is not null then return jsonb_build_object('entregado', false, 'motivo', 'ya_entregado'); end if;
	insert into public.mazos_online (usuario, indice, nombre)
		select v_uid, i, case when i = 0 then 'Mazo inicial' else 'Mazo ' || (i + 1) end from generate_series(0, 4) i
		on conflict do nothing;
	insert into public.cartas_online (dueno, carta_id, shiny, mazo, origen)
		select v_uid, k.carta_id, false, 0, 'inicial' from public.mp_kit_inicial k, generate_series(1, k.cantidad);
	get diagnostics v_total = row_count;
	update public.colecciones_online set kit_entregado = now() where usuario = v_uid;
	perform public.mp_auditar('kit_inicial', v_uid, null, jsonb_build_object('cartas', v_total));
	return jsonb_build_object('entregado', true, 'cartas', v_total);
end $$;

-- Mueve cartas propias a un mazo (0-4) o a la colección (null).
create or replace function public.mp_mazo_asignar(p_cartas uuid[], p_mazo smallint) returns int
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_n int; v_total int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_mazo is not null and (p_mazo < 0 or p_mazo > 4) then raise exception 'Mazo inválido.'; end if;
	if coalesce(array_length(p_cartas, 1), 0) = 0 then return 0; end if;
	if exists (select 1 from public.mp_ocupacion where usuario = v_uid and tipo = 'combate') then
		raise exception 'No podés cambiar tus mazos durante un combate.';
	end if;
	perform 1 from public.cartas_online where id = any(p_cartas) order by id for update;
	if (select count(*) from public.cartas_online where id = any(p_cartas) and dueno = v_uid) <> (select count(distinct x) from unnest(p_cartas) x) then
		raise exception 'Alguna carta no es tuya.';
	end if;
	update public.cartas_online set mazo = p_mazo where id = any(p_cartas) and dueno = v_uid;
	get diagnostics v_n = row_count;
	if p_mazo is not null then
		select count(*) into v_total from public.cartas_online where dueno = v_uid and mazo = p_mazo;
		if v_total > public.mp_cfg('mazo_max') then
			raise exception 'El mazo ya tiene el máximo de % cartas.', public.mp_cfg('mazo_max');
		end if;
	end if;
	return v_n;
end $$;

create or replace function public.mp_mazo_renombrar(p_mazo smallint, p_nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare v_nombre text := left(btrim(regexp_replace(coalesce(p_nombre, ''), '[[:cntrl:]<>]', '', 'g')), 24);
begin
	if auth.uid() is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_mazo < 0 or p_mazo > 4 then raise exception 'Mazo inválido.'; end if;
	if v_nombre = '' then v_nombre := 'Mazo ' || (p_mazo + 1); end if;
	insert into public.mazos_online (usuario, indice, nombre) values (auth.uid(), p_mazo, v_nombre)
		on conflict (usuario, indice) do update set nombre = excluded.nombre;
end $$;

-- =============================================================================
-- Intercambios
-- =============================================================================
create or replace function public.mp_oferta_detalle(p_ids uuid[]) returns jsonb
language sql stable security definer set search_path = public as $$
	select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'carta', c.carta_id, 'shiny', c.shiny,
		'nombre', k.nombre, 'rareza', k.rareza, 'tipo', k.tipo) order by k.rareza desc, k.nombre, c.id), '[]'::jsonb)
	from public.cartas_online c join public.catalogo_cartas k on k.id = c.carta_id
	where c.id = any(p_ids)
$$;

-- Cambia las cartas que ofrece el jugador. Invalida ambas confirmaciones.
create or replace function public.intercambio_ofertar(p_id uuid, p_cartas uuid[], p_version int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v public.intercambios; v_soy_a boolean; v_ids uuid[];
begin
	select * into v from public.intercambios where id = p_id for update;
	if not found or v_uid not in (v.jugador_a, v.jugador_b) then raise exception 'El intercambio no existe.'; end if;
	if v.estado <> 'abierto' then raise exception 'El intercambio ya está cerrado (%).', v.estado; end if;
	if p_version is distinct from v.version then raise exception 'La propuesta cambió. Revisala de nuevo.'; end if;
	v_soy_a := v_uid = v.jugador_a;
	select coalesce(array_agg(distinct x), '{}') into v_ids from unnest(coalesce(p_cartas, '{}')) x where x is not null;
	if coalesce(array_length(v_ids, 1), 0) > public.mp_cfg('max_cartas_por_oferta') then
		raise exception 'Podés ofrecer como máximo % cartas.', public.mp_cfg('max_cartas_por_oferta');
	end if;
	-- Bloqueo de las cartas involucradas (orden fijo).
	perform 1 from public.cartas_online where id = any(v_ids) or (bloqueo_intercambio = p_id and dueno = v_uid)
		order by id for update;
	if (select count(*) from public.cartas_online where id = any(v_ids) and dueno = v_uid) <> coalesce(array_length(v_ids, 1), 0) then
		raise exception 'Alguna de esas cartas no es tuya.';
	end if;
	if exists (select 1 from public.cartas_online where id = any(v_ids) and bloqueo_intercambio is not null and bloqueo_intercambio <> p_id) then
		raise exception 'Alguna de esas cartas está en otro intercambio.';
	end if;
	update public.cartas_online set bloqueo_intercambio = null
		where bloqueo_intercambio = p_id and dueno = v_uid and not (id = any(v_ids));
	update public.cartas_online set bloqueo_intercambio = p_id where id = any(v_ids);
	update public.intercambios set
		oferta_a = case when v_soy_a then public.mp_oferta_detalle(v_ids) else oferta_a end,
		oferta_b = case when v_soy_a then oferta_b else public.mp_oferta_detalle(v_ids) end,
		version = version + 1, confirmado_a = null, confirmado_b = null, actualizado = now()
		where id = p_id returning * into v;
	perform public.mp_auditar('intercambio_oferta', v_uid, p_id, jsonb_build_object('cartas', to_jsonb(v_ids), 'version', v.version));
	return to_jsonb(v);
end $$;

-- Confirmación individual. Cuando ambos confirmaron la MISMA versión, se
-- ejecuta la transferencia en esta misma transacción.
create or replace function public.intercambio_confirmar(p_id uuid, p_version int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
	v_uid uuid := public.mp_requerir_sesion(); v public.intercambios;
	v_ids_a uuid[]; v_ids_b uuid[]; v_motivo text; v_max int := public.mp_cfg('max_cartas_online');
begin
	select * into v from public.intercambios where id = p_id for update;
	if not found or v_uid not in (v.jugador_a, v.jugador_b) then raise exception 'El intercambio no existe.'; end if;
	if v.estado = 'completado' then return to_jsonb(v); end if;   -- pedido repetido: idempotente
	if v.estado <> 'abierto' then raise exception 'El intercambio ya está cerrado (%).', v.estado; end if;
	if p_version is distinct from v.version then raise exception 'La propuesta cambió. Revisala de nuevo.'; end if;
	if jsonb_array_length(v.oferta_a) + jsonb_array_length(v.oferta_b) = 0 then
		raise exception 'No hay cartas en la propuesta.';
	end if;

	if v_uid = v.jugador_a then
		update public.intercambios set confirmado_a = v.version, actualizado = now() where id = p_id returning * into v;
	else
		update public.intercambios set confirmado_b = v.version, actualizado = now() where id = p_id returning * into v;
	end if;
	perform public.mp_auditar('intercambio_confirmacion', v_uid, p_id, jsonb_build_object('version', v.version));
	if v.confirmado_a is distinct from v.version or v.confirmado_b is distinct from v.version then
		return to_jsonb(v);
	end if;

	-- ===== Ejecución =====
	select coalesce(array_agg((e ->> 'id')::uuid), '{}') into v_ids_a from jsonb_array_elements(v.oferta_a) e;
	select coalesce(array_agg((e ->> 'id')::uuid), '{}') into v_ids_b from jsonb_array_elements(v.oferta_b) e;
	perform public.mp_bloquear_jugadores(v.jugador_a, v.jugador_b);
	perform 1 from public.cartas_online where id = any(v_ids_a || v_ids_b) order by id for update;

	if (select count(*) from public.cartas_online where id = any(v_ids_a) and dueno = v.jugador_a and bloqueo_intercambio = p_id)
			<> coalesce(array_length(v_ids_a, 1), 0)
		or (select count(*) from public.cartas_online where id = any(v_ids_b) and dueno = v.jugador_b and bloqueo_intercambio = p_id)
			<> coalesce(array_length(v_ids_b, 1), 0) then
		v_motivo := 'Alguna carta ya no está disponible.';
	elsif (select count(*) from public.cartas_online where dueno = v.jugador_a) - coalesce(array_length(v_ids_a, 1), 0)
			+ coalesce(array_length(v_ids_b, 1), 0) > v_max
		or (select count(*) from public.cartas_online where dueno = v.jugador_b) - coalesce(array_length(v_ids_b, 1), 0)
			+ coalesce(array_length(v_ids_a, 1), 0) > v_max then
		v_motivo := 'Uno de los jugadores no tiene espacio en su colección.';
	end if;
	if v_motivo is not null then
		perform public.mp_cerrar_intercambio(p_id, 'cancelado', null, v_motivo);
		return (select to_jsonb(i) from public.intercambios i where id = p_id);
	end if;

	insert into public.transferencias_cartas (intercambio, carta, carta_id, shiny, de, para)
		select p_id, c.id, c.carta_id, c.shiny, c.dueno,
			case when c.dueno = v.jugador_a then v.jugador_b else v.jugador_a end
		from public.cartas_online c where c.id = any(v_ids_a || v_ids_b);
	update public.cartas_online set
		dueno = case when dueno = v.jugador_a then v.jugador_b else v.jugador_a end,
		mazo = null, bloqueo_intercambio = null, origen = 'intercambio:' || p_id::text, obtenida = now()
		where id = any(v_ids_a || v_ids_b);
	update public.intercambios set estado = 'completado', cerrado = now(), actualizado = now(), motivo = null
		where id = p_id returning * into v;
	delete from public.mp_ocupacion where tipo = 'intercambio' and ref = p_id;
	perform public.mp_refrescar_estado(v.jugador_a);
	perform public.mp_refrescar_estado(v.jugador_b);
	perform public.mp_auditar('intercambio_completado', v_uid, p_id,
		jsonb_build_object('a_entrega', to_jsonb(v_ids_a), 'b_entrega', to_jsonb(v_ids_b), 'version', v.version));
	return to_jsonb(v);
end $$;

create or replace function public.intercambio_cancelar(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v public.intercambios;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into v from public.intercambios where id = p_id for update;
	if not found or v_uid not in (v.jugador_a, v.jugador_b) then raise exception 'El intercambio no existe.'; end if;
	if v.estado = 'abierto' then
		perform public.mp_cerrar_intercambio(p_id, 'cancelado', v_uid, 'Cancelado por ' || public.mp_nombre(v_uid) || '.');
	end if;
	return (select to_jsonb(i) from public.intercambios i where id = p_id);
end $$;

-- Registro de errores del cliente (con límite).
create or replace function public.mp_reportar_error(p_contexto text, p_mensaje text, p_version text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
	if auth.uid() is null then return; end if;
	if (select count(*) from public.mp_errores where usuario = auth.uid() and creado > now() - interval '1 minute') >= 10 then return; end if;
	insert into public.mp_errores (usuario, contexto, mensaje, version_cliente)
		values (auth.uid(), left(coalesce(p_contexto, ''), 80), left(coalesce(p_mensaje, ''), 1000), left(p_version, 20));
end $$;

-- =============================================================================
-- Permisos: las funciones internas no las puede llamar un cliente.
-- =============================================================================
do $$
declare f text;
begin
	foreach f in array array[
		'mp_auditar(text,uuid,uuid,jsonb)', 'mp_refrescar_estado(uuid)', 'mp_bloquear_jugadores(uuid,uuid)',
		'mp_cerrar_intercambio(uuid,text,uuid,text)', 'mp_cerrar_partida(uuid,uuid,text)', 'mp_limpiar()',
		'mp_mazo_contenido(uuid,smallint)', 'mp_oferta_detalle(uuid[])', 'mp_estado_de(uuid)', 'mp_en_linea(uuid)',
		'mp_nombre(uuid)', 'mp_requerir_sesion()', 'mp_cfg(text)']
	loop
		execute format('revoke all on function public.%s from public, anon, authenticated', f);
		execute format('grant execute on function public.%s to service_role', f);
	end loop;
	foreach f in array array[
		'mp_conectar(uuid,int)', 'mp_latido(uuid,boolean)', 'mp_desconectar(uuid)', 'chat_enviar(text)',
		'mp_invitar(uuid,text,smallint)', 'mp_cancelar_invitacion(uuid)', 'mp_responder_invitacion(uuid,boolean,smallint)',
		'mp_rendirse(uuid)', 'mp_reclamar_abandono(uuid)', 'mp_historial(uuid,int)', 'mp_reclamar_kit_inicial()',
		'mp_mazo_asignar(uuid[],smallint)', 'mp_mazo_renombrar(smallint,text)',
		'intercambio_ofertar(uuid,uuid[],int)', 'intercambio_confirmar(uuid,int)', 'intercambio_cancelar(uuid)',
		'mp_reportar_error(text,text,text)']
	loop
		execute format('revoke all on function public.%s from public, anon', f);
		execute format('grant execute on function public.%s to authenticated', f);
	end loop;
end $$;

-- Las tablas nuevas: los clientes solo pueden leer (según las políticas).
revoke insert, update, delete, truncate on public.mp_config, public.catalogo_cartas, public.mp_kit_inicial,
	public.colecciones_online, public.cartas_online, public.mazos_online, public.presencia, public.mp_sesiones,
	public.mp_ocupacion, public.chat_mensajes, public.invitaciones, public.partidas, public.partidas_estado,
	public.partidas_acciones, public.intercambios, public.transferencias_cartas, public.mp_auditoria, public.mp_errores
	from anon, authenticated;

-- =============================================================================
-- Tiempo real (WSS): cambios que los clientes reciben al instante.
-- =============================================================================
do $$
declare t text;
begin
	if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
		create publication supabase_realtime;
	end if;
	foreach t in array array['presencia', 'chat_mensajes', 'invitaciones', 'partidas', 'intercambios', 'cartas_online']
	loop
		if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
			execute format('alter publication supabase_realtime add table public.%I', t);
		end if;
	end loop;
end $$;
alter table public.intercambios replica identity full;
alter table public.invitaciones replica identity full;

-- =============================================================================
-- Datos: catálogo (86 cartas) y kit inicial (40 cartas)
-- =============================================================================
insert into public.catalogo_cartas (id,nombre,rareza,tipo,coste,shiny_posible) values
('arco_curvo','Arco Curvo',1,3,1,true),
('arenas_devoradoras','Arenas Devoradoras',0,5,1,true),
('avalancha_del_norte','Avalancha del Norte',2,4,3,true),
('boveda_de_granito','Bóveda de Granito',0,4,2,true),
('caden','Caden',0,0,2,true),
('cadenas_subterraneas','Cadenas Subterráneas',1,5,2,true),
('cenizas_del_cataclismo','Cenizas del Cataclismo',2,4,3,true),
('cristales_explosivos','Cristales Explosivos',2,5,3,true),
('cristalizacion_terrenal','Cristalización Terrenal',0,4,2,true),
('daga_de_guerra','Daga de Guerra',1,3,1,true),
('descomposicion_del_suelo','Descomposición del Suelo',1,4,2,true),
('deshielo_primordial','Deshielo Primordial',0,4,1,true),
('dominio_de_las_dunas','Dominio de las Dunas',0,4,1,true),
('dominio_elemental','Dominio Elemental',3,4,4,true),
('el_samurai_viajero','El Samurai Viajero',2,0,4,true),
('emboscada_del_norte','Emboscada del Norte',2,5,3,true),
('erupcion_del_abismo','Erupción del Abismo',1,4,2,true),
('espada_dentada','Espada Dentada',0,3,1,true),
('espada_serrada','Espada Serrada',3,3,1,true),
('espejo_de_escarcha','Espejo de Escarcha',3,5,3,true),
('espinas_del_exilio','Espinas del Exilio',0,4,1,true),
('espinas_del_pantano','Espinas del Pantano',0,5,1,true),
('fango_corrosivo','Fango Corrosivo',0,5,1,true),
('fosa_pantanosa','Fosa Pantanosa',1,5,2,true),
('fragmentos_de_hielo','Fragmentos de Hielo',0,5,2,true),
('furia_de_las_profundidades','Furia de las Profundidades',1,4,2,true),
('garrote_con_clavos','Garrote con Clavos',0,3,1,true),
('grieta_ardiente','Grieta Ardiente',1,5,2,true),
('hacha_de_doble_filo','Hacha de Doble Filo',2,3,1,true),
('hermana_sofia','Hermana Sofía',3,0,4,true),
('hielo_quebradizo','Hielo Quebradizo',0,5,1,true),
('hoz_de_guerra','Hoz de Guerra',0,3,1,true),
('hua','Hua',0,0,2,true),
('idril','Idril',0,0,1,true),
('inubriel','Inubriel',0,0,1,true),
('kara_vorn','Kara Vorn',1,0,3,true),
('la_boca_de_la_tierra','La Boca de la Tierra',3,5,4,true),
('ladera_traicionera','Ladera Traicionera',0,5,1,true),
('lago_le_garde','Lago Le''Garde',0,0,1,true),
('lanza_de_guerra','Lanza de Guerra',2,3,1,true),
('laurel','Laurel',2,0,3,true),
('llama_subterranea','Llama Subterránea',0,4,2,true),
('llamado_del_geiser','Llamado del Géiser',1,4,3,true),
('lluvia_torrencial','Lluvia Torrencial',0,4,2,true),
('losa_desprendida','Losa Desprendida',1,5,2,true),
('lucce','Lucce',2,0,3,true),
('lucce_prime','Lucce Prime',3,0,4,true),
('lucien_valtor','Lucien Valtor',3,0,4,true),
('maldicion_del_permafrost','Maldición del Permafrost',2,4,3,true),
('mandibulas_del_cazador','Mandíbulas del Cazador',0,5,2,true),
('mangual','Mangual',0,3,1,true),
('manto_de_nieve','Manto de Nieve',0,4,2,true),
('marea_congelante','Marea Congelante',2,4,3,true),
('martillo_de_guerra','Martillo de Guerra',1,3,1,true),
('mayne_asceor','Mayne Asceor',0,0,1,true),
('maza_de_puas','Maza de Púas',0,3,1,true),
('morgana_lacroix','Morgana LaCroix',1,0,2,true),
('niebla_venenosa','Niebla Venenosa',1,5,2,true),
('nina','Nina',0,0,2,true),
('pantano_de_los_condenados','Pantano de los Condenados',0,4,1,true),
('placa_de_congelacion','Placa de Congelación',0,5,2,true),
('pozo_de_estacas','Pozo de Estacas',1,5,2,true),
('prision_de_escarcha','Prisión de Escarcha',0,4,2,true),
('querubin','Toby el Querubín',0,0,0,true),
('raices_del_viejo_mundo','Raíces del Viejo Mundo',0,4,2,true),
('raices_traicioneras','Raíces Traicioneras',0,5,1,true),
('roca_pendular','Roca Pendular',2,5,3,true),
('runa_de_combustion','Runa de Combustión',1,5,2,true),
('sello_del_destierro','Sello del Destierro',2,5,3,true),
('sepulcro_de_hielo','Sepulcro de Hielo',2,5,3,true),
('sepultura_de_arena','Sepultura de Arena',1,4,2,true),
('tefi','Tefi',0,0,2,true),
('terremoto_colosal','Terremoto Colosal',3,4,4,true),
('tierra_maldita','Tierra Maldita',2,5,2,true),
('tormenta_de_arena','Tormenta de Arena',1,4,3,true),
('tridente','Tridente',1,3,1,true),
('velo_de_escarcha','Velo de Escarcha',0,4,2,true),
('vespera_noctis','Vespera Noctis',1,0,2,true),
('veyra_voss','Veyra Voss',1,0,2,true),
('vidar','Vidar',1,0,2,true),
('vidar_lycan','Vidar Lycan',2,0,4,true),
('vientos_del_desierto','Vientos del Desierto',1,4,2,true),
('vortice_de_arena','Vórtice de Arena',1,5,2,true),
('vyke','Vyke',0,0,2,true),
('yukiro','Yukiro',1,0,2,true),
('zhaerys','Zhaerys',1,0,2,true)
on conflict (id) do update set nombre=excluded.nombre, rareza=excluded.rareza, tipo=excluded.tipo, coste=excluded.coste, shiny_posible=excluded.shiny_posible;
insert into public.mp_kit_inicial (carta_id, cantidad) values
('caden',3),
('hua',3),
('idril',3),
('inubriel',3),
('lago_le_garde',3),
('mayne_asceor',3),
('nina',3),
('querubin',3),
('tefi',3),
('vyke',3),
('espada_dentada',2),
('garrote_con_clavos',2),
('hoz_de_guerra',2),
('mangual',2),
('maza_de_puas',2)
on conflict (carta_id) do update set cantidad = excluded.cantidad;

-- =============================================================================
-- Limpieza automática cada minuto (pg_cron)
-- =============================================================================
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'mp_limpiar';
select cron.schedule('mp_limpiar', '* * * * *', 'select public.mp_limpiar()');
