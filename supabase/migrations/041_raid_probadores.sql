-- 041 · Modo probador de La Resurrección del Liche
-- Los probadores (la cuenta administradora y quien ella agregue) ven el evento ABIERTO fuera del calendario,
-- no tienen la espera de 12 h y pueden iniciar solos (con la dificultad de 2 jugadores).
-- Para el resto nada cambia: todo se sigue validando en el servidor.
-- Quitar el modo prueba: delete from public.raid_probadores; (la cuenta administradora sigue siendo probadora
-- mientras public.raid_config.reglas.probador_admin sea true; ponelo en false para apagarlo del todo).

create table if not exists public.raid_probadores (
	usuario uuid primary key references auth.users(id) on delete cascade,
	por uuid, creado timestamptz not null default now()
);
alter table public.raid_probadores enable row level security;
revoke all on public.raid_probadores from anon, authenticated;

update public.raid_config set valor = valor || '{"probador_admin": true}'::jsonb where clave = 'reglas' and not (valor ? 'probador_admin');

create or replace function public.raid_es_probador(p_usuario uuid) returns boolean
language sql stable security definer set search_path = public as $$
	select p_usuario is not null and (exists (select 1 from public.raid_probadores where usuario = p_usuario)
		or (coalesce((public.raid_cfg('reglas') ->> 'probador_admin')::boolean, false)
			and exists (select 1 from public.administradores where usuario = p_usuario)))
$$;
revoke all on function public.raid_es_probador(uuid) from public, anon, authenticated;

-- El calendario real queda como raid_calendario(); raid_evento_estado() le suma la apertura de prueba.
do $r$ begin
	if not exists (select 1 from pg_proc where proname = 'raid_calendario' and pronamespace = 'public'::regnamespace) then
		alter function public.raid_evento_estado() rename to raid_calendario;
	end if;
end $r$;
revoke all on function public.raid_calendario() from public, anon, authenticated;

create or replace function public.raid_evento_estado() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e jsonb := public.raid_calendario();
begin
	if not (e ->> 'abierto')::boolean and public.raid_es_probador(auth.uid()) then
		e := e || jsonb_build_object('abierto', true, 'prueba', true, 'cierra', e -> 'abre');
	end if;
	return e;
end $$;
grant execute on function public.raid_evento_estado() to anon, authenticated;

do $r$ begin
	if not exists (select 1 from pg_proc where proname = 'raid_cooldown_real' and pronamespace = 'public'::regnamespace) then
		alter function public.raid_cooldown_de(uuid) rename to raid_cooldown_real;
	end if;
end $r$;
revoke all on function public.raid_cooldown_real(uuid) from public, anon, authenticated;

create or replace function public.raid_cooldown_de(p_usuario uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select case when public.raid_es_probador(p_usuario)
		then c || jsonb_build_object('disponible', true, 'restante_seg', 0, 'prueba', true) else c end
	from (select public.raid_cooldown_real(p_usuario) c) x
$$;
revoke all on function public.raid_cooldown_de(uuid) from public, anon, authenticated;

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
	if v_n < public.raid_regla('min_jugadores') and not (v_n >= 1 and not exists (select 1 from public.raid_participantes
			where incursion = v_id and activo and not public.raid_es_probador(usuario))) then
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
	v_dif := public.raid_cfg('dificultad') -> greatest(v_n, public.raid_regla('min_jugadores'))::text;   -- un probador solo usa la de 2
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
		and ((not (ev ->> 'abierto')::boolean and not public.raid_es_probador(x.anfitrion)) or creada < now() - make_interval(mins => public.raid_regla('lobby_max_min'))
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
		for r in select id from public.raid_incursiones where estado = 'en_curso' and iniciada < now() - make_interval(mins => v_gracia)
			and not public.raid_es_probador(anfitrion) loop
			perform public.raid_finalizar(r.id, 'cancelada', 'evento_cerrado', false); n := n + 1;
		end loop;
	end if;
	return n;
end $$;

create or replace function public.admin_raid_probador(p_usuario uuid, p_activo boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
	if not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	if p_activo then
		insert into public.raid_probadores (usuario, por) values (p_usuario, auth.uid()) on conflict do nothing;
	else
		delete from public.raid_probadores where usuario = p_usuario;
	end if;
	perform public.mp_auditar('raid_probador', p_usuario, null, jsonb_build_object('activo', p_activo, 'admin', auth.uid()));
	return p_activo;
end $$;
revoke all on function public.admin_raid_probador(uuid, boolean) from public, anon;
grant execute on function public.admin_raid_probador(uuid, boolean) to authenticated;
