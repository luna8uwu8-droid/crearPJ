-- 040 · Evento cooperativo "La Resurrección del Liche" — Kaiser el Liche (Raid Boss)
-- Etapas 1 y 2: configuración centralizada, calendario automático (jueves a sábado),
-- incursiones, sala de espera, cooldown individual de 12 h, registro e historial,
-- y el punto de integración para recompensas (sin premios todavía).
--
-- Autoridad: TODO lo decide el servidor. Las tablas no se leen ni se escriben desde el
-- cliente (RLS sin políticas); solo funciones con security definer y la Edge Function "raid".
--
-- Módulos (nombres del pedido):
--   RaidEventManager    → raid_evento_estado, raid_mantenimiento (cierre automático)
--   RaidLobbyManager    → raid_crear, raid_unirse, raid_mazo, raid_listo, raid_salir, raid_latido, raid_iniciar
--   RaidCooldownManager → raid_cooldown_de, raid_exigir_disponible (12 h desde el fin de una batalla válida)
--   RaidHistoryManager  → raid_incursiones/raid_participantes/raid_acciones, raid_historial
--   RaidBattleManager   → raid_leer / raid_guardar (usadas por la Edge Function "raid")
--   Recompensas (futuro)→ tabla raid_eventos ("kaiser_derrotado" / "incursion_fallida"), una sola vez por incursión

-- ---------------------------------------------------------------- Configuración centralizada
create table if not exists public.raid_config (
	clave text primary key,
	valor jsonb not null,
	descripcion text,
	actualizado timestamptz not null default now()
);
alter table public.raid_config enable row level security;
revoke all on public.raid_config from anon, authenticated;

insert into public.raid_config (clave, valor, descripcion) values
('calendario', '{"zona": "America/Buenos_Aires", "dias": [4, 5, 6], "gracia_cierre_min": 90}'::jsonb,
	'Días ISO (1=lunes … 7=domingo) en que el evento está abierto, en la zona horaria indicada. gracia_cierre_min: minutos que se deja terminar una batalla empezada cuando el evento cierra.'),
('reglas', '{"min_jugadores": 2, "max_jugadores": 6, "cooldown_horas": 12, "turno_equipo_seg": 120, "max_rondas": 15,
	"reconexion_seg": 180, "lobby_latido_seg": 40, "lobby_max_min": 30, "abandono_total_min": 10,
	"fases_pct": [75, 50, 20], "filas": 7, "columnas": 7, "filas_aliadas": 3}'::jsonb,
	'Reglas generales de la incursión. fases_pct: % de vida de Kaiser en que empieza la fase 2, 3 y la final.'),
('dificultad', '{
	"2": {"nombre": "Difícil",      "vida": 8000,  "dano": 1.00, "habilidad_cada": 2, "area": 1, "invocar_cada": 3, "invocar_cantidad": 2, "resistencia": 0,  "fases": 4, "intensidad": 1.00, "dano_directo": 60},
	"3": {"nombre": "Muy difícil",  "vida": 10500, "dano": 1.20, "habilidad_cada": 2, "area": 2, "invocar_cada": 3, "invocar_cantidad": 2, "resistencia": 5,  "fases": 4, "intensidad": 1.20, "dano_directo": 70},
	"4": {"nombre": "Extrema",      "vida": 11500, "dano": 1.30, "habilidad_cada": 2, "area": 2, "invocar_cada": 2, "invocar_cantidad": 2, "resistencia": 10, "fases": 4, "intensidad": 1.30, "dano_directo": 80},
	"5": {"nombre": "Pesadilla",    "vida": 12500, "dano": 1.45, "habilidad_cada": 2, "area": 2, "invocar_cada": 2, "invocar_cantidad": 2, "resistencia": 10, "fases": 4, "intensidad": 1.45, "dano_directo": 90},
	"6": {"nombre": "Apocalíptica", "vida": 13000, "dano": 1.60, "habilidad_cada": 2, "area": 2, "invocar_cada": 2, "invocar_cantidad": 2, "resistencia": 10, "fases": 4, "intensidad": 1.60, "dano_directo": 100}
}'::jsonb,
	'Estadísticas de Kaiser según los jugadores confirmados al iniciar. Se copian a la incursión y quedan congeladas. vida: vida máxima; dano: multiplicador del daño de sus ataques; habilidad_cada: turnos de Kaiser entre habilidades especiales; area: cantidad de efectos de área; invocar_cada/invocar_cantidad: esbirros; resistencia: % que reduce el daño de magias; fases: cantidad de fases; intensidad: multiplicador de habilidades especiales; dano_directo: daño base a la vida de un jugador.')
on conflict (clave) do nothing;

create or replace function public.raid_cfg(p_clave text) returns jsonb
language sql stable security definer set search_path = public as $$
	select valor from public.raid_config where clave = p_clave
$$;
revoke all on function public.raid_cfg(text) from public, anon, authenticated;

create or replace function public.raid_regla(p_clave text) returns int
language sql stable security definer set search_path = public as $$
	select (public.raid_cfg('reglas') ->> p_clave)::int
$$;
revoke all on function public.raid_regla(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- RaidEventManager: calendario
-- Hora del SERVIDOR en la zona del evento (Argentina). El cliente solo muestra los contadores.
create or replace function public.raid_evento_estado() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c jsonb := public.raid_cfg('calendario'); v_zona text; v_dias int[]; v_local timestamp; v_hoy date;
	v_dow int; v_abierto boolean; v_abre timestamptz; v_cierra timestamptz; i int;
begin
	v_zona := coalesce(c ->> 'zona', 'America/Buenos_Aires');
	select array_agg(x::int) into v_dias from jsonb_array_elements_text(coalesce(c -> 'dias', '[4,5,6]'::jsonb)) x;
	v_local := now() at time zone v_zona;
	v_hoy := v_local::date;
	v_dow := extract(isodow from v_local)::int;
	v_abierto := v_dow = any (v_dias);
	if v_abierto then
		-- cierra a la medianoche del primer día siguiente que no es de evento
		for i in 1..7 loop
			if not (extract(isodow from v_hoy + i)::int = any (v_dias)) then
				v_cierra := ((v_hoy + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
		-- y vuelve a abrir el primer día de evento después del cierre
		for i in 1..14 loop
			if extract(isodow from (v_cierra at time zone v_zona)::date + i)::int = any (v_dias) then
				v_abre := (((v_cierra at time zone v_zona)::date + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
	else
		for i in 1..7 loop
			if extract(isodow from v_hoy + i)::int = any (v_dias) then
				v_abre := ((v_hoy + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
	end if;
	return jsonb_build_object('abierto', v_abierto, 'ahora', now(), 'cierra', v_cierra, 'abre', v_abre, 'zona', v_zona,
		'nombre', 'La Resurrección del Liche', 'jefe', 'Kaiser el Liche', 'titulo', 'El Emperador de los Muertos');
end $$;
grant execute on function public.raid_evento_estado() to anon, authenticated;

-- ---------------------------------------------------------------- Tablas
create table if not exists public.raid_incursiones (
	id uuid primary key default gen_random_uuid(),
	codigo text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 5)),
	anfitrion uuid references public.perfiles (id) on delete set null,
	estado text not null default 'lobby' check (estado in ('lobby', 'en_curso', 'victoria', 'derrota', 'cancelada')),
	motivo text,                                   -- por qué terminó (kaiser_derrotado, grupo_caido, rondas, abandono, evento_cerrado…)
	creada timestamptz not null default now(),
	iniciada timestamptz,
	finalizada timestamptz,
	jugadores smallint,
	dificultad jsonb,                              -- copia congelada al iniciar
	vida_inicial int,
	vida_final int,
	fase_max smallint not null default 1,
	ronda smallint not null default 0,
	version int not null default 0,
	actualizado timestamptz not null default now()
);
create index if not exists raid_incursiones_estado_idx on public.raid_incursiones (estado);

create table if not exists public.raid_estado (
	incursion uuid primary key references public.raid_incursiones (id) on delete cascade,
	semilla int not null default (floor(random() * 2147483646) + 1)::int,
	mazos jsonb,                                   -- { puesto: [cartas] } copiados al iniciar
	estado_juego jsonb
);

create table if not exists public.raid_participantes (
	incursion uuid not null references public.raid_incursiones (id) on delete cascade,
	usuario uuid not null references public.perfiles (id) on delete cascade,
	puesto smallint not null check (puesto between 0 and 5),
	nombre text not null,
	avatar text,
	mazo smallint not null,
	listo boolean not null default false,
	activo boolean not null default true,          -- en la sala o en la batalla (no salió, no terminó)
	jugo boolean not null default false,           -- estuvo en la batalla (consume el intento al terminar)
	latido timestamptz not null default now(),
	unido timestamptz not null default now(),
	salio timestamptz,
	dano int not null default 0,
	cayo boolean not null default false,
	primary key (incursion, usuario)
);
-- Un jugador no puede estar en dos incursiones a la vez (ni con dos sesiones).
create unique index if not exists raid_participantes_un_activo on public.raid_participantes (usuario) where activo;
create unique index if not exists raid_participantes_puesto on public.raid_participantes (incursion, puesto) where activo;

create table if not exists public.raid_acciones (
	id bigserial primary key,
	incursion uuid not null references public.raid_incursiones (id) on delete cascade,
	usuario uuid,
	version int not null,
	accion jsonb,
	creada timestamptz not null default now()
);
create index if not exists raid_acciones_inc_idx on public.raid_acciones (incursion, version);

create table if not exists public.raid_cooldowns (
	usuario uuid primary key references public.perfiles (id) on delete cascade,
	ultima timestamptz not null,
	incursion uuid
);

-- Punto de integración de recompensas: un evento por incursión terminada (se procesará en el futuro).
create table if not exists public.raid_eventos (
	id bigserial primary key,
	tipo text not null check (tipo in ('kaiser_derrotado', 'incursion_fallida')),
	incursion uuid not null references public.raid_incursiones (id) on delete cascade,
	datos jsonb not null,
	creado timestamptz not null default now(),
	procesado timestamptz,
	unique (incursion)
);

create table if not exists public.raid_vistos (
	usuario uuid primary key references public.perfiles (id) on delete cascade,
	intro timestamptz not null default now()
);

alter table public.raid_incursiones enable row level security;
alter table public.raid_estado enable row level security;
alter table public.raid_participantes enable row level security;
alter table public.raid_acciones enable row level security;
alter table public.raid_cooldowns enable row level security;
alter table public.raid_eventos enable row level security;
alter table public.raid_vistos enable row level security;
revoke all on public.raid_incursiones, public.raid_estado, public.raid_participantes, public.raid_acciones,
	public.raid_cooldowns, public.raid_eventos, public.raid_vistos from anon, authenticated;

-- La batalla ocupa al jugador (no puede aceptar combates ni intercambios a la vez).
alter table public.mp_ocupacion drop constraint if exists mp_ocupacion_tipo_check;
alter table public.mp_ocupacion add constraint mp_ocupacion_tipo_check check (tipo in ('combate', 'intercambio', 'raid'));
create or replace function public.mp_estado_de(p_usuario uuid)
returns text language sql stable security definer set search_path = public as $$
	select case
		when not public.mp_en_linea(p_usuario) then 'desconectado'
		when exists (select 1 from public.mp_ocupacion where usuario = p_usuario and tipo in ('combate', 'raid')) then 'en_combate'
		when exists (select 1 from public.mp_ocupacion where usuario = p_usuario and tipo = 'intercambio') then 'intercambiando'
		when exists (select 1 from public.mp_sesiones where usuario = p_usuario and ausente) then 'ausente'
		else 'disponible' end
$$;

-- ---------------------------------------------------------------- RaidCooldownManager
create or replace function public.raid_cooldown_de(p_usuario uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object(
		'disponible', coalesce(c.ultima + make_interval(hours => public.raid_regla('cooldown_horas')) <= now(), true),
		'disponible_en', c.ultima + make_interval(hours => public.raid_regla('cooldown_horas')),
		'restante_seg', greatest(0, ceil(extract(epoch from (c.ultima + make_interval(hours => public.raid_regla('cooldown_horas')) - now()))))::int,
		'ultima', c.ultima, 'horas', public.raid_regla('cooldown_horas'))
	from (select 1) x left join public.raid_cooldowns c on c.usuario = p_usuario
$$;
revoke all on function public.raid_cooldown_de(uuid) from public, anon, authenticated;

create or replace function public.raid_exigir_disponible(p_usuario uuid, p_quien text default '') returns void
language plpgsql stable security definer set search_path = public as $$
declare c jsonb := public.raid_cooldown_de(p_usuario); s int;
begin
	if not (c ->> 'disponible')::boolean then
		s := (c ->> 'restante_seg')::int;
		raise exception '%KAISER TODAVÍA RECUERDA TU ÚLTIMO DESAFÍO: próximo desafío en %h %m %s.',
			case when p_quien = '' then '' else p_quien || ': ' end,
			lpad((s / 3600)::text, 2, '0'), lpad(((s % 3600) / 60)::text, 2, '0'), lpad((s % 60)::text, 2, '0');
	end if;
end $$;
revoke all on function public.raid_exigir_disponible(uuid, text) from public, anon, authenticated;

-- ---------------------------------------------------------------- Ayudas
create or replace function public.raid_uid() returns uuid
language plpgsql stable security definer set search_path = public as $$
begin
	if auth.uid() is null then raise exception 'Tenés que iniciar sesión.'; end if;
	return auth.uid();
end $$;
revoke all on function public.raid_uid() from public, anon;
grant execute on function public.raid_uid() to authenticated;

create or replace function public.raid_exigir_evento() returns void
language plpgsql stable security definer set search_path = public as $$
begin
	if not (public.raid_evento_estado() ->> 'abierto')::boolean then
		raise exception 'La Resurrección del Liche está cerrada: el evento abre los jueves y cierra el sábado a la medianoche.';
	end if;
end $$;
revoke all on function public.raid_exigir_evento() from public, anon, authenticated;

create or replace function public.raid_exigir_mazo(p_usuario uuid, p_mazo smallint) returns void
language plpgsql stable security definer set search_path = public as $$
begin
	if p_mazo is null or p_mazo < 0 or p_mazo > 4 then raise exception 'Elegí un mazo.'; end if;
	perform public.mazo_exigir(p_usuario, p_mazo);
	perform public.mp_mazo_contenido(p_usuario, p_mazo);     -- valida que no esté vacío ni pasado de cartas
end $$;
revoke all on function public.raid_exigir_mazo(uuid, smallint) from public, anon, authenticated;

create or replace function public.raid_mi_activa(p_usuario uuid) returns uuid
language sql stable security definer set search_path = public as $$
	select incursion from public.raid_participantes where usuario = p_usuario and activo limit 1
$$;
revoke all on function public.raid_mi_activa(uuid) from public, anon, authenticated;

create or replace function public.raid_tocar(p_incursion uuid) returns void
language sql security definer set search_path = public as $$
	update public.raid_incursiones set version = version + 1, actualizado = now() where id = p_incursion
$$;
revoke all on function public.raid_tocar(uuid) from public, anon, authenticated;

-- Vista de una incursión para sus jugadores (sala o resumen).
create or replace function public.raid_incursion_vista(p_incursion uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object(
		'id', i.id, 'codigo', i.codigo, 'estado', i.estado, 'motivo', i.motivo, 'anfitrion', i.anfitrion,
		'creada', i.creada, 'iniciada', i.iniciada, 'finalizada', i.finalizada, 'version', i.version,
		'jugadores', i.jugadores, 'dificultad', i.dificultad, 'vida_inicial', i.vida_inicial, 'vida_final', i.vida_final,
		'fase_max', i.fase_max, 'ronda', i.ronda,
		'participantes', coalesce((select jsonb_agg(jsonb_build_object(
			'usuario', p.usuario, 'puesto', p.puesto, 'nombre', p.nombre, 'avatar', p.avatar, 'mazo', p.mazo,
			'listo', p.listo, 'activo', p.activo, 'jugo', p.jugo, 'dano', p.dano, 'cayo', p.cayo,
			'conectado', p.latido > now() - make_interval(secs => public.raid_regla('lobby_latido_seg')),
			'anfitrion', p.usuario = i.anfitrion) order by p.puesto)
			from public.raid_participantes p where p.incursion = i.id and (p.activo or p.jugo)), '[]'::jsonb))
	from public.raid_incursiones i where i.id = p_incursion
$$;
revoke all on function public.raid_incursion_vista(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- RaidLobbyManager
create or replace function public.raid_unirse_interno(p_incursion uuid, p_uid uuid, p_mazo smallint) returns void
language plpgsql security definer set search_path = public as $$
declare i public.raid_incursiones; v_puesto int; v_n int;
begin
	perform pg_advisory_xact_lock(hashtextextended('raid_jugador:' || p_uid::text, 0));
	select * into i from public.raid_incursiones where id = p_incursion for update;
	if not found then raise exception 'Esa incursión no existe.'; end if;
	if i.estado <> 'lobby' then raise exception 'Esa incursión ya empezó o terminó.'; end if;
	if public.raid_mi_activa(p_uid) is not null then raise exception 'Ya estás en una incursión.'; end if;
	if exists (select 1 from public.mp_ocupacion where usuario = p_uid) then raise exception 'Terminá tu combate o intercambio antes de entrar a la incursión.'; end if;
	perform public.raid_exigir_disponible(p_uid);
	perform public.raid_exigir_mazo(p_uid, p_mazo);
	select count(*) into v_n from public.raid_participantes where incursion = p_incursion and activo;
	if v_n >= public.raid_regla('max_jugadores') then raise exception 'La incursión está completa (% de %).', v_n, public.raid_regla('max_jugadores'); end if;
	select min(s) into v_puesto from generate_series(0, 5) s
		where not exists (select 1 from public.raid_participantes p where p.incursion = p_incursion and p.activo and p.puesto = s);
	-- quien ya había estado y salió vuelve a entrar con su fila
	delete from public.raid_participantes where incursion = p_incursion and usuario = p_uid and not activo;
	insert into public.raid_participantes (incursion, usuario, puesto, nombre, avatar, mazo)
	select p_incursion, p_uid, v_puesto, public.mp_nombre(p_uid),
		coalesce(nullif(pf.avatar_perfil, ''), pf.avatar_url), p_mazo
	from public.perfiles pf where pf.id = p_uid;
	perform public.raid_tocar(p_incursion);
end $$;
revoke all on function public.raid_unirse_interno(uuid, uuid, smallint) from public, anon, authenticated;

create or replace function public.raid_crear(p_mazo smallint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid;
begin
	perform public.raid_exigir_evento();
	perform pg_advisory_xact_lock(hashtextextended('raid_jugador:' || v_uid::text, 0));
	if public.raid_mi_activa(v_uid) is not null then raise exception 'Ya estás en una incursión.'; end if;
	perform public.raid_exigir_disponible(v_uid);
	perform public.raid_exigir_mazo(v_uid, p_mazo);
	insert into public.raid_incursiones (anfitrion) values (v_uid) returning id into v_id;
	insert into public.raid_estado (incursion) values (v_id);
	perform public.raid_unirse_interno(v_id, v_uid, p_mazo);
	return public.raid_panel();
end $$;
grant execute on function public.raid_crear(smallint) to authenticated;

create or replace function public.raid_unirse(p_incursion uuid default null, p_codigo text default null, p_mazo smallint default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := p_incursion;
begin
	perform public.raid_exigir_evento();
	if v_id is null then
		select id into v_id from public.raid_incursiones where codigo = upper(trim(coalesce(p_codigo, ''))) and estado = 'lobby';
		if v_id is null then raise exception 'No hay ninguna sala abierta con ese código.'; end if;
	end if;
	perform public.raid_unirse_interno(v_id, v_uid, p_mazo);
	return public.raid_panel();
end $$;
grant execute on function public.raid_unirse(uuid, text, smallint) to authenticated;

create or replace function public.raid_mazo(p_mazo smallint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := public.raid_mi_activa(v_uid);
begin
	if v_id is null or (select estado from public.raid_incursiones where id = v_id) <> 'lobby' then
		raise exception 'Solo podés cambiar de mazo en la sala de espera.';
	end if;
	perform public.raid_exigir_mazo(v_uid, p_mazo);
	update public.raid_participantes set mazo = p_mazo, listo = false, latido = now() where incursion = v_id and usuario = v_uid;
	perform public.raid_tocar(v_id);
	return public.raid_panel();
end $$;
grant execute on function public.raid_mazo(smallint) to authenticated;

create or replace function public.raid_listo(p_listo boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := public.raid_mi_activa(v_uid); v_mazo smallint;
begin
	if v_id is null or (select estado from public.raid_incursiones where id = v_id) <> 'lobby' then
		raise exception 'No estás en una sala de espera.';
	end if;
	if coalesce(p_listo, false) then
		select mazo into v_mazo from public.raid_participantes where incursion = v_id and usuario = v_uid;
		perform public.raid_exigir_mazo(v_uid, v_mazo);
		perform public.raid_exigir_disponible(v_uid);
	end if;
	update public.raid_participantes set listo = coalesce(p_listo, false), latido = now() where incursion = v_id and usuario = v_uid;
	perform public.raid_tocar(v_id);
	return public.raid_panel();
end $$;
grant execute on function public.raid_listo(boolean) to authenticated;

-- Sale de la sala o abandona la batalla (en batalla cuenta como caído: el resto sigue).
create or replace function public.raid_salir_interno(p_incursion uuid, p_uid uuid, p_motivo text) returns void
language plpgsql security definer set search_path = public as $$
declare i public.raid_incursiones; v_nuevo uuid;
begin
	select * into i from public.raid_incursiones where id = p_incursion for update;
	if not found then return; end if;
	if i.estado = 'lobby' then
		update public.raid_participantes set activo = false, listo = false, salio = now() where incursion = p_incursion and usuario = p_uid;
		if i.anfitrion = p_uid then
			select usuario into v_nuevo from public.raid_participantes where incursion = p_incursion and activo order by puesto limit 1;
			if v_nuevo is null then
				update public.raid_incursiones set estado = 'cancelada', motivo = 'sala_vacia', finalizada = now() where id = p_incursion;
			else
				update public.raid_incursiones set anfitrion = v_nuevo where id = p_incursion;
			end if;
		end if;
	elsif i.estado = 'en_curso' then
		-- La Edge Function lo trata como caído en su próxima lectura; el intento ya se consume.
		update public.raid_participantes set salio = now(), cayo = true where incursion = p_incursion and usuario = p_uid and salio is null;
		delete from public.mp_ocupacion where usuario = p_uid and tipo = 'raid';
		insert into public.raid_acciones (incursion, usuario, version, accion)
			values (p_incursion, p_uid, i.version, jsonb_build_object('type', 'abandonar', 'motivo', p_motivo));
	end if;
	perform public.raid_tocar(p_incursion);
end $$;
revoke all on function public.raid_salir_interno(uuid, uuid, text) from public, anon, authenticated;

create or replace function public.raid_salir() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := public.raid_mi_activa(v_uid);
begin
	if v_id is not null then perform public.raid_salir_interno(v_id, v_uid, 'salio'); end if;
	return public.raid_panel();
end $$;
grant execute on function public.raid_salir() to authenticated;

-- Latido: mantiene la conexión en la sala/batalla. Devuelve la versión para sondear barato.
create or replace function public.raid_latido() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := public.raid_mi_activa(v_uid); v_ver int; v_est text;
begin
	if v_id is null then return jsonb_build_object('incursion', null); end if;
	update public.raid_participantes set latido = now() where incursion = v_id and usuario = v_uid;
	select version, estado into v_ver, v_est from public.raid_incursiones where id = v_id;
	return jsonb_build_object('incursion', v_id, 'version', v_ver, 'estado', v_est, 'ahora', now());
end $$;
grant execute on function public.raid_latido() to authenticated;

-- El anfitrión inicia: 2 a 6 jugadores, todos listos y conectados. La dificultad queda congelada.
create or replace function public.raid_iniciar() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := public.raid_mi_activa(v_uid); i public.raid_incursiones;
	v_n int; v_listos int; v_dif jsonb; r record; v_mazos jsonb := '{}'::jsonb; v_latido int := public.raid_regla('lobby_latido_seg');
begin
	if v_id is null then raise exception 'No estás en una incursión.'; end if;
	select * into i from public.raid_incursiones where id = v_id for update;
	if i.estado <> 'lobby' then raise exception 'La incursión ya empezó.'; end if;
	if i.anfitrion <> v_uid then raise exception 'Solo el anfitrión puede iniciar la batalla.'; end if;
	perform public.raid_exigir_evento();
	-- quien perdió la conexión sale de la sala antes de contar
	update public.raid_participantes set activo = false, listo = false, salio = now()
		where incursion = v_id and activo and usuario <> v_uid and latido < now() - make_interval(secs => v_latido);
	select count(*), count(*) filter (where listo or usuario = v_uid) into v_n, v_listos
		from public.raid_participantes where incursion = v_id and activo;
	if v_n < public.raid_regla('min_jugadores') then
		raise exception 'Hacen falta al menos % jugadores para enfrentar a Kaiser.', public.raid_regla('min_jugadores');
	end if;
	if v_n > public.raid_regla('max_jugadores') then raise exception 'Máximo % jugadores.', public.raid_regla('max_jugadores'); end if;
	if v_listos < v_n then raise exception 'Todavía hay jugadores que no confirmaron que están listos.'; end if;
	for r in select * from public.raid_participantes where incursion = v_id and activo order by puesto loop
		perform pg_advisory_xact_lock(hashtextextended('mp_jugador:' || r.usuario::text, 0));
		perform public.raid_exigir_disponible(r.usuario, r.nombre);
		if exists (select 1 from public.mp_ocupacion where usuario = r.usuario) then
			raise exception '% está en otro combate o intercambio.', r.nombre;
		end if;
		perform public.mazo_exigir(r.usuario, r.mazo, r.nombre || ': ');
		v_mazos := v_mazos || jsonb_build_object(r.puesto::text, (select jsonb_agg(x ->> 'carta') from jsonb_array_elements(public.mp_mazo_contenido(r.usuario, r.mazo)) x));
	end loop;
	v_dif := public.raid_cfg('dificultad') -> v_n::text;
	if v_dif is null then raise exception 'Falta la configuración de dificultad para % jugadores.', v_n; end if;
	v_dif := v_dif || jsonb_build_object('jugadores', v_n, 'reglas', public.raid_cfg('reglas'));
	update public.raid_estado set mazos = v_mazos, estado_juego = null where incursion = v_id;
	update public.raid_participantes set jugo = true, listo = true, latido = now() where incursion = v_id and activo;
	insert into public.mp_ocupacion (usuario, tipo, ref)
		select usuario, 'raid', v_id from public.raid_participantes where incursion = v_id and activo
		on conflict (usuario) do nothing;
	update public.raid_incursiones set estado = 'en_curso', iniciada = now(), jugadores = v_n, dificultad = v_dif,
		vida_inicial = (v_dif ->> 'vida')::int, vida_final = (v_dif ->> 'vida')::int, version = version + 1, actualizado = now()
		where id = v_id;
	return public.raid_panel();
end $$;
grant execute on function public.raid_iniciar() to authenticated;

create or replace function public.raid_intro_vista() returns void
language plpgsql security definer set search_path = public as $$
begin
	insert into public.raid_vistos (usuario) values (public.raid_uid()) on conflict (usuario) do nothing;
end $$;
grant execute on function public.raid_intro_vista() to authenticated;

-- ---------------------------------------------------------------- RaidHistoryManager
create or replace function public.raid_historial_de(p_usuario uuid, p_limite int default 10) returns jsonb
language sql stable security definer set search_path = public as $$
	select coalesce(jsonb_agg(x order by (x ->> 'finalizada') desc), '[]'::jsonb) from (
		select jsonb_build_object('id', i.id, 'estado', i.estado, 'motivo', i.motivo, 'finalizada', i.finalizada,
			'jugadores', i.jugadores, 'dificultad', i.dificultad ->> 'nombre', 'fase_max', i.fase_max, 'ronda', i.ronda,
			'vida_inicial', i.vida_inicial, 'vida_final', i.vida_final, 'mi_dano', p.dano,
			'grupo', (select jsonb_agg(jsonb_build_object('nombre', q.nombre, 'dano', q.dano) order by q.dano desc)
				from public.raid_participantes q where q.incursion = i.id and q.jugo)) x
		from public.raid_participantes p join public.raid_incursiones i on i.id = p.incursion
		where p.usuario = p_usuario and p.jugo and i.estado in ('victoria', 'derrota', 'cancelada')
		order by i.finalizada desc limit p_limite) t
$$;
revoke all on function public.raid_historial_de(uuid, int) from public, anon, authenticated;

-- Panel del evento: todo lo que la pantalla necesita en una sola llamada.
create or replace function public.raid_panel() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.raid_uid(); v_id uuid := public.raid_mi_activa(v_uid);
begin
	return jsonb_build_object(
		'evento', public.raid_evento_estado(),
		'cooldown', public.raid_cooldown_de(v_uid),
		'yo', v_uid,
		'intro_vista', exists (select 1 from public.raid_vistos where usuario = v_uid),
		'mi_incursion', case when v_id is null then null else public.raid_incursion_vista(v_id) end,
		'salas', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'codigo', i.codigo, 'anfitrion',
			(select nombre from public.raid_participantes p where p.incursion = i.id and p.usuario = i.anfitrion),
			'jugadores', (select count(*) from public.raid_participantes p where p.incursion = i.id and p.activo),
			'creada', i.creada) order by i.creada)
			from public.raid_incursiones i where i.estado = 'lobby'
			and (select count(*) from public.raid_participantes p where p.incursion = i.id and p.activo) < public.raid_regla('max_jugadores')), '[]'::jsonb),
		'en_batalla', (select count(*) from public.raid_incursiones where estado = 'en_curso'),
		'historial', public.raid_historial_de(v_uid, 10),
		'reglas', public.raid_cfg('reglas'),
		'dificultades', (select jsonb_object_agg(k, jsonb_build_object('nombre', v ->> 'nombre', 'vida', (v ->> 'vida')::int))
			from jsonb_each(public.raid_cfg('dificultad')) e(k, v)));
end $$;
grant execute on function public.raid_panel() to authenticated;

-- ---------------------------------------------------------------- RaidBattleManager (para la Edge Function)
create or replace function public.raid_leer(p_incursion uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object('incursion', to_jsonb(i), 'estado', to_jsonb(e),
		'participantes', (select jsonb_agg(to_jsonb(p) || jsonb_build_object('conectado',
			p.latido > now() - make_interval(secs => public.raid_regla('reconexion_seg')) and p.salio is null) order by p.puesto)
			from public.raid_participantes p where p.incursion = i.id and p.jugo),
		'evento', public.raid_evento_estado())
	from public.raid_incursiones i join public.raid_estado e on e.incursion = i.id where i.id = p_incursion
$$;
revoke all on function public.raid_leer(uuid) from public, anon, authenticated;

-- Cierra la incursión UNA sola vez: cooldown, historial, ocupación y evento de recompensas.
create or replace function public.raid_finalizar(p_incursion uuid, p_estado text, p_motivo text, p_cooldown boolean) returns void
language plpgsql security definer set search_path = public as $$
declare i public.raid_incursiones;
begin
	select * into i from public.raid_incursiones where id = p_incursion for update;
	if not found or i.estado not in ('lobby', 'en_curso') then return; end if;     -- ya cerrada: no se registra dos veces
	update public.raid_incursiones set estado = p_estado, motivo = p_motivo, finalizada = now(), version = version + 1, actualizado = now()
		where id = p_incursion;
	if p_cooldown then
		insert into public.raid_cooldowns (usuario, ultima, incursion)
			select usuario, now(), p_incursion from public.raid_participantes where incursion = p_incursion and jugo
			on conflict (usuario) do update set ultima = excluded.ultima, incursion = excluded.incursion;
	end if;
	update public.raid_participantes set activo = false where incursion = p_incursion;
	delete from public.mp_ocupacion where tipo = 'raid' and ref = p_incursion;
	if p_estado in ('victoria', 'derrota') then
		insert into public.raid_eventos (tipo, incursion, datos)
		select case when p_estado = 'victoria' then 'kaiser_derrotado' else 'incursion_fallida' end, p_incursion,
			jsonb_build_object('motivo', p_motivo, 'jugadores', i.jugadores, 'dificultad', i.dificultad ->> 'nombre',
				'ronda', (select ronda from public.raid_incursiones where id = p_incursion),
				'fase_max', (select fase_max from public.raid_incursiones where id = p_incursion),
				'participantes', (select jsonb_agg(jsonb_build_object('usuario', usuario, 'dano', dano, 'cayo', cayo, 'abandono', salio is not null) order by dano desc)
					from public.raid_participantes where incursion = p_incursion and jugo))
		on conflict (incursion) do nothing;
	end if;
end $$;
revoke all on function public.raid_finalizar(uuid, text, text, boolean) from public, anon, authenticated;

-- Guarda el estado con control de versión (si otra jugada se guardó antes devuelve -1 y se reintenta).
create or replace function public.raid_guardar(p_incursion uuid, p_version int, p_estado jsonb, p_usuario uuid, p_accion jsonb,
	p_progreso jsonb, p_fin jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare i public.raid_incursiones; v_nueva int; x jsonb;
begin
	select * into i from public.raid_incursiones where id = p_incursion for update;
	if not found then raise exception 'La incursión no existe.'; end if;
	if i.version <> p_version or i.estado <> 'en_curso' then return -1; end if;
	v_nueva := p_version + 1;
	update public.raid_estado set estado_juego = p_estado where incursion = p_incursion;
	update public.raid_incursiones set version = v_nueva, actualizado = now(),
		vida_final = coalesce((p_progreso ->> 'vida')::int, vida_final),
		fase_max = greatest(fase_max, coalesce((p_progreso ->> 'fase')::int, 1)),
		ronda = coalesce((p_progreso ->> 'ronda')::int, ronda)
		where id = p_incursion;
	for x in select * from jsonb_array_elements(coalesce(p_progreso -> 'jugadores', '[]'::jsonb)) loop
		update public.raid_participantes set dano = coalesce((x ->> 'dano')::int, dano), cayo = cayo or coalesce((x ->> 'cayo')::boolean, false)
			where incursion = p_incursion and usuario = (x ->> 'usuario')::uuid;
	end loop;
	if p_accion is not null then
		insert into public.raid_acciones (incursion, usuario, version, accion) values (p_incursion, p_usuario, v_nueva, p_accion);
	end if;
	if p_fin is not null then
		perform public.raid_finalizar(p_incursion, p_fin ->> 'estado', p_fin ->> 'motivo', true);
		select version into v_nueva from public.raid_incursiones where id = p_incursion;
	end if;
	return v_nueva;
end $$;
revoke all on function public.raid_guardar(uuid, int, jsonb, uuid, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------- Mantenimiento (cada minuto)
create or replace function public.raid_mantenimiento() returns int
language plpgsql security definer set search_path = public as $$
declare ev jsonb := public.raid_evento_estado(); r record; n int := 0; v_nuevo uuid;
	v_lat int := public.raid_regla('lobby_latido_seg'); v_gracia int := coalesce((public.raid_cfg('calendario') ->> 'gracia_cierre_min')::int, 90);
begin
	-- Salas: quien perdió la conexión sale; sala vacía, vieja o con el evento cerrado se cancela (sin cooldown).
	for r in select p.incursion, p.usuario from public.raid_participantes p join public.raid_incursiones i on i.id = p.incursion
		where i.estado = 'lobby' and p.activo and p.latido < now() - make_interval(secs => v_lat * 2) loop
		perform public.raid_salir_interno(r.incursion, r.usuario, 'desconexion'); n := n + 1;
	end loop;
	for r in select x.id from public.raid_incursiones x where x.estado = 'lobby'
		and (not (ev ->> 'abierto')::boolean or creada < now() - make_interval(mins => public.raid_regla('lobby_max_min'))
			or not exists (select 1 from public.raid_participantes p where p.incursion = x.id and p.activo)) loop
		perform public.raid_finalizar(r.id, 'cancelada', case when not (ev ->> 'abierto')::boolean then 'evento_cerrado' else 'sala_vencida' end, false);
		n := n + 1;
	end loop;
	-- Batallas: si todos se fueron (sin latido) por mucho tiempo, termina en derrota (consume el intento).
	for r in select i.id from public.raid_incursiones i where i.estado = 'en_curso'
		and i.actualizado < now() - make_interval(mins => public.raid_regla('abandono_total_min'))
		and not exists (select 1 from public.raid_participantes p where p.incursion = i.id and p.jugo and p.salio is null
			and p.latido > now() - make_interval(mins => public.raid_regla('abandono_total_min'))) loop
		perform public.raid_finalizar(r.id, 'derrota', 'abandono', true); n := n + 1;
	end loop;
	-- Cierre del evento: las batallas empezadas tienen una gracia; pasada, se cierran sin penalizar.
	if not (ev ->> 'abierto')::boolean then
		for r in select id from public.raid_incursiones where estado = 'en_curso' and iniciada < now() - make_interval(mins => v_gracia) loop
			perform public.raid_finalizar(r.id, 'cancelada', 'evento_cerrado', false); n := n + 1;
		end loop;
	end if;
	return n;
end $$;
revoke all on function public.raid_mantenimiento() from public, anon, authenticated;

select cron.unschedule('raid_mantenimiento') where exists (select 1 from cron.job where jobname = 'raid_mantenimiento');
select cron.schedule('raid_mantenimiento', '* * * * *', 'select public.raid_mantenimiento()');
