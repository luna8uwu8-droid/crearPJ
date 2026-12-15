-- 057 · Herramientas de administración y torneos con anfitriona (14/12/2026)
-- Todo lo de este archivo solo funciona para cuentas de public.administradores (hoy: soy_luna_88).
-- Para cualquier otra cuenta las funciones responden "Comando desconocido." (no revelan que existen).
-- Todo queda registrado en mp_auditoria. El juego solo muestra la consola si el servidor confirma es_admin().

-- =============================================================================
-- Base
-- =============================================================================
create or replace function public.adm_exigir() returns uuid
language plpgsql stable security definer set search_path to 'public' as $$
declare v uuid := auth.uid();
begin
	if v is null or not exists (select 1 from public.administradores where usuario = v) then
		raise exception 'Comando desconocido.';
	end if;
	return v;
end $$;

-- Busca un jugador por nombre ('yo' = la administradora). Exacto primero, después por parecido.
create or replace function public.adm_usuario(p_nombre text) returns uuid
language plpgsql stable security definer set search_path to 'public' as $$
declare v uuid; n int; x text := btrim(coalesce(p_nombre, ''));
begin
	if lower(x) in ('yo', 'me', '') then return auth.uid(); end if;
	select id into v from public.perfiles where lower(nombre) = lower(x) or lower(coalesce(nombre_perfil, '')) = lower(x) limit 1;
	if v is not null then return v; end if;
	select count(*) into n from public.perfiles where nombre ilike '%' || x || '%';
	if n = 1 then select id into v from public.perfiles where nombre ilike '%' || x || '%'; return v; end if;
	if n = 0 then raise exception 'No encontré a ningún jugador "%".', x; end if;
	raise exception 'Hay % jugadores que coinciden con "%": escribí el nombre completo.', n, x;
end $$;

create table if not exists public.anuncios (
	id bigserial primary key,
	texto text not null,
	autor uuid,
	torneo uuid references public.torneos(id) on delete cascade,
	creado timestamptz not null default now()
);
alter table public.anuncios enable row level security;
drop policy if exists anuncios_leer on public.anuncios;
create policy anuncios_leer on public.anuncios for select to authenticated using (
	torneo is null or exists (select 1 from public.torneo_jugadores j where j.torneo = anuncios.torneo and j.usuario = auth.uid()));
do $$ begin
	if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'anuncios') then
		alter publication supabase_realtime add table public.anuncios;
	end if;
end $$;

create or replace function public.es_admin_juego() returns boolean
language sql stable security definer set search_path to 'public' as $$
	select exists (select 1 from public.administradores where usuario = auth.uid());
$$;
grant execute on function public.es_admin_juego() to authenticated;

-- Anuncios de las últimas 24 h que puede ver el jugador (por si no estaba conectado).
create or replace function public.anuncios_recientes() returns jsonb
language sql stable security definer set search_path to 'public' as $$
	select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'texto', a.texto, 'torneo', a.torneo, 'creado', a.creado) order by a.id), '[]')
	from public.anuncios a where a.creado > now() - interval '24 hours'
		and (a.torneo is null or exists (select 1 from public.torneo_jugadores j where j.torneo = a.torneo and j.usuario = auth.uid()));
$$;
grant execute on function public.anuncios_recientes() to authenticated;

-- =============================================================================
-- Economía
-- =============================================================================
-- /damelunas N : solo a la propia cuenta de la administradora.
create or replace function public.admin_damelunas(p_cantidad bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); v_saldo bigint;
begin
	if p_cantidad is null or p_cantidad < 1 or p_cantidad > 10000000 then raise exception 'Cantidad inválida (de 1 a 10.000.000).'; end if;
	v_saldo := public.aplicar_movimiento(v, p_cantidad, 'ajuste_admin', 'consola', 'Comando /damelunas', v);
	perform public.mp_auditar('admin_damelunas', v, null, jsonb_build_object('cantidad', p_cantidad, 'saldo', v_saldo));
	return jsonb_build_object('ok', true, 'texto', format('+%s Lunas. Tu saldo: %s Lunas.', p_cantidad, v_saldo));
end $$;

create or replace function public.admin_dar_oro(p_nombre text, p_cantidad bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); u uuid := public.adm_usuario(p_nombre);
begin
	if p_cantidad is null or p_cantidad = 0 or abs(p_cantidad) > 10000000 then raise exception 'Cantidad inválida.'; end if;
	perform public.oro_mover(u, p_cantidad, 'admin', case when u = v then 'Comando /dameoro' else 'Regalo de la administración' end, 'admin:' || v);
	perform public.mp_auditar('admin_oro', u, null, jsonb_build_object('cantidad', p_cantidad, 'por', v));
	return jsonb_build_object('ok', true, 'texto', format('%s de oro para %s. Ahora tiene %s.', p_cantidad, public.mp_nombre(u),
		(select oro from public.oro_jugadores where usuario = u)));
end $$;

create or replace function public.admin_dar_sobres(p_nombre text, p_sobre text, p_cantidad int) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); u uuid := public.adm_usuario(p_nombre); s text;
begin
	select id into s from public.catalogo_sobres where id = p_sobre or lower(nombre) ilike '%' || lower(coalesce(p_sobre, '')) || '%'
		order by (id = p_sobre) desc limit 1;
	if s is null then raise exception 'No existe el sobre "%". Opciones: booster_inauguracion, sobre_nuevo_ejercito, sobre_pase_t1.', p_sobre; end if;
	if p_cantidad is null or p_cantidad < 1 or p_cantidad > 500 then raise exception 'Cantidad inválida (de 1 a 500).'; end if;
	insert into public.sobres_online (usuario, sobre, cantidad) values (u, s, p_cantidad)
		on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + p_cantidad;
	perform public.mp_auditar('admin_sobres', u, null, jsonb_build_object('sobre', s, 'cantidad', p_cantidad, 'por', v));
	return jsonb_build_object('ok', true, 'texto', format('%s × %s para %s.', p_cantidad, (select nombre from public.catalogo_sobres where id = s), public.mp_nombre(u)));
end $$;

-- Las Shiny siguen siendo únicas: si la Shiny de esa carta ya tiene dueño, se entrega normal y se avisa.
create or replace function public.admin_dar_carta(p_nombre text, p_carta text, p_shiny boolean) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); u uuid := public.adm_usuario(p_nombre); k public.catalogo_cartas; v_sh boolean; v_id uuid;
begin
	select * into k from public.catalogo_cartas where id = lower(p_carta) or lower(nombre) = lower(p_carta) limit 1;
	if not found then
		select * into k from public.catalogo_cartas where nombre ilike '%' || p_carta || '%' order by length(nombre) limit 1;
	end if;
	if k.id is null then raise exception 'No existe la carta "%".', p_carta; end if;
	insert into public.cartas_online (dueno, carta_id, shiny, origen) values (u, k.id, coalesce(p_shiny, false) and k.shiny_posible, 'admin')
		returning id, shiny into v_id, v_sh;
	perform public.mp_auditar('admin_carta', u, v_id, jsonb_build_object('carta', k.id, 'shiny', v_sh, 'pedida_shiny', p_shiny, 'por', v));
	return jsonb_build_object('ok', true, 'texto', format('%s%s para %s.%s', k.nombre, case when v_sh then ' SHINY' else '' end, public.mp_nombre(u),
		case when coalesce(p_shiny, false) and not v_sh then ' (La Shiny ya tiene dueño: se entregó normal.)' else '' end));
end $$;

-- =============================================================================
-- Moderación
-- =============================================================================
create or replace function public.admin_buscar(p_nombre text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir();
begin
	return coalesce((select jsonb_agg(jsonb_build_object(
		'nombre', p.nombre, 'id', left(p.id::text, 8),
		'oro', coalesce((select oro from public.oro_jugadores where usuario = p.id), 0),
		'lunas', coalesce((select saldo from public.saldos_luna where usuario = p.id), 0),
		'cartas', (select count(*) from public.cartas_online where dueno = p.id),
		'shiny', (select count(*) from public.cartas_online where dueno = p.id and shiny),
		'en_linea', exists (select 1 from public.presencia where usuario = p.id and latido > now() - interval '2 minutes'),
		'silenciado_hasta', (select hasta from public.silenciados where usuario = p.id and hasta > now()))) from (
		select * from public.perfiles where nombre ilike '%' || coalesce(p_nombre, '') || '%' order by nombre limit 10) p), '[]');
end $$;

create or replace function public.admin_silenciar(p_nombre text, p_minutos int, p_motivo text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); u uuid := public.adm_usuario(p_nombre);
begin
	if u = v then raise exception 'No te podés silenciar a vos misma.'; end if;
	if p_minutos is null or p_minutos < 1 or p_minutos > 525600 then raise exception 'Minutos inválidos (de 1 a 525600).'; end if;
	insert into public.silenciados (usuario, hasta, motivo, por) values (u, now() + make_interval(mins => p_minutos), p_motivo, v)
		on conflict (usuario) do update set hasta = excluded.hasta, motivo = excluded.motivo, por = v, creado = now();
	perform public.mp_auditar('admin_silenciar', u, null, jsonb_build_object('minutos', p_minutos, 'motivo', p_motivo));
	return jsonb_build_object('ok', true, 'texto', format('%s silenciado por %s minutos.', public.mp_nombre(u), p_minutos));
end $$;

create or replace function public.admin_desilenciar(p_nombre text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); u uuid := public.adm_usuario(p_nombre);
begin
	delete from public.silenciados where usuario = u;
	perform public.mp_auditar('admin_desilenciar', u, null, '{}');
	return jsonb_build_object('ok', true, 'texto', format('%s puede volver a escribir.', public.mp_nombre(u)));
end $$;

-- Anula una partida online trabada (por los primeros caracteres del id o por el nombre de un jugador).
create or replace function public.admin_cancelar_partida(p_ref text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); p public.partidas; u uuid;
begin
	select * into p from public.partidas where estado = 'en_curso' and id::text like lower(btrim(p_ref)) || '%' limit 1;
	if not found then
		u := public.adm_usuario(p_ref);
		select * into p from public.partidas where estado = 'en_curso' and u in (jugador_a, jugador_b) order by iniciada desc limit 1;
	end if;
	if not found then raise exception 'No encontré una partida en curso con "%".', p_ref; end if;
	perform public.mp_cerrar_partida(p.id, null, 'anulada');
	perform public.mp_auditar('admin_cancelar_partida', null, p.id, jsonb_build_object('por', v));
	return jsonb_build_object('ok', true, 'texto', format('Partida %s vs %s anulada.', p.nombre_a, p.nombre_b));
end $$;

-- =============================================================================
-- Avisos y evento de Kaiser
-- =============================================================================
create or replace function public.admin_anuncio(p_texto text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); t text := btrim(coalesce(p_texto, ''));
begin
	if t = '' or char_length(t) > 200 then raise exception 'El anuncio tiene que tener de 1 a 200 caracteres.'; end if;
	insert into public.anuncios (texto, autor) values (t, v);
	perform public.mp_auditar('admin_anuncio', v, null, jsonb_build_object('texto', t));
	return jsonb_build_object('ok', true, 'texto', 'Anuncio enviado a todos los conectados.');
end $$;

create or replace function public.admin_kaiser(p_accion text, p_horas int) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); c jsonb := public.raid_cfg('calendario');
begin
	if p_accion = 'abrir' then
		if p_horas is null or p_horas < 1 or p_horas > 720 then raise exception 'Horas inválidas (de 1 a 720).'; end if;
		c := c || jsonb_build_object('abierto_hasta', to_jsonb(now() + make_interval(hours => p_horas)), 'oculto', false);
	elsif p_accion = 'cerrar' then
		c := c || jsonb_build_object('dias_previos', coalesce(c -> 'dias_previos', c -> 'dias'), 'dias', '[]'::jsonb, 'abierto_hasta', null);
	elsif p_accion = 'horario' then
		c := c || jsonb_build_object('dias', coalesce(c -> 'dias_previos', '[4,5,6]'::jsonb)) - 'dias_previos';
	else
		raise exception 'Usá: /kaiser abrir HORAS  ·  /kaiser cerrar  ·  /kaiser horario';
	end if;
	update public.raid_config set valor = c, actualizado = now() where clave = 'calendario';
	perform public.mp_auditar('admin_kaiser', v, null, jsonb_build_object('accion', p_accion, 'horas', p_horas));
	return jsonb_build_object('ok', true, 'texto', 'Evento de Kaiser: ' || case p_accion when 'abrir' then 'abierto por ' || p_horas || ' horas.'
		when 'cerrar' then 'cerrado hasta que uses /kaiser horario.' else 'vuelve a su horario semanal.' end, 'estado', public.raid_calendario());
end $$;

-- =============================================================================
-- Consultas
-- =============================================================================
create or replace function public.admin_consulta(p_que text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir();
begin
	case p_que
	when 'lunas' then return public.admin_lunas_resumen();
	when 'shinys' then return public.admin_shinys();
	when 'online' then
		return coalesce((select jsonb_agg(jsonb_build_object('nombre', nombre, 'estado', estado) order by nombre)
			from public.presencia where latido > now() - interval '2 minutes'), '[]');
	when 'partidas' then
		return coalesce((select jsonb_agg(jsonb_build_object('id', left(id::text, 8), 'a', nombre_a, 'b', nombre_b, 'ranked', ranked,
			'desde', to_char(iniciada at time zone 'America/Argentina/Buenos_Aires', 'HH24:MI')) order by iniciada desc)
			from public.partidas where estado = 'en_curso'), '[]');
	when 'torneos' then
		return coalesce((select jsonb_agg(jsonb_build_object('id', left(t.id::text, 8), 'nombre', coalesce(t.nombre, 'Torneo ' || t.formato),
			'estado', t.estado, 'ronda', t.ronda, 'inscriptos', (select count(*) from public.torneo_jugadores where torneo = t.id),
			'formato', t.formato, 'anfitriona', t.anfitrion is not null) order by t.creado desc)
			from public.torneos t where t.estado in ('inscripcion', 'jugando')), '[]');
	else raise exception 'Consultas: lunas, shinys, online, partidas, torneos.';
	end case;
end $$;

-- =============================================================================
-- Torneos con anfitriona
-- =============================================================================
alter table public.movimientos_luna drop constraint if exists movimientos_luna_tipo_check;
alter table public.movimientos_luna add constraint movimientos_luna_tipo_check check (tipo = any (array['compra_paypal', 'reembolso_paypal',
	'ajuste_admin', 'gasto', 'premio_pase', 'intercambio', 'premio_raid', 'premio_torneo']));
alter table public.torneos add column if not exists anfitrion uuid;
alter table public.torneos add column if not exists nombre text;
alter table public.torneos add column if not exists premio_oro bigint not null default 0;
alter table public.torneos add column if not exists premio_lunas bigint not null default 0;
alter table public.torneos add column if not exists premio_sobre text;
alter table public.torneos add column if not exists premio_sobres int not null default 0;
alter table public.torneos drop constraint if exists torneos_cuota_check;
alter table public.torneos add constraint torneos_cuota_check check (cuota >= 0);
alter table public.torneo_partidas alter column jugador_b drop not null;

-- Los torneos automáticos no se mezclan con los de anfitriona.
do $$
declare d text; a text;
begin
	d := pg_get_functiondef('public.torneo_inscribir(integer,smallint)'::regprocedure);
	a := 'where estado = ''inscripcion'' and formato = p_formato and medalla = v_medalla';
	if position(a in d) = 0 then raise exception 'torneo_inscribir cambió'; end if;
	execute replace(d, a, a || ' and anfitrion is null');
	d := pg_get_functiondef('public.torneo_estado()'::regprocedure);
	a := 'where x.estado = ''inscripcion'' and x.formato = f and x.medalla = v_medalla';
	if position(a in d) = 0 then raise exception 'torneo_estado cambió'; end if;
	d := replace(d, a, a || ' and x.anfitrion is null');
	a := '''id'', t.id, ''formato'', t.formato,';
	if position(a in d) = 0 then raise exception 'torneo_estado cambió (2)'; end if;
	d := replace(d, a, '''id'', t.id, ''nombre'', t.nombre, ''anfitriona'', t.anfitrion is not null, ''formato'', t.formato,');
	execute d;
end $$;

-- Cierra un cruce: anota el ganador, elimina al perdedor y, si la ronda terminó, arma la siguiente o corona.
create or replace function public.torneo_cerrar_cruce(p_torneo uuid, p_ronda int, p_slot int, p_ganador uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare tp public.torneo_partidas; t public.torneos; v_perdedor uuid; v_pend int;
begin
	select * into tp from public.torneo_partidas where torneo = p_torneo and ronda = p_ronda and slot = p_slot for update;
	if not found or tp.ganador is not null then return; end if;
	v_perdedor := case when p_ganador = tp.jugador_a then tp.jugador_b else tp.jugador_a end;
	update public.torneo_partidas set ganador = p_ganador where torneo = p_torneo and ronda = p_ronda and slot = p_slot;
	if v_perdedor is not null then
		update public.torneo_jugadores set eliminado_ronda = p_ronda where torneo = p_torneo and usuario = v_perdedor;
	end if;
	select * into t from public.torneos where id = p_torneo for update;
	if t.estado <> 'jugando' then return; end if;
	select count(*) into v_pend from public.torneo_partidas where torneo = p_torneo and ronda = p_ronda and ganador is null;
	if v_pend > 0 then return; end if;
	if (select count(*) from public.torneo_partidas where torneo = p_torneo and ronda = p_ronda) = 1 then
		update public.torneos set estado = 'terminado', campeon = p_ganador, terminado = now() where id = t.id;
		if t.pozo > 0 then
			perform public.oro_mover(p_ganador, t.pozo, 'torneo_premio', 'Campeón del torneo ' || coalesce(t.nombre, 'de ' || t.formato || ' jugadores'), 'torneo:' || t.id);
		end if;
		-- Premios extra de la anfitriona.
		if t.premio_oro > 0 then
			perform public.oro_mover(p_ganador, t.premio_oro, 'torneo_premio', 'Premio de la anfitriona: ' || coalesce(t.nombre, 'torneo'), 'torneo-premio:' || t.id);
		end if;
		if t.premio_lunas > 0 then
			perform public.aplicar_movimiento(p_ganador, t.premio_lunas, 'premio_torneo', 'torneo:' || t.id, 'Premio del torneo ' || coalesce(t.nombre, ''), t.anfitrion);
		end if;
		if t.premio_sobres > 0 and t.premio_sobre is not null then
			insert into public.sobres_online (usuario, sobre, cantidad) values (p_ganador, t.premio_sobre, t.premio_sobres)
				on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + t.premio_sobres;
		end if;
		perform public.mp_auditar('torneo_campeon', p_ganador, t.id, jsonb_build_object('pozo', t.pozo, 'premio_oro', t.premio_oro,
			'premio_lunas', t.premio_lunas, 'premio_sobres', t.premio_sobres));
	else
		update public.torneos set ronda = ronda + 1 where id = t.id;
		perform public.torneo_armar_ronda(t.id);
	end if;
end $$;

create or replace function public.torneo_al_terminar_partida() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare tp public.torneo_partidas; v_ganador uuid;
begin
	if old.estado <> 'en_curso' or new.estado = 'en_curso' then return new; end if;
	select * into tp from public.torneo_partidas where partida = new.id;
	if not found or tp.ganador is not null then return new; end if;
	if not exists (select 1 from public.torneos where id = tp.torneo and estado = 'jugando') then return new; end if;
	v_ganador := coalesce(new.ganador, case when random() < 0.5 then tp.jugador_a else tp.jugador_b end);
	perform public.torneo_cerrar_cruce(tp.torneo, tp.ronda, tp.slot, v_ganador);
	return new;
end $$;

-- Armado de ronda: igual que antes, más los pases libres (cuando la anfitriona empieza sin llenar el cupo).
create or replace function public.torneo_armar_ronda(p_torneo uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare t public.torneos; v_vivos uuid[]; i int; a uuid; b uuid; v_ref uuid; v_mazo_a smallint; v_mazo_b smallint;
	v_n int; v_tam int; v_libres int; v_orden uuid[] := '{}';
begin
	select * into t from public.torneos where id = p_torneo for update;
	if t.ronda = 1 then
		select array_agg(usuario order by random()) into v_vivos from public.torneo_jugadores where torneo = p_torneo;
		v_n := coalesce(array_length(v_vivos, 1), 0);
		v_tam := 2; while v_tam < v_n loop v_tam := v_tam * 2; end loop;
		v_libres := v_tam - v_n;
		-- Los primeros "v_libres" jugadores pasan solos; el resto se cruza entre sí.
		for i in 1 .. v_n loop
			v_orden := v_orden || v_vivos[i];
			if i <= v_libres then v_orden := v_orden || null::uuid; end if;
		end loop;
		v_vivos := v_orden;
	else
		select array_agg(ganador order by slot) into v_vivos from public.torneo_partidas where torneo = p_torneo and ronda = t.ronda - 1;
	end if;
	for i in 0 .. coalesce(array_length(v_vivos, 1), 0) / 2 - 1 loop
		a := v_vivos[i * 2 + 1];
		b := v_vivos[i * 2 + 2];
		if b is null then
			insert into public.torneo_partidas (torneo, ronda, slot, jugador_a, jugador_b, partida)
				values (p_torneo, t.ronda, i, a, null, null) on conflict (torneo, ronda, slot) do nothing;
			continue;
		end if;
		select mazo into v_mazo_a from public.torneo_jugadores where torneo = p_torneo and usuario = a;
		select mazo into v_mazo_b from public.torneo_jugadores where torneo = p_torneo and usuario = b;
		v_ref := null;
		delete from public.mp_ocupacion where usuario in (a, b) and tipo = 'combate'
			and ref in (select id from public.partidas where estado <> 'en_curso');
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
	-- Pases libres: se cierran solos (si la ronda entera eran pases, avanza a la siguiente).
	for i in 0 .. coalesce(array_length(v_vivos, 1), 0) / 2 - 1 loop
		if v_vivos[i * 2 + 2] is null then
			perform public.torneo_cerrar_cruce(p_torneo, t.ronda, i, v_vivos[i * 2 + 1]);
		end if;
	end loop;
end $$;

-- Busca un torneo por los primeros caracteres del id o por nombre (de los abiertos o en juego).
create or replace function public.adm_torneo(p_ref text) returns uuid
language plpgsql stable security definer set search_path to 'public' as $$
declare v uuid;
begin
	select id into v from public.torneos where estado in ('inscripcion', 'jugando')
		and (id::text like lower(btrim(coalesce(p_ref, ''))) || '%' or lower(coalesce(nombre, '')) = lower(btrim(coalesce(p_ref, ''))))
		order by creado desc limit 1;
	if v is null and coalesce(btrim(p_ref), '') = '' then
		select id into v from public.torneos where estado in ('inscripcion', 'jugando') and anfitrion is not null order by creado desc limit 1;
	end if;
	if v is null then raise exception 'No encontré un torneo abierto "%". Usá /torneo lista.', p_ref; end if;
	return v;
end $$;

create or replace function public.admin_torneo_crear(p_nombre text, p_formato int, p_cuota int, p_premio_oro bigint,
	p_premio_lunas bigint, p_premio_sobre text, p_premio_sobres int) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); t public.torneos; s text;
begin
	if p_formato not in (4, 8, 16) then raise exception 'El formato es 4, 8 o 16 jugadores.'; end if;
	if coalesce(btrim(p_nombre), '') = '' or char_length(p_nombre) > 40 then raise exception 'El nombre tiene que tener de 1 a 40 caracteres.'; end if;
	if coalesce(p_cuota, 0) < 0 or p_cuota > 100000 then raise exception 'Inscripción inválida.'; end if;
	if coalesce(p_premio_sobres, 0) > 0 then
		select id into s from public.catalogo_sobres where id = p_premio_sobre;
		if s is null then raise exception 'No existe el sobre "%".', p_premio_sobre; end if;
	end if;
	insert into public.torneos (formato, cuota, medalla, anfitrion, nombre, premio_oro, premio_lunas, premio_sobre, premio_sobres)
		values (p_formato, coalesce(p_cuota, 0), -1, v, btrim(p_nombre), greatest(coalesce(p_premio_oro, 0), 0),
			greatest(coalesce(p_premio_lunas, 0), 0), s, greatest(coalesce(p_premio_sobres, 0), 0)) returning * into t;
	insert into public.anuncios (texto, autor) values (format('Nuevo torneo "%s": %s jugadores, inscripción %s de oro. ¡Anotate en Torneos!',
		t.nombre, t.formato, t.cuota), v);
	perform public.mp_auditar('admin_torneo_crear', v, t.id, to_jsonb(t));
	return jsonb_build_object('ok', true, 'texto', format('Torneo "%s" creado (código %s). Abierto a todos los rangos.', t.nombre, left(t.id::text, 8)));
end $$;

-- Los jugadores se anotan en un torneo de anfitriona (cualquier medalla).
create or replace function public.torneo_inscribir_especial(p_torneo uuid, p_mazo smallint) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := public.mp_requerir_sesion(); t public.torneos; v_n int;
begin
	select * into t from public.torneos where id = p_torneo and anfitrion is not null for update;
	if not found then raise exception 'Ese torneo no existe.'; end if;
	if t.estado <> 'inscripcion' then raise exception 'La inscripción de ese torneo ya cerró.'; end if;
	if exists (select 1 from public.torneo_jugadores j join public.torneos x on x.id = j.torneo
			where j.usuario = v_uid and (x.estado = 'inscripcion' or (x.estado = 'jugando' and j.eliminado_ronda is null))) then
		raise exception 'Ya estás en un torneo.';
	end if;
	select count(*) into v_n from public.torneo_jugadores where torneo = t.id;
	if v_n >= t.formato then raise exception 'El torneo está completo.'; end if;
	perform public.mazo_exigir(v_uid, p_mazo);
	if jsonb_array_length(coalesce(public.mp_mazo_contenido(v_uid, p_mazo), '[]'::jsonb)) = 0 then raise exception 'Ese mazo está vacío.'; end if;
	if t.cuota > 0 then
		perform public.oro_mover(v_uid, -t.cuota, 'torneo_inscripcion', 'Inscripción al torneo ' || t.nombre, 'torneo:' || t.id);
	end if;
	insert into public.torneo_jugadores (torneo, usuario, nombre, mazo) values (t.id, v_uid, public.mp_nombre(v_uid), p_mazo);
	update public.torneos set pozo = pozo + t.cuota where id = t.id;
	perform public.mp_auditar('torneo_inscripcion', v_uid, t.id, jsonb_build_object('cuota', t.cuota, 'anfitriona', true));
	if v_n + 1 >= t.formato then
		update public.torneos set estado = 'jugando', ronda = 1, iniciado = now() where id = t.id;
		perform public.torneo_armar_ronda(t.id);
	end if;
	return public.torneo_estado();
end $$;
grant execute on function public.torneo_inscribir_especial(uuid, smallint) to authenticated;

-- Lista de torneos de anfitriona abiertos (para la pantalla de Torneos).
create or replace function public.torneos_especiales() returns jsonb
language sql stable security definer set search_path to 'public' as $$
	select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'nombre', t.nombre, 'formato', t.formato, 'cuota', t.cuota, 'estado', t.estado,
		'premio_oro', t.premio_oro, 'premio_lunas', t.premio_lunas, 'premio_sobre', (select nombre from public.catalogo_sobres where id = t.premio_sobre),
		'premio_sobres', t.premio_sobres, 'pozo', t.pozo,
		'inscriptos', (select count(*) from public.torneo_jugadores where torneo = t.id)) order by t.creado), '[]')
	from public.torneos t where t.anfitrion is not null and t.estado = 'inscripcion';
$$;
grant execute on function public.torneos_especiales() to authenticated;

create or replace function public.admin_torneo_empezar(p_ref text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); t public.torneos; v_n int;
begin
	select * into t from public.torneos where id = public.adm_torneo(p_ref) for update;
	if t.estado <> 'inscripcion' then raise exception 'Ese torneo ya empezó.'; end if;
	select count(*) into v_n from public.torneo_jugadores where torneo = t.id;
	if v_n < 2 then raise exception 'Hacen falta al menos 2 inscriptos (hay %).', v_n; end if;
	update public.torneos set estado = 'jugando', ronda = 1, iniciado = now() where id = t.id;
	perform public.torneo_armar_ronda(t.id);
	insert into public.anuncios (texto, autor, torneo) values (format('¡Empezó el torneo "%s"! Revisá tu cruce en Torneos.', coalesce(t.nombre, 'de ' || t.formato)), v, t.id);
	perform public.mp_auditar('admin_torneo_empezar', v, t.id, jsonb_build_object('jugadores', v_n));
	return jsonb_build_object('ok', true, 'texto', format('Torneo "%s" empezado con %s jugadores.', coalesce(t.nombre, t.formato::text), v_n));
end $$;

create or replace function public.admin_torneo_cancelar(p_ref text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); t public.torneos; j record; tp record;
begin
	select * into t from public.torneos where id = public.adm_torneo(p_ref) for update;
	update public.torneos set estado = 'cancelado', terminado = now() where id = t.id;
	-- Partidas del torneo que siguen abiertas: se anulan (sin ganador).
	for tp in select partida from public.torneo_partidas where torneo = t.id and partida is not null loop
		perform public.mp_cerrar_partida(tp.partida, null, 'anulada');
	end loop;
	-- Se devuelve la inscripción a todos.
	if t.cuota > 0 then
		for j in select usuario from public.torneo_jugadores where torneo = t.id loop
			perform public.oro_mover(j.usuario, t.cuota, 'torneo_devolucion', 'Torneo cancelado por la administración', 'torneo:' || t.id);
		end loop;
	end if;
	insert into public.anuncios (texto, autor, torneo) values (format('El torneo "%s" fue cancelado. Se devolvió la inscripción.', coalesce(t.nombre, t.formato::text)), v, t.id);
	perform public.mp_auditar('admin_torneo_cancelar', v, t.id, '{}');
	return jsonb_build_object('ok', true, 'texto', format('Torneo "%s" cancelado y devueltas las inscripciones.', coalesce(t.nombre, t.formato::text)));
end $$;

create or replace function public.admin_torneo_echar(p_ref text, p_nombre text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); t public.torneos; u uuid := public.adm_usuario(p_nombre); tp public.torneo_partidas; v_rival uuid;
begin
	select * into t from public.torneos where id = public.adm_torneo(p_ref) for update;
	if not exists (select 1 from public.torneo_jugadores where torneo = t.id and usuario = u) then
		raise exception '% no está en ese torneo.', public.mp_nombre(u);
	end if;
	if t.estado = 'inscripcion' then
		delete from public.torneo_jugadores where torneo = t.id and usuario = u;
		if t.cuota > 0 then
			update public.torneos set pozo = pozo - t.cuota where id = t.id;
			perform public.oro_mover(u, t.cuota, 'torneo_devolucion', 'Te sacaron del torneo antes de empezar', 'torneo:' || t.id);
		end if;
	else
		select * into tp from public.torneo_partidas where torneo = t.id and ronda = t.ronda and u in (jugador_a, jugador_b) and ganador is null;
		if found then
			v_rival := case when tp.jugador_a = u then tp.jugador_b else tp.jugador_a end;
			if tp.partida is not null and exists (select 1 from public.partidas where id = tp.partida and estado = 'en_curso') then
				perform public.mp_cerrar_partida(tp.partida, v_rival, 'abandono');   -- el trigger avanza el torneo
			else
				perform public.torneo_cerrar_cruce(t.id, tp.ronda, tp.slot, v_rival);
			end if;
		end if;
		update public.torneo_jugadores set eliminado_ronda = coalesce(eliminado_ronda, t.ronda) where torneo = t.id and usuario = u;
	end if;
	perform public.mp_auditar('admin_torneo_echar', u, t.id, jsonb_build_object('por', v));
	return jsonb_build_object('ok', true, 'texto', format('%s quedó fuera del torneo "%s".', public.mp_nombre(u), coalesce(t.nombre, t.formato::text)));
end $$;

create or replace function public.admin_torneo_anunciar(p_ref text, p_texto text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare v uuid := public.adm_exigir(); t public.torneos; x text := btrim(coalesce(p_texto, ''));
begin
	select * into t from public.torneos where id = public.adm_torneo(p_ref);
	if x = '' or char_length(x) > 200 then raise exception 'El aviso tiene que tener de 1 a 200 caracteres.'; end if;
	insert into public.anuncios (texto, autor, torneo) values (format('[%s] %s', coalesce(t.nombre, 'Torneo'), x), v, t.id);
	return jsonb_build_object('ok', true, 'texto', format('Aviso enviado a los %s inscriptos.', (select count(*) from public.torneo_jugadores where torneo = t.id)));
end $$;

-- Permisos: las funciones admin_* las puede llamar cualquier sesión, pero adentro exigen ser administradora.
do $$
declare f record;
begin
	for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
		where n.nspname = 'public' and (p.proname like 'admin\_%' or p.proname like 'adm\_%')
			and p.proname in ('admin_damelunas','admin_dar_oro','admin_dar_sobres','admin_dar_carta','admin_buscar','admin_silenciar',
				'admin_desilenciar','admin_cancelar_partida','admin_anuncio','admin_kaiser','admin_consulta','admin_torneo_crear',
				'admin_torneo_empezar','admin_torneo_cancelar','admin_torneo_echar','admin_torneo_anunciar') loop
		execute format('revoke all on function %s from public, anon', f.sig);
		execute format('grant execute on function %s to authenticated', f.sig);
	end loop;
	revoke all on function public.adm_exigir() from public, anon, authenticated;
	revoke all on function public.adm_usuario(text) from public, anon, authenticated;
	revoke all on function public.adm_torneo(text) from public, anon, authenticated;
	revoke all on function public.torneo_cerrar_cruce(uuid, int, int, uuid) from public, anon, authenticated;
end $$;
