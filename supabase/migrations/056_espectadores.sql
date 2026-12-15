-- 056 · Observar combate (14/12/2026)
-- Espectadores en partidas Online, Ranked y de torneo (las partidas contra la IA no se pueden mirar).
--   · Cualquier jugador puede mirar; cada jugador de la partida puede cerrarla a espectadores.
--   · En Ranked y torneos el espectador ve con 1 turno de retraso (foto del tablero al empezar el turno,
--     la guarda la Edge Function "combate"); las partidas Online normales se ven en vivo.
--   · El espectador nunca ve manos, magias boca abajo, trampas escondidas ni el mazo.
--   · Chat de partida para jugadores y espectadores (se lee por RPC, con límite de velocidad y silencios).

alter table public.partidas add column if not exists sin_espectadores_a boolean not null default false;
alter table public.partidas add column if not exists sin_espectadores_b boolean not null default false;
alter table public.partidas_estado add column if not exists espectador jsonb;

create table if not exists public.partida_espectadores (
	partida uuid not null references public.partidas(id) on delete cascade,
	usuario uuid not null,
	nombre text not null,
	latido timestamptz not null default now(),
	primary key (partida, usuario)
);
alter table public.partida_espectadores enable row level security;

create table if not exists public.partida_chat (
	id bigserial primary key,
	partida uuid not null references public.partidas(id) on delete cascade,
	usuario uuid not null,
	nombre text not null,
	rol text not null check (rol in ('jugador', 'espectador', 'admin')),
	texto text not null,
	creado timestamptz not null default now()
);
create index if not exists partida_chat_partida on public.partida_chat (partida, id);
alter table public.partida_chat enable row level security;

-- Silencios de chat (los pone la administradora). Valen para el chat del lobby y el de las partidas.
create table if not exists public.silenciados (
	usuario uuid primary key,
	hasta timestamptz not null,
	motivo text,
	por uuid,
	creado timestamptz not null default now()
);
alter table public.silenciados enable row level security;

create or replace function public.mp_silenciado(p_usuario uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
	select exists (select 1 from public.silenciados where usuario = p_usuario and hasta > now());
$$;

-- ¿Es una partida que se ve con retraso? (Ranked o de torneo)
create or replace function public.mp_partida_con_retraso(p_partida uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
	select coalesce((select ranked from public.partidas where id = p_partida), false)
		or exists (select 1 from public.torneo_partidas where partida = p_partida);
$$;

-- Permiso para mirar (lo llama la Edge Function con la clave de servicio) y latido del espectador.
create or replace function public.mp_espectar_permiso(p_partida uuid, p_usuario uuid) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare p public.partidas; v_admin boolean;
begin
	select * into p from public.partidas where id = p_partida;
	if not found then return jsonb_build_object('ok', false, 'error', 'La partida no existe.'); end if;
	if p_usuario in (p.jugador_a, p.jugador_b) then return jsonb_build_object('ok', false, 'error', 'Sos jugador de esta partida.'); end if;
	v_admin := exists (select 1 from public.administradores where usuario = p_usuario);
	if p.estado = 'en_curso' and (p.sin_espectadores_a or p.sin_espectadores_b) and not v_admin then
		return jsonb_build_object('ok', false, 'error', 'Los jugadores cerraron esta partida a espectadores.');
	end if;
	if p.estado <> 'en_curso' and coalesce(p.finalizada, now()) < now() - interval '10 minutes' then
		return jsonb_build_object('ok', false, 'error', 'La partida ya terminó.');
	end if;
	insert into public.partida_espectadores (partida, usuario, nombre) values (p_partida, p_usuario, public.mp_nombre(p_usuario))
		on conflict (partida, usuario) do update set latido = now();
	return jsonb_build_object('ok', true, 'retraso', public.mp_partida_con_retraso(p_partida), 'admin', v_admin);
end $$;
revoke all on function public.mp_espectar_permiso(uuid, uuid) from public, anon, authenticated;
grant execute on function public.mp_espectar_permiso(uuid, uuid) to service_role;

-- Partidas que se pueden mirar ahora.
create or replace function public.partidas_en_vivo() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare v_uid uuid := auth.uid(); v_admin boolean;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	v_admin := exists (select 1 from public.administradores where usuario = v_uid);
	return coalesce((select jsonb_agg(x order by x ->> 'iniciada' desc) from (
		select jsonb_build_object('id', p.id, 'nombre_a', p.nombre_a, 'nombre_b', p.nombre_b, 'ranked', p.ranked,
			'torneo', exists (select 1 from public.torneo_partidas tp where tp.partida = p.id),
			'retraso', p.ranked or exists (select 1 from public.torneo_partidas tp where tp.partida = p.id),
			'cerrada', p.sin_espectadores_a or p.sin_espectadores_b,
			'espectadores', (select count(*) from public.partida_espectadores e where e.partida = p.id and e.latido > now() - interval '40 seconds'),
			'iniciada', p.iniciada) x
		from public.partidas p
		where p.estado = 'en_curso' and v_uid not in (p.jugador_a, p.jugador_b)
			and coalesce(p.ultimo_movimiento, p.iniciada) > now() - interval '15 minutes'
			and (v_admin or not (p.sin_espectadores_a or p.sin_espectadores_b))
		order by p.iniciada desc limit 30) s), '[]'::jsonb);
end $$;
grant execute on function public.partidas_en_vivo() to authenticated;

-- Un jugador abre o cierra su partida a espectadores.
create or replace function public.partida_espectadores_cerrar(p_partida uuid, p_cerrar boolean) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := public.mp_requerir_sesion(); p public.partidas;
begin
	select * into p from public.partidas where id = p_partida for update;
	if not found or v_uid not in (p.jugador_a, p.jugador_b) then raise exception 'No participás de esta partida.'; end if;
	if v_uid = p.jugador_a then update public.partidas set sin_espectadores_a = p_cerrar where id = p_partida;
	else update public.partidas set sin_espectadores_b = p_cerrar where id = p_partida; end if;
	if p_cerrar then
		delete from public.partida_espectadores e where e.partida = p_partida
			and not exists (select 1 from public.administradores a where a.usuario = e.usuario);
	end if;
	return jsonb_build_object('cerrada_por_mi', p_cerrar);
end $$;
grant execute on function public.partida_espectadores_cerrar(uuid, boolean) to authenticated;

-- Rol de alguien en el chat de una partida ('' = no puede).
create or replace function public.mp_chat_rol(p_partida uuid, p_usuario uuid) returns text
language sql stable security definer set search_path to 'public' as $$
	select case
		when exists (select 1 from public.partidas where id = p_partida and p_usuario in (jugador_a, jugador_b)) then 'jugador'
		when exists (select 1 from public.administradores where usuario = p_usuario) then 'admin'
		when exists (select 1 from public.partida_espectadores where partida = p_partida and usuario = p_usuario
			and latido > now() - interval '5 minutes') then 'espectador'
		else '' end;
$$;

create or replace function public.partida_chat_enviar(p_partida uuid, p_texto text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := public.mp_requerir_sesion(); v_rol text; v_texto text; p public.partidas; v_id bigint;
begin
	select * into p from public.partidas where id = p_partida;
	if not found then raise exception 'La partida no existe.'; end if;
	if p.estado <> 'en_curso' and coalesce(p.finalizada, now()) < now() - interval '10 minutes' then raise exception 'La partida ya terminó.'; end if;
	v_rol := public.mp_chat_rol(p_partida, v_uid);
	if v_rol = '' then raise exception 'Solo los jugadores y los espectadores de esta partida pueden escribir.'; end if;
	if public.mp_silenciado(v_uid) then
		raise exception 'Estás silenciado hasta el %.', to_char((select hasta from public.silenciados where usuario = v_uid) at time zone 'America/Argentina/Buenos_Aires', 'DD/MM HH24:MI');
	end if;
	perform pg_advisory_xact_lock(hashtextextended('pchat:' || v_uid::text, 0));
	v_texto := coalesce(p_texto, '');
	v_texto := regexp_replace(v_texto, '[[:cntrl:]​-‏‪-‮⁦-⁩]', ' ', 'g');
	v_texto := replace(replace(replace(replace(v_texto, '<', '‹'), '>', '›'), '[', '('), ']', ')');
	v_texto := btrim(regexp_replace(v_texto, '\s+', ' ', 'g'));
	if v_texto = '' then raise exception 'El mensaje está vacío.'; end if;
	if char_length(v_texto) > 140 then raise exception 'El mensaje es demasiado largo (máximo 140 caracteres).'; end if;
	if exists (select 1 from public.partida_chat where usuario = v_uid and creado > now() - interval '1 second') then
		raise exception 'Estás escribiendo muy rápido.';
	end if;
	if (select count(*) from public.partida_chat where usuario = v_uid and creado > now() - interval '10 seconds') >= 5 then
		raise exception 'Estás escribiendo muy rápido. Esperá unos segundos.';
	end if;
	insert into public.partida_chat (partida, usuario, nombre, rol, texto) values (p_partida, v_uid, public.mp_nombre(v_uid), v_rol, v_texto)
		returning id into v_id;
	return jsonb_build_object('id', v_id);
end $$;
grant execute on function public.partida_chat_enviar(uuid, text) to authenticated;

-- Lectura liviana: mensajes nuevos + cuántos miran + si está cerrada (una sola consulta cada pocos segundos).
create or replace function public.partida_chat_leer(p_partida uuid, p_desde bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := public.mp_requerir_sesion(); p public.partidas;
begin
	select * into p from public.partidas where id = p_partida;
	if not found then raise exception 'La partida no existe.'; end if;
	if public.mp_chat_rol(p_partida, v_uid) = '' then raise exception 'No estás en esta partida.'; end if;
	return jsonb_build_object(
		'mensajes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nombre', nombre, 'rol', rol, 'texto', texto,
			'yo', usuario = v_uid) order by id) from (select * from public.partida_chat where partida = p_partida and id > coalesce(p_desde, 0)
			order by id desc limit 40) m), '[]'::jsonb),
		'espectadores', (select count(*) from public.partida_espectadores where partida = p_partida and latido > now() - interval '40 seconds'),
		'cerrada', p.sin_espectadores_a or p.sin_espectadores_b,
		'cerrada_por_mi', case when v_uid = p.jugador_a then p.sin_espectadores_a when v_uid = p.jugador_b then p.sin_espectadores_b else false end,
		'retraso', public.mp_partida_con_retraso(p_partida));
end $$;
grant execute on function public.partida_chat_leer(uuid, bigint) to authenticated;

-- El chat del lobby también respeta los silencios.
do $$
declare d text; a text;
begin
	d := pg_get_functiondef('public.chat_enviar(text)'::regprocedure);
	a := E'\tperform pg_advisory_xact_lock(hashtextextended(''mp_chat:'' || v_uid::text, 0));';
	if position(a in d) = 0 then raise exception 'chat_enviar cambió'; end if;
	if position('mp_silenciado' in d) = 0 then
		d := replace(d, a, a || E'\n\tif public.mp_silenciado(v_uid) then raise exception ''Estás silenciado en el chat por la administración.''; end if;');
		execute d;
	end if;
end $$;

-- Limpieza: espectadores y chats de partidas viejas.
create or replace function public.mp_limpiar_espectadores() returns void
language sql security definer set search_path to 'public' as $$
	delete from public.partida_espectadores where latido < now() - interval '1 hour';
	delete from public.partida_chat where creado < now() - interval '7 days';
$$;
do $$ begin
	if exists (select 1 from pg_extension where extname = 'pg_cron') then
		perform cron.unschedule(jobid) from cron.job where jobname = 'limpiar_espectadores';
		perform cron.schedule('limpiar_espectadores', '17 * * * *', 'select public.mp_limpiar_espectadores()');
	end if;
end $$;
