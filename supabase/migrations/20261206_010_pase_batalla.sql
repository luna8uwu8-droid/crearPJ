-- =============================================================================
-- Maledicta TCG · PASE DE BATALLA (Temporada 1)
--
-- Módulos (separados):
--   1. Temporadas       pase_temporadas (configurables: fechas, precio, niveles, XP, tema)
--   2. Recompensas      pase_recompensas (nivel × línea free/premium)
--   3. Progresión       pase_progreso (XP por jugador y temporada) + pase_xp_log
--   4. Misiones         pase_misiones + pase_misiones_progreso (diarias, semanales, temporada)
--   5. Reclamos         pase_reclamos (cada premio una sola vez) + pase_reclamar
--   6. Premium (pago)   producto en paquetes_luna + acreditar/reembolsar de PayPal existentes
--
-- La XP solo la da el servidor, a partir de eventos que el servidor ve (combates
-- online, sobres abiertos, intercambios, premios de campaña, Shiny) y, para los
-- combates contra la IA, un reporte del juego con límite de frecuencia. Como la
-- XP sale SOLO de misiones (cada una se completa una vez por día/semana/temporada),
-- no se puede juntar XP sin límite.
-- Las recompensas usan la economía existente: oro (oro_mover), sobres
-- (sobres_online), cartas (cartas_online) y Monedas Luna (aplicar_movimiento).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Temporadas
-- ---------------------------------------------------------------------------
create table if not exists public.pase_temporadas (
	id text primary key,
	nombre text not null,
	inicio timestamptz not null,
	fin timestamptz not null,
	precio_usd numeric(10, 2) not null,
	niveles int not null default 60 check (niveles between 1 and 200),
	xp_base int not null default 90 check (xp_base > 0),          -- XP para el nivel 1
	xp_incremento int not null default 3 check (xp_incremento >= 0), -- cuánto más pide cada nivel
	paquete_premium text,                                          -- producto en paquetes_luna
	tema jsonb not null default '{}',
	estado text not null default 'programada' check (estado in ('programada', 'activa', 'finalizada')),
	reinicio text not null default 'completo' check (reinicio in ('completo')),
	creada timestamptz not null default now(),
	check (fin > inicio)
);

-- ---------------------------------------------------------------------------
-- 2. Recompensas
-- ---------------------------------------------------------------------------
create table if not exists public.pase_recompensas (
	temporada text not null references public.pase_temporadas (id) on delete cascade,
	nivel int not null check (nivel >= 1),
	linea text not null check (linea in ('free', 'premium')),
	tipo text not null check (tipo in ('oro', 'sobre', 'carta', 'lunas')),
	cantidad int not null default 1 check (cantidad > 0),
	sobre text references public.catalogo_sobres (id),
	rareza smallint check (rareza between 0 and 3),
	nombre text not null,
	descripcion text not null default '',
	destacada boolean not null default false,
	valor int not null default 0,   -- valoración interna (oro equivalente) para equilibrar líneas
	primary key (temporada, nivel, linea),
	check ((tipo = 'sobre') = (sobre is not null)),
	check ((tipo = 'carta') = (rareza is not null))
);

-- ---------------------------------------------------------------------------
-- 3. Progresión
-- ---------------------------------------------------------------------------
create table if not exists public.pase_progreso (
	temporada text not null references public.pase_temporadas (id) on delete cascade,
	usuario uuid not null references auth.users (id) on delete cascade,
	xp int not null default 0 check (xp >= 0),
	premium boolean not null default false,
	premium_desde timestamptz,
	orden_premium uuid,
	actualizado timestamptz not null default now(),
	primary key (temporada, usuario)
);
create table if not exists public.pase_xp_log (
	id bigserial primary key,
	temporada text not null,
	usuario uuid not null references auth.users (id) on delete cascade,
	xp int not null,
	motivo text not null,
	creado timestamptz not null default now()
);
create index if not exists pase_xp_log_usuario on public.pase_xp_log (usuario, creado desc);

-- XP total necesaria para llegar al nivel n (n >= 0).
create or replace function public.pase_xp_total(p_temporada text, p_nivel int) returns int
language sql stable security definer set search_path = public as $$
	select case when p_nivel <= 0 then 0 else
		p_nivel * t.xp_base + t.xp_incremento * p_nivel * (p_nivel - 1) / 2 end
	from public.pase_temporadas t where t.id = p_temporada
$$;

create or replace function public.pase_nivel_de(p_temporada text, p_xp int) returns int
language plpgsql stable security definer set search_path = public as $$
declare t public.pase_temporadas; n int := 0;
begin
	select * into t from public.pase_temporadas where id = p_temporada;
	while n < t.niveles and p_xp >= public.pase_xp_total(p_temporada, n + 1) loop
		n := n + 1;
	end loop;
	return n;
end $$;

create or replace function public.pase_temporada_activa() returns text
language sql stable security definer set search_path = public as $$
	select id from public.pase_temporadas
	where estado = 'activa' and now() >= inicio and now() < fin
	order by inicio desc limit 1
$$;

-- Suma XP (interno). No pasa del máximo de la temporada.
create or replace function public.pase_dar_xp(p_usuario uuid, p_xp int, p_motivo text) returns int
language plpgsql security definer set search_path = public as $$
declare v_t text := public.pase_temporada_activa(); v_max int; v_xp int;
begin
	if v_t is null or p_xp <= 0 or p_usuario is null then return null; end if;
	v_max := public.pase_xp_total(v_t, (select niveles from public.pase_temporadas where id = v_t));
	insert into public.pase_progreso (temporada, usuario) values (v_t, p_usuario) on conflict do nothing;
	update public.pase_progreso set xp = least(xp + p_xp, v_max), actualizado = now()
		where temporada = v_t and usuario = p_usuario returning xp into v_xp;
	insert into public.pase_xp_log (temporada, usuario, xp, motivo) values (v_t, p_usuario, p_xp, left(p_motivo, 120));
	return v_xp;
end $$;

-- ---------------------------------------------------------------------------
-- 4. Misiones
-- ---------------------------------------------------------------------------
create table if not exists public.pase_misiones (
	id text primary key,
	temporada text not null references public.pase_temporadas (id) on delete cascade,
	periodo text not null check (periodo in ('diaria', 'semanal', 'temporada')),
	evento text not null,
	objetivo int not null check (objetivo > 0),
	xp int not null check (xp > 0),
	titulo text not null,
	descripcion text not null,
	orden int not null default 0,
	activa boolean not null default true
);
create table if not exists public.pase_misiones_progreso (
	usuario uuid not null references auth.users (id) on delete cascade,
	mision text not null references public.pase_misiones (id) on delete cascade,
	periodo_clave text not null,
	progreso int not null default 0,
	completada timestamptz,
	primary key (usuario, mision, periodo_clave)
);

-- Clave del período actual (días y semanas en hora de Argentina).
create or replace function public.pase_periodo_clave(p_periodo text) returns text
language sql stable as $$
	select case p_periodo
		when 'diaria' then to_char(now() at time zone 'America/Argentina/Buenos_Aires', 'YYYY-MM-DD')
		when 'semanal' then to_char(now() at time zone 'America/Argentina/Buenos_Aires', 'IYYY-"S"IW')
		else 'temporada' end
$$;

-- Registra un evento del juego (interno: lo llaman otras funciones del servidor).
create or replace function public.pase_evento(p_usuario uuid, p_evento text, p_cantidad int default 1) returns void
language plpgsql security definer set search_path = public as $$
declare v_t text := public.pase_temporada_activa(); m public.pase_misiones; v_clave text; v_prog int; v_hecha timestamptz;
begin
	if v_t is null or p_usuario is null or coalesce(p_cantidad, 0) <= 0 then return; end if;
	for m in select * from public.pase_misiones where temporada = v_t and activa and evento = p_evento loop
		v_clave := public.pase_periodo_clave(m.periodo);
		insert into public.pase_misiones_progreso (usuario, mision, periodo_clave) values (p_usuario, m.id, v_clave)
			on conflict do nothing;
		select progreso, completada into v_prog, v_hecha from public.pase_misiones_progreso
			where usuario = p_usuario and mision = m.id and periodo_clave = v_clave for update;
		if v_hecha is not null then continue; end if;
		v_prog := least(v_prog + p_cantidad, m.objetivo);
		update public.pase_misiones_progreso set progreso = v_prog,
			completada = case when v_prog >= m.objetivo then now() else null end
			where usuario = p_usuario and mision = m.id and periodo_clave = v_clave;
		if v_prog >= m.objetivo then
			perform public.pase_dar_xp(p_usuario, m.xp, 'Misión: ' || m.titulo);
		end if;
	end loop;
end $$;

-- Combates online (verificados por el servidor): al terminar una partida.
create or replace function public.pase_al_terminar_partida() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	if new.estado = 'finalizada' and old.estado is distinct from 'finalizada'
			and (select count(*) from public.partidas_acciones where partida = new.id) >= 3 then
		perform public.pase_evento(new.jugador_a, 'combate_jugado');
		perform public.pase_evento(new.jugador_b, 'combate_jugado');
		perform public.pase_evento(new.jugador_a, 'online_jugado');
		perform public.pase_evento(new.jugador_b, 'online_jugado');
		if new.ganador is not null then
			perform public.pase_evento(new.ganador, 'combate_ganado');
			perform public.pase_evento(new.ganador, 'online_ganado');
		end if;
	end if;
	return new;
end $$;
drop trigger if exists pase_partida on public.partidas;
create trigger pase_partida after update of estado on public.partidas
	for each row execute function public.pase_al_terminar_partida();

-- Cartas jugadas en combates online.
create or replace function public.pase_al_jugar_carta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	if new.accion ->> 'type' = 'place' then
		perform public.pase_evento(new.usuario, 'carta_jugada');
	end if;
	return new;
end $$;
drop trigger if exists pase_accion on public.partidas_acciones;
create trigger pase_accion after insert on public.partidas_acciones
	for each row execute function public.pase_al_jugar_carta();

-- Intercambios completados.
create or replace function public.pase_al_intercambiar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	if new.estado = 'completado' and old.estado is distinct from 'completado' then
		perform public.pase_evento(new.jugador_a, 'intercambio');
		perform public.pase_evento(new.jugador_b, 'intercambio');
	end if;
	return new;
end $$;
drop trigger if exists pase_intercambio on public.intercambios;
create trigger pase_intercambio after update of estado on public.intercambios
	for each row execute function public.pase_al_intercambiar();

-- Shiny conseguida (la primera de cada carta en todo el juego).
create or replace function public.pase_al_salir_shiny() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	perform public.pase_evento(new.primer_dueno, 'shiny');
	return new;
end $$;
drop trigger if exists pase_shiny on public.shinys_registro;
create trigger pase_shiny after insert on public.shinys_registro
	for each row execute function public.pase_al_salir_shiny();

-- Combates contra la IA: el juego los reporta (el servidor no ve esas partidas).
-- Límite: un reporte cada 20 s; la XP igual sale solo de misiones con tope.
create table if not exists public.pase_reportes_campania (
	usuario uuid primary key references auth.users (id) on delete cascade,
	ultimo timestamptz not null
);
create or replace function public.pase_reportar_combate(p_victoria boolean, p_cartas int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_ult timestamptz;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select ultimo into v_ult from public.pase_reportes_campania where usuario = v_uid for update;
	if v_ult is not null and v_ult > now() - interval '20 seconds' then
		return jsonb_build_object('ok', false, 'motivo', 'demasiado_seguido');
	end if;
	insert into public.pase_reportes_campania (usuario, ultimo) values (v_uid, now())
		on conflict (usuario) do update set ultimo = now();
	-- Las victorias de campaña ya cuentan desde campania_premio (servidor): acá solo las derrotas.
	if not coalesce(p_victoria, false) then
		perform public.pase_evento(v_uid, 'combate_jugado');
	end if;
	perform public.pase_evento(v_uid, 'carta_jugada', least(greatest(coalesce(p_cartas, 0), 0), 25));
	return jsonb_build_object('ok', true);
end $$;

-- Sobres abiertos y victorias de campaña: se agregan a las funciones existentes.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_abrir_sobre_online(text)'::regprocedure);
	if position('pase_evento' in d) = 0 then
		d := replace(d, 'perform public.mp_auditar(''abrir_sobre''',
			'perform public.pase_evento(v_uid, ''sobre_abierto'');' || chr(10) || chr(9) || 'perform public.mp_auditar(''abrir_sobre''');
		execute d;
	end if;
	d := pg_get_functiondef('public.campania_premio(text, boolean)'::regprocedure);
	if position('pase_evento' in d) = 0 then
		d := replace(d, '	if v_primera then
		v_oro := e.oro_victoria + e.oro_primera;',
			'	perform public.pase_evento(v_uid, ''combate_ganado'');
	perform public.pase_evento(v_uid, ''combate_jugado'');
	if v_primera then
		perform public.pase_evento(v_uid, ''campeon_nuevo'');
		v_oro := e.oro_victoria + e.oro_primera;');
		execute d;
	end if;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Reclamos
-- ---------------------------------------------------------------------------
create table if not exists public.pase_reclamos (
	temporada text not null,
	usuario uuid not null references auth.users (id) on delete cascade,
	nivel int not null,
	linea text not null check (linea in ('free', 'premium')),
	reclamado timestamptz not null default now(),
	entrega jsonb not null default '{}',
	primary key (temporada, usuario, nivel, linea),
	foreign key (temporada, nivel, linea) references public.pase_recompensas (temporada, nivel, linea)
);

-- Entrega un premio con la economía existente (interno).
create or replace function public.pase_entregar(p_usuario uuid, r public.pase_recompensas) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_carta text; v_id uuid; v_shiny boolean; v_cartas jsonb := '[]'; i int;
begin
	if r.tipo = 'oro' then
		perform public.oro_mover(p_usuario, r.cantidad, 'pase', format('Pase %s · nivel %s (%s)', r.temporada, r.nivel, r.linea));
		return jsonb_build_object('oro', r.cantidad);
	elsif r.tipo = 'sobre' then
		insert into public.sobres_online (usuario, sobre, cantidad) values (p_usuario, r.sobre, r.cantidad)
			on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
		return jsonb_build_object('sobre', r.sobre, 'cantidad', r.cantidad);
	elsif r.tipo = 'carta' then
		if (select count(*) from public.cartas_online where dueno = p_usuario) + r.cantidad > public.mp_cfg('max_cartas_online') then
			raise exception 'Tu colección está llena: vendé algunas cartas para recibir este premio.';
		end if;
		for i in 1 .. r.cantidad loop
			select id into v_carta from public.catalogo_cartas where activa and rareza = r.rareza order by random() limit 1;
			insert into public.cartas_online (dueno, carta_id, shiny, origen)
				values (p_usuario, v_carta, false, 'pase:' || r.temporada) returning id, shiny into v_id, v_shiny;
			v_cartas := v_cartas || jsonb_build_array(jsonb_build_object('id', v_id, 'carta', v_carta, 'shiny', v_shiny));
		end loop;
		return jsonb_build_object('cartas', v_cartas);
	elsif r.tipo = 'lunas' then
		perform public.aplicar_movimiento(p_usuario, r.cantidad, 'premio_pase',
			format('pase:%s:%s:%s', r.temporada, r.nivel, r.linea),
			format('Pase de Batalla %s · nivel %s', r.temporada, r.nivel));
		return jsonb_build_object('lunas', r.cantidad);
	end if;
	raise exception 'Recompensa desconocida.';
end $$;

-- Reclama un premio. Valida temporada, nivel alcanzado, Premium y que no se haya reclamado.
create or replace function public.pase_reclamar(p_nivel int, p_linea text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_t text := public.pase_temporada_activa(); p public.pase_progreso;
	r public.pase_recompensas; v_entrega jsonb;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if v_t is null then raise exception 'No hay una temporada activa.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('pase:' || v_uid::text, 0));
	insert into public.pase_progreso (temporada, usuario) values (v_t, v_uid) on conflict do nothing;
	select * into p from public.pase_progreso where temporada = v_t and usuario = v_uid;
	select * into r from public.pase_recompensas where temporada = v_t and nivel = p_nivel and linea = p_linea;
	if not found then raise exception 'Ese premio no existe.'; end if;
	if public.pase_nivel_de(v_t, p.xp) < p_nivel then raise exception 'Todavía no llegaste a ese nivel.'; end if;
	if p_linea = 'premium' and not p.premium then raise exception 'Ese premio es del Pase Premium.'; end if;
	if exists (select 1 from public.pase_reclamos where temporada = v_t and usuario = v_uid and nivel = p_nivel and linea = p_linea) then
		raise exception 'Ya reclamaste ese premio.';
	end if;
	insert into public.pase_reclamos (temporada, usuario, nivel, linea) values (v_t, v_uid, p_nivel, p_linea);
	v_entrega := public.pase_entregar(v_uid, r);
	update public.pase_reclamos set entrega = v_entrega
		where temporada = v_t and usuario = v_uid and nivel = p_nivel and linea = p_linea;
	perform public.mp_auditar('pase_reclamo', v_uid, null,
		jsonb_build_object('temporada', v_t, 'nivel', p_nivel, 'linea', p_linea, 'entrega', v_entrega));
	return jsonb_build_object('nivel', p_nivel, 'linea', p_linea, 'nombre', r.nombre, 'entrega', v_entrega);
end $$;

-- Reclama todo lo disponible (hasta 120 premios por vez).
create or replace function public.pase_reclamar_todo() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_t text := public.pase_temporada_activa(); p public.pase_progreso; v_nivel int;
	r public.pase_recompensas; v_res jsonb := '[]'; v_err text;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if v_t is null then raise exception 'No hay una temporada activa.'; end if;
	insert into public.pase_progreso (temporada, usuario) values (v_t, v_uid) on conflict do nothing;
	select * into p from public.pase_progreso where temporada = v_t and usuario = v_uid;
	v_nivel := public.pase_nivel_de(v_t, p.xp);
	for r in select * from public.pase_recompensas x where x.temporada = v_t and x.nivel <= v_nivel
			and (x.linea = 'free' or p.premium)
			and not exists (select 1 from public.pase_reclamos c where c.temporada = v_t and c.usuario = v_uid
				and c.nivel = x.nivel and c.linea = x.linea)
			order by x.nivel, x.linea loop
		begin
			v_res := v_res || jsonb_build_array(public.pase_reclamar(r.nivel, r.linea));
		exception when others then
			v_err := sqlerrm;
			exit;
		end;
	end loop;
	return jsonb_build_object('reclamados', v_res, 'error', v_err);
end $$;

-- ---------------------------------------------------------------------------
-- Estado completo para la pantalla y el perfil
-- ---------------------------------------------------------------------------
create or replace function public.pase_estado() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_t text := public.pase_temporada_activa(); t public.pase_temporadas;
	p public.pase_progreso; v_nivel int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if v_t is null then
		return jsonb_build_object('activa', false);
	end if;
	select * into t from public.pase_temporadas where id = v_t;
	insert into public.pase_progreso (temporada, usuario) values (v_t, v_uid) on conflict do nothing;
	select * into p from public.pase_progreso where temporada = v_t and usuario = v_uid;
	v_nivel := public.pase_nivel_de(v_t, p.xp);
	return jsonb_build_object(
		'activa', true,
		'temporada', jsonb_build_object('id', t.id, 'nombre', t.nombre, 'inicio', t.inicio, 'fin', t.fin,
			'precio_usd', t.precio_usd, 'niveles', t.niveles, 'tema', t.tema, 'paquete', t.paquete_premium),
		'ahora', now(),
		'xp', p.xp, 'nivel', v_nivel,
		'xp_nivel_actual', public.pase_xp_total(v_t, v_nivel),
		'xp_nivel_siguiente', case when v_nivel >= t.niveles then null else public.pase_xp_total(v_t, v_nivel + 1) end,
		'xp_maxima', public.pase_xp_total(v_t, t.niveles),
		'premium', p.premium,
		'recompensas', (select jsonb_agg(jsonb_build_object('nivel', r.nivel, 'linea', r.linea, 'tipo', r.tipo,
				'cantidad', r.cantidad, 'sobre', r.sobre, 'rareza', r.rareza, 'nombre', r.nombre,
				'descripcion', r.descripcion, 'destacada', r.destacada,
				'estado', case
					when exists (select 1 from public.pase_reclamos c where c.temporada = v_t and c.usuario = v_uid
						and c.nivel = r.nivel and c.linea = r.linea) then 'reclamada'
					when r.nivel <= v_nivel and (r.linea = 'free' or p.premium) then 'disponible'
					else 'bloqueada' end) order by r.nivel, r.linea)
			from public.pase_recompensas r where r.temporada = v_t),
		'reclamadas', (select count(*) from public.pase_reclamos c where c.temporada = v_t and c.usuario = v_uid),
		'misiones', (select jsonb_agg(jsonb_build_object('id', m.id, 'periodo', m.periodo, 'titulo', m.titulo,
				'descripcion', m.descripcion, 'objetivo', m.objetivo, 'xp', m.xp,
				'progreso', coalesce(mp.progreso, 0), 'completada', mp.completada is not null)
				order by case m.periodo when 'diaria' then 0 when 'semanal' then 1 else 2 end, m.orden)
			from public.pase_misiones m
			left join public.pase_misiones_progreso mp on mp.usuario = v_uid and mp.mision = m.id
				and mp.periodo_clave = public.pase_periodo_clave(m.periodo)
			where m.temporada = v_t and m.activa)
	);
end $$;

-- ---------------------------------------------------------------------------
-- 6. Premium: producto pagado con PayPal (usa la integración existente)
-- ---------------------------------------------------------------------------
alter table public.paquetes_luna add column if not exists producto text;
alter table public.ordenes_paypal add column if not exists producto text;
-- Un producto (el Pase) no trae Lunas: se permiten 0 Lunas solo en productos.
do $$
declare c record;
begin
	for c in select conname, conrelid::regclass::text tabla from pg_constraint
			where conrelid in ('public.paquetes_luna'::regclass, 'public.ordenes_paypal'::regclass)
			and contype = 'c' and pg_get_constraintdef(oid) = 'CHECK ((lunas > 0))' loop
		execute format('alter table %s drop constraint %I', c.tabla, c.conname);
	end loop;
	for c in select conname from pg_constraint where conrelid = 'public.movimientos_luna'::regclass
			and contype = 'c' and pg_get_constraintdef(oid) like '%compra_paypal%' loop
		execute format('alter table public.movimientos_luna drop constraint %I', c.conname);
	end loop;
end $$;
alter table public.paquetes_luna drop constraint if exists paquetes_lunas_o_producto;
alter table public.paquetes_luna add constraint paquetes_lunas_o_producto check (lunas > 0 or (producto is not null and lunas = 0));
alter table public.ordenes_paypal drop constraint if exists ordenes_lunas_o_producto;
alter table public.ordenes_paypal add constraint ordenes_lunas_o_producto check (lunas > 0 or lunas = 0);
alter table public.movimientos_luna drop constraint if exists movimientos_luna_tipo_check;
alter table public.movimientos_luna add constraint movimientos_luna_tipo_check
	check (tipo in ('compra_paypal', 'reembolso_paypal', 'ajuste_admin', 'gasto', 'premio_pase'));

-- Activa el Premium (interno; lo llama acreditar_orden_paypal tras el pago confirmado).
create or replace function public.pase_activar_premium(p_usuario uuid, p_temporada text, p_orden uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
	insert into public.pase_progreso (temporada, usuario) values (p_temporada, p_usuario) on conflict do nothing;
	update public.pase_progreso set premium = true, premium_desde = coalesce(premium_desde, now()),
		orden_premium = coalesce(orden_premium, p_orden), actualizado = now()
		where temporada = p_temporada and usuario = p_usuario and not premium;
	if not found then return 'ya_premium'; end if;
	perform public.mp_auditar('pase_premium', p_usuario, p_orden, jsonb_build_object('temporada', p_temporada));
	return 'activado';
end $$;

-- acreditar_orden_paypal: si el paquete es el Pase, activa el Premium en vez de dar Lunas.
do $$
declare d text;
begin
	d := pg_get_functiondef((select oid from pg_proc where proname = 'acreditar_orden_paypal' and pronamespace = 'public'::regnamespace));
	if position('pase_activar_premium' in d) = 0 then
		d := replace(d, '	select regalo into v_regalo from public.paquetes_luna where id = v_orden.paquete;',
'	-- Productos (Pase de Batalla Premium): no dan Lunas.
	if v_orden.producto like ''pase_premium:%'' then
		perform public.pase_activar_premium(v_orden.usuario, substring(v_orden.producto from 14), v_orden.id);
		return ''acreditada'';
	end if;

	select regalo into v_regalo from public.paquetes_luna where id = v_orden.paquete;');
		execute d;
	end if;
	d := pg_get_functiondef((select oid from pg_proc where proname = 'reembolsar_captura_paypal' and pronamespace = 'public'::regnamespace));
	if position('pase_premium' in d) = 0 then
		d := replace(d, '	if v_lunas > 0 then',
'	-- Reembolso del Pase Premium: se desactiva el Premium (los premios ya reclamados quedan registrados).
	if v_orden.producto like ''pase_premium:%'' then
		update public.pase_progreso set premium = false, actualizado = now()
			where usuario = v_orden.usuario and temporada = substring(v_orden.producto from 14);
		perform public.mp_auditar(''pase_premium_revocado'', v_orden.usuario, v_orden.id, jsonb_build_object(''monto'', p_monto));
	end if;
	if v_lunas > 0 then');
		execute d;
	end if;
end $$;

-- Las órdenes copian el producto del paquete (sin tocar la función que crea la orden).
create or replace function public.ordenes_copiar_producto() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	select producto into new.producto from public.paquetes_luna where id = new.paquete;
	-- Un jugador no puede comprar dos veces el Premium de la misma temporada.
	if new.producto like 'pase_premium:%' and exists (select 1 from public.pase_progreso
			where usuario = new.usuario and temporada = substring(new.producto from 14) and premium) then
		raise exception 'Ya tenés el Pase Premium de esta temporada.';
	end if;
	return new;
end $$;
drop trigger if exists ordenes_producto on public.ordenes_paypal;
create trigger ordenes_producto before insert on public.ordenes_paypal
	for each row execute function public.ordenes_copiar_producto();

-- ---------------------------------------------------------------------------
-- Seguridad
-- ---------------------------------------------------------------------------
alter table public.pase_temporadas enable row level security;
alter table public.pase_recompensas enable row level security;
alter table public.pase_progreso enable row level security;
alter table public.pase_xp_log enable row level security;
alter table public.pase_misiones enable row level security;
alter table public.pase_misiones_progreso enable row level security;
alter table public.pase_reclamos enable row level security;
alter table public.pase_reportes_campania enable row level security;
drop policy if exists pase_temporadas_leer on public.pase_temporadas;
create policy pase_temporadas_leer on public.pase_temporadas for select to authenticated using (true);
drop policy if exists pase_recompensas_leer on public.pase_recompensas;
create policy pase_recompensas_leer on public.pase_recompensas for select to authenticated using (true);
drop policy if exists pase_misiones_leer on public.pase_misiones;
create policy pase_misiones_leer on public.pase_misiones for select to authenticated using (true);
drop policy if exists pase_progreso_leer on public.pase_progreso;
create policy pase_progreso_leer on public.pase_progreso for select to authenticated using (usuario = auth.uid() or public.es_admin());
drop policy if exists pase_reclamos_leer on public.pase_reclamos;
create policy pase_reclamos_leer on public.pase_reclamos for select to authenticated using (usuario = auth.uid() or public.es_admin());
drop policy if exists pase_mprog_leer on public.pase_misiones_progreso;
create policy pase_mprog_leer on public.pase_misiones_progreso for select to authenticated using (usuario = auth.uid());
revoke all on public.pase_temporadas, public.pase_recompensas, public.pase_progreso, public.pase_xp_log, public.pase_misiones,
	public.pase_misiones_progreso, public.pase_reclamos, public.pase_reportes_campania from anon, authenticated;
grant select on public.pase_temporadas, public.pase_recompensas, public.pase_progreso, public.pase_misiones,
	public.pase_misiones_progreso, public.pase_reclamos to authenticated;

revoke all on function public.pase_dar_xp(uuid, int, text), public.pase_evento(uuid, text, int),
	public.pase_entregar(uuid, public.pase_recompensas), public.pase_activar_premium(uuid, text, uuid),
	public.pase_al_terminar_partida(), public.pase_al_jugar_carta(), public.pase_al_intercambiar(),
	public.pase_al_salir_shiny(), public.ordenes_copiar_producto() from public, anon, authenticated;
revoke all on function public.pase_estado(), public.pase_reclamar(int, text), public.pase_reclamar_todo(),
	public.pase_reportar_combate(boolean, int) from public, anon;
grant execute on function public.pase_estado(), public.pase_reclamar(int, text), public.pase_reclamar_todo(),
	public.pase_reportar_combate(boolean, int) to authenticated;

-- =============================================================================
-- Temporada 1 (datos)
-- =============================================================================
-- precio_lunas 9999 y activo = false: no se vende; solo se gana en el Pase.
insert into public.catalogo_sobres (id, nombre, precio_lunas, cartas_por_sobre, pesos, peso_grimorio, prob_shiny, activo, precio_oro)
	values ('sobre_pase_t1', 'Sobre Pase Temporada 1', 9999, 5, '{"0": 45, "1": 32, "2": 17, "3": 6}', 17, 0.02, false, null)
	on conflict (id) do nothing;

insert into public.paquetes_luna (id, nombre, lunas, precio, moneda, activo, orden, producto, etiqueta)
	values ('pase_premium_t1', 'Pase de Batalla Premium · Temporada 1', 0, 12.00, 'USD', false, 900, 'pase_premium:t1', null)
	on conflict (id) do nothing;

insert into public.pase_temporadas (id, nombre, inicio, fin, precio_usd, niveles, xp_base, xp_incremento, paquete_premium, tema, estado)
	values ('t1', 'Temporada 1', '2026-12-06T03:00:00Z', '2027-01-10T03:00:00Z', 12.00, 60, 90, 3, 'pase_premium_t1',
		'{"titulo": "Pase de Batalla", "subtitulo": "Temporada 1", "lema": "Avanzá, desbloqueá recompensas y llevá tu colección al siguiente nivel."}',
		'activa')
	on conflict (id) do nothing;

insert into public.pase_misiones (id, temporada, periodo, evento, objetivo, xp, titulo, descripcion, orden) values
	('t1_d_jugar', 't1', 'diaria', 'combate_jugado', 3, 60, 'Combatiente del día', 'Jugá 3 combates (campaña u online).', 1),
	('t1_d_ganar', 't1', 'diaria', 'combate_ganado', 1, 60, 'Victoria diaria', 'Ganá 1 combate.', 2),
	('t1_d_cartas', 't1', 'diaria', 'carta_jugada', 15, 50, 'Despliegue', 'Colocá 15 personajes en combate.', 3),
	('t1_d_sobre', 't1', 'diaria', 'sobre_abierto', 1, 40, 'Ritual del sobre', 'Abrí 1 sobre.', 4),
	('t1_s_ganar', 't1', 'semanal', 'combate_ganado', 10, 250, 'Conquistador', 'Ganá 10 combates.', 1),
	('t1_s_online', 't1', 'semanal', 'online_jugado', 3, 250, 'Duelista', 'Jugá 3 combates online contra otros jugadores.', 2),
	('t1_s_cartas', 't1', 'semanal', 'carta_jugada', 100, 200, 'Señor de la mesa', 'Colocá 100 personajes en combate.', 3),
	('t1_s_sobres', 't1', 'semanal', 'sobre_abierto', 5, 200, 'Coleccionista', 'Abrí 5 sobres.', 4),
	('t1_s_trueque', 't1', 'semanal', 'intercambio', 1, 150, 'Trueque', 'Completá 1 intercambio con otro jugador.', 5),
	('t1_t_ganar', 't1', 'temporada', 'combate_ganado', 50, 600, 'Leyenda de la temporada', 'Ganá 50 combates.', 1),
	('t1_t_online', 't1', 'temporada', 'online_ganado', 10, 600, 'Campeón del lobby', 'Ganá 10 combates online.', 2),
	('t1_t_campeones', 't1', 'temporada', 'campeon_nuevo', 5, 500, 'Cazador de campeones', 'Vencé a los 5 campeones de la campaña.', 3),
	('t1_t_sobres', 't1', 'temporada', 'sobre_abierto', 30, 500, 'Gran coleccionista', 'Abrí 30 sobres.', 4),
	('t1_t_trueques', 't1', 'temporada', 'intercambio', 5, 400, 'Mercader', 'Completá 5 intercambios.', 5),
	('t1_t_cartas', 't1', 'temporada', 'carta_jugada', 800, 500, 'Estratega', 'Colocá 800 personajes en combate.', 6),
	('t1_t_shiny', 't1', 'temporada', 'shiny', 1, 300, 'Brillo único', 'Conseguí una carta Shiny (cada una existe una sola vez).', 7)
	on conflict (id) do nothing;

insert into public.pase_recompensas (temporada, nivel, linea, tipo, cantidad, sobre, rareza, nombre, descripcion, destacada, valor) values
('t1', 1, 'free', 'oro', 100, null, null, '100 de oro', 'Oro para la tienda: comprá sobres con él.', false, 100),
('t1', 2, 'free', 'oro', 75, null, null, '75 de oro', 'Oro para la tienda: comprá sobres con él.', false, 75),
('t1', 3, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 4, 'free', 'oro', 75, null, null, '75 de oro', 'Oro para la tienda: comprá sobres con él.', false, 75),
('t1', 5, 'free', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 6, 'free', 'oro', 100, null, null, '100 de oro', 'Oro para la tienda: comprá sobres con él.', false, 100),
('t1', 7, 'free', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 8, 'free', 'oro', 100, null, null, '100 de oro', 'Oro para la tienda: comprá sobres con él.', false, 100),
('t1', 9, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 10, 'free', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 11, 'free', 'oro', 125, null, null, '125 de oro', 'Oro para la tienda: comprá sobres con él.', false, 125),
('t1', 12, 'free', 'oro', 125, null, null, '125 de oro', 'Oro para la tienda: comprá sobres con él.', false, 125),
('t1', 13, 'free', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 14, 'free', 'oro', 125, null, null, '125 de oro', 'Oro para la tienda: comprá sobres con él.', false, 125),
('t1', 15, 'free', 'lunas', 1, null, null, '1 Moneda Luna', 'Monedas Luna para tu cuenta.', false, 14),
('t1', 16, 'free', 'oro', 150, null, null, '150 de oro', 'Oro para la tienda: comprá sobres con él.', false, 150),
('t1', 17, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 18, 'free', 'oro', 150, null, null, '150 de oro', 'Oro para la tienda: comprá sobres con él.', false, 150),
('t1', 19, 'free', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 20, 'free', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 21, 'free', 'oro', 150, null, null, '150 de oro', 'Oro para la tienda: comprá sobres con él.', false, 150),
('t1', 22, 'free', 'oro', 175, null, null, '175 de oro', 'Oro para la tienda: comprá sobres con él.', false, 175),
('t1', 23, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 24, 'free', 'oro', 175, null, null, '175 de oro', 'Oro para la tienda: comprá sobres con él.', false, 175),
('t1', 25, 'free', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 26, 'free', 'oro', 175, null, null, '175 de oro', 'Oro para la tienda: comprá sobres con él.', false, 175),
('t1', 27, 'free', 'oro', 200, null, null, '200 de oro', 'Oro para la tienda: comprá sobres con él.', false, 200),
('t1', 28, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 29, 'free', 'oro', 200, null, null, '200 de oro', 'Oro para la tienda: comprá sobres con él.', false, 200),
('t1', 30, 'free', 'sobre', 2, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1 x2', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 900),
('t1', 31, 'free', 'oro', 200, null, null, '200 de oro', 'Oro para la tienda: comprá sobres con él.', false, 200),
('t1', 32, 'free', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 33, 'free', 'oro', 225, null, null, '225 de oro', 'Oro para la tienda: comprá sobres con él.', false, 225),
('t1', 34, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 35, 'free', 'lunas', 2, null, null, '2 Monedas Luna', 'Monedas Luna para tu cuenta.', false, 28),
('t1', 36, 'free', 'oro', 225, null, null, '225 de oro', 'Oro para la tienda: comprá sobres con él.', false, 225),
('t1', 37, 'free', 'oro', 225, null, null, '225 de oro', 'Oro para la tienda: comprá sobres con él.', false, 225),
('t1', 38, 'free', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 39, 'free', 'oro', 250, null, null, '250 de oro', 'Oro para la tienda: comprá sobres con él.', false, 250),
('t1', 40, 'free', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 41, 'free', 'oro', 250, null, null, '250 de oro', 'Oro para la tienda: comprá sobres con él.', false, 250),
('t1', 42, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 43, 'free', 'oro', 250, null, null, '250 de oro', 'Oro para la tienda: comprá sobres con él.', false, 250),
('t1', 44, 'free', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 45, 'free', 'oro', 275, null, null, '275 de oro', 'Oro para la tienda: comprá sobres con él.', false, 275),
('t1', 46, 'free', 'oro', 275, null, null, '275 de oro', 'Oro para la tienda: comprá sobres con él.', false, 275),
('t1', 47, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 48, 'free', 'oro', 275, null, null, '275 de oro', 'Oro para la tienda: comprá sobres con él.', false, 275),
('t1', 49, 'free', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 50, 'free', 'sobre', 2, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1 x2', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 900),
('t1', 51, 'free', 'oro', 300, null, null, '300 de oro', 'Oro para la tienda: comprá sobres con él.', false, 300),
('t1', 52, 'free', 'oro', 300, null, null, '300 de oro', 'Oro para la tienda: comprá sobres con él.', false, 300),
('t1', 53, 'free', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 54, 'free', 'oro', 300, null, null, '300 de oro', 'Oro para la tienda: comprá sobres con él.', false, 300),
('t1', 55, 'free', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 56, 'free', 'oro', 350, null, null, '350 de oro', 'Oro para la tienda: comprá sobres con él.', false, 350),
('t1', 57, 'free', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 58, 'free', 'oro', 350, null, null, '350 de oro', 'Oro para la tienda: comprá sobres con él.', false, 350),
('t1', 59, 'free', 'oro', 400, null, null, '400 de oro', 'Oro para la tienda: comprá sobres con él.', false, 400),
('t1', 60, 'free', 'carta', 1, null, 3, 'Carta legendaria', 'Recompensa final gratuita: una carta legendaria al azar.', true, 800),
('t1', 1, 'premium', 'oro', 300, null, null, '300 de oro', 'Oro para la tienda: comprá sobres con él.', false, 300),
('t1', 2, 'premium', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 3, 'premium', 'oro', 250, null, null, '250 de oro', 'Oro para la tienda: comprá sobres con él.', false, 250),
('t1', 4, 'premium', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 5, 'premium', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 6, 'premium', 'oro', 300, null, null, '300 de oro', 'Oro para la tienda: comprá sobres con él.', false, 300),
('t1', 7, 'premium', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 8, 'premium', 'oro', 300, null, null, '300 de oro', 'Oro para la tienda: comprá sobres con él.', false, 300),
('t1', 9, 'premium', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 10, 'premium', 'lunas', 2, null, null, '2 Monedas Luna', 'Monedas Luna para tu cuenta.', false, 28),
('t1', 11, 'premium', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 12, 'premium', 'oro', 350, null, null, '350 de oro', 'Oro para la tienda: comprá sobres con él.', false, 350),
('t1', 13, 'premium', 'sobre', 1, 'booster_inauguracion', null, 'Sobre Inauguración', '5 cartas de la primera colección de Maledicta.', false, 300),
('t1', 14, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 15, 'premium', 'oro', 400, null, null, '400 de oro', 'Oro para la tienda: comprá sobres con él.', false, 400),
('t1', 16, 'premium', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 17, 'premium', 'oro', 400, null, null, '400 de oro', 'Oro para la tienda: comprá sobres con él.', false, 400),
('t1', 18, 'premium', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 19, 'premium', 'sobre', 2, 'booster_inauguracion', null, 'Sobre Inauguración x2', '5 cartas de la primera colección de Maledicta.', false, 600),
('t1', 20, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 21, 'premium', 'oro', 450, null, null, '450 de oro', 'Oro para la tienda: comprá sobres con él.', false, 450),
('t1', 22, 'premium', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 23, 'premium', 'oro', 450, null, null, '450 de oro', 'Oro para la tienda: comprá sobres con él.', false, 450),
('t1', 24, 'premium', 'lunas', 3, null, null, '3 Monedas Luna', 'Monedas Luna para tu cuenta.', false, 42),
('t1', 25, 'premium', 'carta', 1, null, 3, 'Carta legendaria', 'Una carta legendaria al azar para tu colección.', false, 800),
('t1', 26, 'premium', 'oro', 500, null, null, '500 de oro', 'Oro para la tienda: comprá sobres con él.', false, 500),
('t1', 27, 'premium', 'sobre', 2, 'booster_inauguracion', null, 'Sobre Inauguración x2', '5 cartas de la primera colección de Maledicta.', false, 600),
('t1', 28, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 29, 'premium', 'oro', 500, null, null, '500 de oro', 'Oro para la tienda: comprá sobres con él.', false, 500),
('t1', 30, 'premium', 'sobre', 2, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1 x2', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 900),
('t1', 31, 'premium', 'oro', 500, null, null, '500 de oro', 'Oro para la tienda: comprá sobres con él.', false, 500),
('t1', 32, 'premium', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 33, 'premium', 'sobre', 2, 'booster_inauguracion', null, 'Sobre Inauguración x2', '5 cartas de la primera colección de Maledicta.', false, 600),
('t1', 34, 'premium', 'oro', 550, null, null, '550 de oro', 'Oro para la tienda: comprá sobres con él.', false, 550),
('t1', 35, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 36, 'premium', 'lunas', 3, null, null, '3 Monedas Luna', 'Monedas Luna para tu cuenta.', false, 42),
('t1', 37, 'premium', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 38, 'premium', 'oro', 550, null, null, '550 de oro', 'Oro para la tienda: comprá sobres con él.', false, 550),
('t1', 39, 'premium', 'carta', 1, null, 1, 'Carta rara', 'Una carta rara al azar para tu colección.', false, 120),
('t1', 40, 'premium', 'sobre', 2, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1 x2', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 900),
('t1', 41, 'premium', 'oro', 600, null, null, '600 de oro', 'Oro para la tienda: comprá sobres con él.', false, 600),
('t1', 42, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 43, 'premium', 'sobre', 2, 'booster_inauguracion', null, 'Sobre Inauguración x2', '5 cartas de la primera colección de Maledicta.', false, 600),
('t1', 44, 'premium', 'oro', 600, null, null, '600 de oro', 'Oro para la tienda: comprá sobres con él.', false, 600),
('t1', 45, 'premium', 'carta', 1, null, 3, 'Carta legendaria', 'Una carta legendaria al azar para tu colección.', false, 800),
('t1', 46, 'premium', 'sobre', 1, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 450),
('t1', 47, 'premium', 'oro', 650, null, null, '650 de oro', 'Oro para la tienda: comprá sobres con él.', false, 650),
('t1', 48, 'premium', 'lunas', 3, null, null, '3 Monedas Luna', 'Monedas Luna para tu cuenta.', false, 42),
('t1', 49, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 50, 'premium', 'sobre', 3, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1 x3', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 1350),
('t1', 51, 'premium', 'oro', 700, null, null, '700 de oro', 'Oro para la tienda: comprá sobres con él.', false, 700),
('t1', 52, 'premium', 'sobre', 3, 'booster_inauguracion', null, 'Sobre Inauguración x3', '5 cartas de la primera colección de Maledicta.', false, 900),
('t1', 53, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 54, 'premium', 'oro', 750, null, null, '750 de oro', 'Oro para la tienda: comprá sobres con él.', false, 750),
('t1', 55, 'premium', 'carta', 1, null, 3, 'Carta legendaria', 'Una carta legendaria al azar para tu colección.', false, 800),
('t1', 56, 'premium', 'sobre', 2, 'sobre_pase_t1', null, 'Sobre Pase Temporada 1 x2', 'Sobre especial de la temporada: 5 cartas con más chances de rareza alta.', false, 900),
('t1', 57, 'premium', 'oro', 800, null, null, '800 de oro', 'Oro para la tienda: comprá sobres con él.', false, 800),
('t1', 58, 'premium', 'carta', 1, null, 2, 'Carta épica', 'Una carta épica al azar para tu colección.', false, 300),
('t1', 59, 'premium', 'oro', 1000, null, null, '1000 de oro', 'Oro para la tienda: comprá sobres con él.', false, 1000),
('t1', 60, 'premium', 'lunas', 10, null, null, '10 Monedas Luna', 'Recompensa final de la Temporada 1.', true, 140)
on conflict (temporada, nivel, linea) do nothing;

-- Aplicado después de publicar el filtro de la tienda (cuenta.js no lista productos):
update public.paquetes_luna set activo = true where id = 'pase_premium_t1';
