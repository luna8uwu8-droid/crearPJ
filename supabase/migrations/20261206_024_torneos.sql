-- =============================================================================
-- Maledicta TCG · TORNEOS DE ELIMINACIÓN (ANOTADOR 06/12/2026)
--
-- El jugador elige un formato: 5 de oro · 4 jugadores, 10 de oro · 8 jugadores
-- o 20 de oro · 16 jugadores. La inscripción se paga en oro y TODO el oro junta-
-- do es el premio del campeón. Cada torneo es de una categoría: la medalla del
-- modo VS la Maledict-IA (Bronce → Maestro); se juega solo contra jugadores de
-- la misma medalla.
-- Rondas sincronizadas: cuando se llena, el servidor arma todas las partidas de
-- la ronda a la vez (PvP normal, motor del servidor). Cuando terminan TODAS, arma
-- la ronda siguiente con los ganadores. Si una partida termina sin ganador
-- (anulada), avanza uno de los dos al azar.
-- Todo lo decide el servidor: el cliente solo muestra el cuadro.
-- =============================================================================

create table if not exists public.torneos (
	id uuid primary key default gen_random_uuid(),
	formato smallint not null check (formato in (4, 8, 16)),
	cuota int not null check (cuota > 0),
	medalla smallint not null check (medalla between 0 and 5),
	estado text not null default 'inscripcion' check (estado in ('inscripcion', 'jugando', 'terminado', 'cancelado')),
	ronda smallint not null default 0,
	pozo bigint not null default 0,
	campeon uuid references auth.users (id),
	creado timestamptz not null default now(),
	iniciado timestamptz,
	terminado timestamptz
);
create index if not exists torneos_abiertos on public.torneos (formato, medalla) where estado = 'inscripcion';

create table if not exists public.torneo_jugadores (
	torneo uuid not null references public.torneos (id) on delete cascade,
	usuario uuid not null references auth.users (id) on delete cascade,
	nombre text not null,
	mazo smallint not null,
	eliminado_ronda smallint,
	inscripto timestamptz not null default now(),
	primary key (torneo, usuario)
);
create index if not exists torneo_jugadores_usuario on public.torneo_jugadores (usuario);

create table if not exists public.torneo_partidas (
	torneo uuid not null references public.torneos (id) on delete cascade,
	ronda smallint not null,
	slot smallint not null,
	jugador_a uuid not null,
	jugador_b uuid not null,
	partida uuid references public.partidas (id),
	ganador uuid,
	primary key (torneo, ronda, slot)
);
create unique index if not exists torneo_partidas_partida on public.torneo_partidas (partida) where partida is not null;

alter table public.torneos enable row level security;
alter table public.torneo_jugadores enable row level security;
alter table public.torneo_partidas enable row level security;
-- Los cuadros son públicos para cualquier jugador con sesión (nombres y resultados).
drop policy if exists torneos_leer on public.torneos;
create policy torneos_leer on public.torneos for select to authenticated using (true);
drop policy if exists torneo_jugadores_leer on public.torneo_jugadores;
create policy torneo_jugadores_leer on public.torneo_jugadores for select to authenticated using (true);
drop policy if exists torneo_partidas_leer on public.torneo_partidas;
create policy torneo_partidas_leer on public.torneo_partidas for select to authenticated using (true);
revoke all on public.torneos, public.torneo_jugadores, public.torneo_partidas from anon, authenticated;
grant select on public.torneos, public.torneo_jugadores, public.torneo_partidas to authenticated;
grant all on public.torneos, public.torneo_jugadores, public.torneo_partidas to service_role;

-- Cuota de cada formato (configurable).
insert into public.mp_config (clave, valor, descripcion) values
	('torneo_cuota_4', '5', 'Oro de inscripción del torneo de 4 jugadores'),
	('torneo_cuota_8', '10', 'Oro de inscripción del torneo de 8 jugadores'),
	('torneo_cuota_16', '20', 'Oro de inscripción del torneo de 16 jugadores')
on conflict (clave) do nothing;

-- Arma las partidas de la ronda actual (todas a la vez).
create or replace function public.torneo_armar_ronda(p_torneo uuid) returns void
language plpgsql security definer set search_path = public as $$
declare t public.torneos; v_vivos uuid[]; i int; a uuid; b uuid; v_ref uuid; v_mazo_a smallint; v_mazo_b smallint;
begin
	select * into t from public.torneos where id = p_torneo for update;
	if t.ronda = 1 then
		select array_agg(usuario order by random()) into v_vivos from public.torneo_jugadores where torneo = p_torneo;
	else
		select array_agg(ganador order by slot) into v_vivos from public.torneo_partidas where torneo = p_torneo and ronda = t.ronda - 1;
	end if;
	for i in 0 .. coalesce(array_length(v_vivos, 1), 0) / 2 - 1 loop
		a := v_vivos[i * 2 + 1];
		b := v_vivos[i * 2 + 2];
		select mazo into v_mazo_a from public.torneo_jugadores where torneo = p_torneo and usuario = a;
		select mazo into v_mazo_b from public.torneo_jugadores where torneo = p_torneo and usuario = b;
		v_ref := null;
		-- La ocupación de la partida que acaba de terminar ya no cuenta.
		delete from public.mp_ocupacion where usuario in (a, b) and tipo = 'combate'
			and ref in (select id from public.partidas where estado <> 'en_curso');
		-- Si alguno está ocupado en otra cosa (un intercambio), la partida espera y la
		-- arranca torneo_reintentar apenas se libere. Si los dos están libres, arranca ya.
		if not exists (select 1 from public.mp_ocupacion where usuario in (a, b)) then
			insert into public.partidas (jugador_a, jugador_b, nombre_a, nombre_b, turno_de)
				values (a, b, public.mp_nombre(a), public.mp_nombre(b), a) returning id into v_ref;
			insert into public.partidas_estado (partida, mazo_a, mazo_b)
				values (v_ref, public.mp_mazo_contenido(a, v_mazo_a), public.mp_mazo_contenido(b, v_mazo_b));
			insert into public.mp_ocupacion (usuario, tipo, ref) values (a, 'combate', v_ref), (b, 'combate', v_ref);
			perform public.mp_refrescar_estado(a);
			perform public.mp_refrescar_estado(b);
		end if;
		insert into public.torneo_partidas (torneo, ronda, slot, jugador_a, jugador_b, partida)
			values (p_torneo, t.ronda, i, a, b, v_ref)
			on conflict (torneo, ronda, slot) do update set partida = coalesce(torneo_partidas.partida, excluded.partida);
	end loop;
	perform public.mp_auditar('torneo_ronda', null, p_torneo, jsonb_build_object('ronda', t.ronda, 'jugadores', to_jsonb(v_vivos)));
end $$;
revoke all on function public.torneo_armar_ronda(uuid) from public, anon, authenticated;

-- Arranca las partidas que quedaron esperando porque un jugador estaba ocupado.
create or replace function public.torneo_reintentar(p_torneo uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p record; v_ref uuid; v_mazo_a smallint; v_mazo_b smallint;
begin
	for p in select * from public.torneo_partidas tp where tp.torneo = p_torneo and tp.partida is null and tp.ganador is null
			and tp.ronda = (select ronda from public.torneos where id = p_torneo) for update loop
		delete from public.mp_ocupacion where usuario in (p.jugador_a, p.jugador_b) and tipo = 'combate'
			and ref in (select id from public.partidas where estado <> 'en_curso');
		if exists (select 1 from public.mp_ocupacion where usuario in (p.jugador_a, p.jugador_b)) then continue; end if;
		select mazo into v_mazo_a from public.torneo_jugadores where torneo = p_torneo and usuario = p.jugador_a;
		select mazo into v_mazo_b from public.torneo_jugadores where torneo = p_torneo and usuario = p.jugador_b;
		insert into public.partidas (jugador_a, jugador_b, nombre_a, nombre_b, turno_de)
			values (p.jugador_a, p.jugador_b, public.mp_nombre(p.jugador_a), public.mp_nombre(p.jugador_b), p.jugador_a) returning id into v_ref;
		insert into public.partidas_estado (partida, mazo_a, mazo_b)
			values (v_ref, public.mp_mazo_contenido(p.jugador_a, v_mazo_a), public.mp_mazo_contenido(p.jugador_b, v_mazo_b));
		insert into public.mp_ocupacion (usuario, tipo, ref) values (p.jugador_a, 'combate', v_ref), (p.jugador_b, 'combate', v_ref);
		update public.torneo_partidas set partida = v_ref where torneo = p.torneo and ronda = p.ronda and slot = p.slot;
		perform public.mp_refrescar_estado(p.jugador_a);
		perform public.mp_refrescar_estado(p.jugador_b);
	end loop;
end $$;
revoke all on function public.torneo_reintentar(uuid) from public, anon, authenticated;

-- Cuando termina una partida del torneo: ganador, eliminado y (si terminó la ronda) la siguiente.
create or replace function public.torneo_al_terminar_partida() returns trigger
language plpgsql security definer set search_path = public as $$
declare tp public.torneo_partidas; t public.torneos; v_ganador uuid; v_perdedor uuid; v_pendientes int;
begin
	if old.estado <> 'en_curso' or new.estado = 'en_curso' then return new; end if;
	select * into tp from public.torneo_partidas where partida = new.id for update;
	if not found or tp.ganador is not null then return new; end if;
	v_ganador := new.ganador;
	if v_ganador is null then
		v_ganador := case when random() < 0.5 then tp.jugador_a else tp.jugador_b end;
	end if;
	v_perdedor := case when v_ganador = tp.jugador_a then tp.jugador_b else tp.jugador_a end;
	update public.torneo_partidas set ganador = v_ganador where torneo = tp.torneo and ronda = tp.ronda and slot = tp.slot;
	update public.torneo_jugadores set eliminado_ronda = tp.ronda where torneo = tp.torneo and usuario = v_perdedor;
	select count(*) into v_pendientes from public.torneo_partidas where torneo = tp.torneo and ronda = tp.ronda and ganador is null;
	if v_pendientes > 0 then return new; end if;
	select * into t from public.torneos where id = tp.torneo for update;
	if (select count(*) from public.torneo_partidas where torneo = tp.torneo and ronda = tp.ronda) = 1 then
		-- Final: el campeón se lleva todo el pozo.
		update public.torneos set estado = 'terminado', campeon = v_ganador, terminado = now() where id = t.id;
		perform public.oro_mover(v_ganador, t.pozo, 'torneo_premio', 'Campeón del torneo de ' || t.formato || ' jugadores', 'torneo:' || t.id);
		perform public.mp_auditar('torneo_campeon', v_ganador, t.id, jsonb_build_object('pozo', t.pozo));
	else
		update public.torneos set ronda = ronda + 1 where id = t.id;
		perform public.torneo_armar_ronda(t.id);
	end if;
	return new;
end $$;
drop trigger if exists torneo_al_terminar on public.partidas;
create trigger torneo_al_terminar after update of estado on public.partidas
	for each row execute function public.torneo_al_terminar_partida();

-- Inscribirse: paga la cuota, entra al torneo abierto de su medalla (o abre uno).
create or replace function public.torneo_inscribir(p_formato int, p_mazo smallint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.mp_requerir_sesion(); v_cuota int; v_medalla int; t public.torneos; v_n int;
begin
	if p_formato not in (4, 8, 16) then raise exception 'Formato de torneo inválido.'; end if;
	v_cuota := coalesce(public.mp_cfg('torneo_cuota_' || p_formato), case p_formato when 4 then 5 when 8 then 10 else 20 end);
	perform pg_advisory_xact_lock(hashtextextended('torneo:' || p_formato, 0));
	if exists (select 1 from public.torneo_jugadores j join public.torneos x on x.id = j.torneo
			where j.usuario = v_uid and (x.estado = 'inscripcion' or (x.estado = 'jugando' and j.eliminado_ronda is null))) then
		raise exception 'Ya estás en un torneo.';
	end if;
	if jsonb_array_length(coalesce(public.mp_mazo_contenido(v_uid, p_mazo), '[]'::jsonb)) = 0 then
		raise exception 'Ese mazo está vacío.';
	end if;
	v_medalla := (public.pve_rango(v_uid)).medalla;
	select * into t from public.torneos where estado = 'inscripcion' and formato = p_formato and medalla = v_medalla
		order by creado limit 1 for update;
	if not found then
		insert into public.torneos (formato, cuota, medalla) values (p_formato, v_cuota, v_medalla) returning * into t;
	end if;
	perform public.oro_mover(v_uid, -t.cuota, 'torneo_inscripcion', 'Inscripción a torneo de ' || t.formato || ' jugadores', 'torneo:' || t.id);
	insert into public.torneo_jugadores (torneo, usuario, nombre, mazo) values (t.id, v_uid, public.mp_nombre(v_uid), p_mazo);
	update public.torneos set pozo = pozo + t.cuota where id = t.id returning * into t;
	select count(*) into v_n from public.torneo_jugadores where torneo = t.id;
	perform public.mp_auditar('torneo_inscripcion', v_uid, t.id, jsonb_build_object('formato', t.formato, 'cuota', t.cuota));
	if v_n >= t.formato then
		update public.torneos set estado = 'jugando', ronda = 1, iniciado = now() where id = t.id;
		perform public.torneo_armar_ronda(t.id);
	end if;
	return public.torneo_estado();
end $$;
revoke all on function public.torneo_inscribir(int, smallint) from public, anon;
grant execute on function public.torneo_inscribir(int, smallint) to authenticated;

-- Salir antes de que empiece: se devuelve la cuota.
create or replace function public.torneo_salir() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); t public.torneos;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select t2.* into t from public.torneos t2 join public.torneo_jugadores j on j.torneo = t2.id
		where j.usuario = v_uid and t2.estado = 'inscripcion' for update of t2;
	if not found then raise exception 'No estás inscripto en un torneo que no haya empezado.'; end if;
	delete from public.torneo_jugadores where torneo = t.id and usuario = v_uid;
	update public.torneos set pozo = pozo - t.cuota where id = t.id;
	perform public.oro_mover(v_uid, t.cuota, 'torneo_devolucion', 'Saliste del torneo antes de empezar', 'torneo:' || t.id);
	if not exists (select 1 from public.torneo_jugadores where torneo = t.id) then
		update public.torneos set estado = 'cancelado', terminado = now() where id = t.id;
	end if;
	return public.torneo_estado();
end $$;
revoke all on function public.torneo_salir() from public, anon;
grant execute on function public.torneo_salir() to authenticated;

-- Estado para la pantalla: formatos, mi torneo actual (cuadro completo) y el último terminado.
create or replace function public.torneo_estado() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_medalla int; t public.torneos; v_formatos jsonb := '[]'; f int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	v_medalla := (public.pve_rango(v_uid)).medalla;
	foreach f in array array[4, 8, 16] loop
		v_formatos := v_formatos || jsonb_build_array(jsonb_build_object('formato', f,
			'cuota', coalesce(public.mp_cfg('torneo_cuota_' || f), case f when 4 then 5 when 8 then 10 else 20 end),
			'esperando', coalesce((select count(*) from public.torneo_jugadores j join public.torneos x on x.id = j.torneo
				where x.estado = 'inscripcion' and x.formato = f and x.medalla = v_medalla), 0)));
	end loop;
	select x.* into t from public.torneos x join public.torneo_jugadores j on j.torneo = x.id
		where j.usuario = v_uid and x.estado in ('inscripcion', 'jugando') order by x.creado desc limit 1;
	if not found then
		select x.* into t from public.torneos x join public.torneo_jugadores j on j.torneo = x.id
			where j.usuario = v_uid and x.estado = 'terminado' and x.terminado > now() - interval '1 day'
			order by x.terminado desc limit 1;
	end if;
	if found and t.estado = 'jugando' then
		perform public.torneo_reintentar(t.id);
	end if;
	return jsonb_build_object('medalla', v_medalla, 'medalla_nombre', public.pve_medalla_nombre(v_medalla),
		'oro', coalesce((select oro from public.oro_jugadores where usuario = v_uid), 0),
		'formatos', v_formatos,
		'torneo', case when t.id is null then null else jsonb_build_object(
			'id', t.id, 'formato', t.formato, 'cuota', t.cuota, 'estado', t.estado, 'ronda', t.ronda, 'pozo', t.pozo,
			'campeon', t.campeon, 'campeon_nombre', (select nombre from public.torneo_jugadores where torneo = t.id and usuario = t.campeon),
			'jugadores', (select coalesce(jsonb_agg(jsonb_build_object('usuario', usuario, 'nombre', nombre, 'eliminado', eliminado_ronda) order by inscripto), '[]')
				from public.torneo_jugadores where torneo = t.id),
			'partidas', (select coalesce(jsonb_agg(jsonb_build_object('ronda', ronda, 'slot', slot,
					'a', jugador_a, 'b', jugador_b,
					'a_nombre', (select nombre from public.torneo_jugadores where torneo = t.id and usuario = jugador_a),
					'b_nombre', (select nombre from public.torneo_jugadores where torneo = t.id and usuario = jugador_b),
					'partida', partida, 'ganador', ganador) order by ronda, slot), '[]')
				from public.torneo_partidas where torneo = t.id)) end,
		'yo', v_uid);
end $$;
revoke all on function public.torneo_estado() from public, anon;
grant execute on function public.torneo_estado() to authenticated;
