-- =============================================================================
-- Maledicta TCG · 051: Sistema de logros + Álbum de cartas.
--  · logros_catalogo: 38 logros difíciles en 11 categorías (dificultad 1 a 5).
--  · Todo se calcula en el servidor con los datos reales del jugador (el cliente no
--    puede inventar progreso). Un logro desbloqueado es permanente.
--  · Premios chicos: oro y Sobres Nuevo Ejército (nunca Lunas). Se entregan una sola
--    vez, en la misma transacción que desbloquea el logro.
--  · Metas dinámicas del álbum: si se suben cartas nuevas, la meta crece sola.
--  · "Coleccionista de Cartas": todas las cartas de los sobres en versión normal y
--    Shiny (las de ediciones limitadas no cuentan). Da la medalla del libro.
--  · Se revisa: al abrir el perfil / la web (logros_mios) y cada hora para todos (cron).
-- =============================================================================

create table if not exists public.logros_catalogo (
	id text primary key,
	categoria text not null,
	nombre text not null,
	descripcion text not null,
	metrica text not null,
	meta integer,                       -- null = meta dinámica (ver logros_meta)
	dificultad smallint not null check (dificultad between 1 and 5),
	premio jsonb not null default '{}',
	orden integer not null default 0,
	activo boolean not null default true
);
create table if not exists public.logros_usuario (
	usuario uuid not null references auth.users(id) on delete cascade,
	logro text not null references public.logros_catalogo(id),
	desbloqueado timestamptz not null default now(),
	premio jsonb not null default '{}',
	visto boolean not null default false,
	primary key (usuario, logro)
);
create index if not exists logros_usuario_logro on public.logros_usuario (logro);
alter table public.logros_catalogo enable row level security;
alter table public.logros_usuario enable row level security;
revoke all on public.logros_catalogo, public.logros_usuario from anon, authenticated;
grant select, insert, update on public.logros_catalogo, public.logros_usuario to service_role;

-- premios por dificultad
-- 1: 100 oro · 2: 250 oro · 3: 500 oro · 4: 400 oro + 1 sobre · 5: 800 oro + 2 sobres · Coleccionista: 1500 oro + 3 sobres
insert into public.logros_catalogo (id, categoria, nombre, descripcion, metrica, meta, dificultad, premio, orden) values
	('col_25', 'Colección', 'Aprendiz del Escriba', 'Reuní 25 cartas distintas del álbum.', 'album_normal', 25, 1, '{"oro":100}', 10),
	('col_55', 'Colección', 'Cronista de Reinos', 'Reuní 55 cartas distintas del álbum.', 'album_normal', 55, 2, '{"oro":250}', 11),
	('col_90', 'Colección', 'Guardián de la Biblioteca Prohibida', 'Reuní 90 cartas distintas del álbum.', 'album_normal', 90, 3, '{"oro":500}', 12),
	('col_todas', 'Colección', 'Señor de Todos los Pergaminos', 'Tené todas las cartas del álbum en versión normal.', 'album_normal', null, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 13),
	('leg_todas', 'Colección', 'Corona de las Leyendas', 'Tené todas las cartas Legendarias del álbum.', 'album_legendarias', null, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 14),
	('shiny_1', 'Colección', 'Destello en la Oscuridad', 'Conseguí tu primera carta Shiny.', 'shiny_distintas', 1, 2, '{"oro":250}', 15),
	('shiny_10', 'Colección', 'Ojo de Dragón', 'Reuní 10 cartas Shiny distintas.', 'shiny_distintas', 10, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 16),
	('shiny_30', 'Colección', 'Tesoro del Wyrm Dormido', 'Reuní 30 cartas Shiny distintas.', 'shiny_distintas', 30, 5, '{"oro":800,"sobres":{"sobre_nuevo_ejercito":2}}', 17),
	('primera_luz', 'Colección', 'Primera Luz', 'Sé la primera persona del servidor en encontrar una carta en versión Shiny.', 'primer_shiny', 1, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 18),
	('navidad', 'Colección', 'Espíritu del Solsticio', 'Reuní las 5 cartas de la Edición Navidad.', 'navidad', 5, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 19),
	('coleccionista', 'Colección', 'Coleccionista de Cartas', 'Completá el álbum: todas las cartas de los sobres en versión normal y en versión Shiny.', 'album_figuritas', null, 5, '{"oro":1500,"sobres":{"sobre_nuevo_ejercito":3},"medalla":"coleccionista"}', 1),
	('sobres_100', 'Sobres', 'Rompesellos', 'Abrí 100 sobres.', 'sobres', 100, 2, '{"oro":250}', 20),
	('sobres_500', 'Sobres', 'Saqueador de Criptas', 'Abrí 500 sobres.', 'sobres', 500, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 21),
	('ia_100', 'Contra la IA', 'Azote de Autómatas', 'Ganá 100 batallas contra la Maledict-IA.', 'ia_victorias', 100, 2, '{"oro":250}', 30),
	('ia_500', 'Contra la IA', 'Martillo de los Constructos', 'Ganá 500 batallas contra la Maledict-IA.', 'ia_victorias', 500, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 31),
	('ia_pesadilla', 'Contra la IA', 'Domador de Pesadillas', 'Ganá 25 batallas contra rivales de la Maledict-IA de dificultad 5 o más.', 'ia_alta', 25, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 32),
	('ia_intacto', 'Contra la IA', 'Piel de Acero', 'Ganá 10 batallas contra rivales de la Maledict-IA de dificultad 5 o más sin perder ni un punto de vida.', 'ia_intacto', 10, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 33),
	('online_10', 'Online', 'Espada Mercenaria', 'Ganá 10 combates online contra otros jugadores.', 'online_victorias', 10, 2, '{"oro":250}', 40),
	('online_50', 'Online', 'Señor de la Arena', 'Ganá 50 combates online contra otros jugadores.', 'online_victorias', 50, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 41),
	('medalla_platino', 'Online', 'Escamas de Platino', 'Alcanzá la medalla Platino.', 'medalla', 3, 3, '{"oro":500}', 42),
	('medalla_diamante', 'Online', 'Corazón de Diamante', 'Alcanzá la medalla Diamante.', 'medalla', 4, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 43),
	('medalla_maestro', 'Online', 'Archimago de la Guerra', 'Alcanzá la medalla Maestro.', 'medalla', 5, 5, '{"oro":800,"sobres":{"sobre_nuevo_ejercito":2}}', 44),
	('campania_jefes', 'Campaña', 'Matajefes', 'Vencé a todos los jefes de la campaña.', 'campania_jefes', null, 2, '{"oro":250}', 50),
	('campania_100', 'Campaña', 'Conquistador Incansable', 'Sumá 100 victorias en la campaña.', 'campania_victorias', 100, 3, '{"oro":500}', 51),
	('kaiser_1', 'Kaiser el Liche', 'Rompecoronas', 'Derrotá a Kaiser el Liche en la Resurrección del Liche.', 'kaiser_victorias', 1, 3, '{"oro":500}', 60),
	('kaiser_10', 'Kaiser el Liche', 'Pesadilla del Liche', 'Derrotá a Kaiser el Liche 10 veces.', 'kaiser_victorias', 10, 5, '{"oro":800,"sobres":{"sobre_nuevo_ejercito":2}}', 61),
	('kaiser_duo', 'Kaiser el Liche', 'Hermanos de Acero', 'Derrotá a Kaiser el Liche siendo solo 2 jugadores.', 'kaiser_duo', 1, 5, '{"oro":800,"sobres":{"sobre_nuevo_ejercito":2}}', 62),
	('kaiser_d20', 'Kaiser el Liche', 'Favor de los Dioses', 'Sacá un 20 en la Tirada del Destino después de vencer a Kaiser.', 'kaiser_d20', 1, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 63),
	('kaiser_dano', 'Kaiser el Liche', 'Mil Tajos', 'Hacele 50.000 de daño en total a Kaiser el Liche.', 'kaiser_dano', 50000, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 64),
	('evo_10', 'Evolución', 'Alquimista de Almas', 'Evolucioná 10 cartas.', 'evoluciones', 10, 2, '{"oro":250}', 70),
	('evo_leg', 'Evolución', 'Forja de Leyendas', 'Evolucioná una carta hasta Legendaria.', 'evo_legendaria', 1, 3, '{"oro":500}', 71),
	('trade_25', 'Comercio', 'Mercader de Caravanas', 'Completá 25 intercambios con otros jugadores.', 'intercambios', 25, 3, '{"oro":500}', 80),
	('torneo_1', 'Torneos', 'Campeón del Coliseo', 'Ganá un torneo.', 'torneos', 1, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 90),
	('torneo_3', 'Torneos', 'Tirano del Coliseo', 'Ganá 3 torneos.', 'torneos', 3, 5, '{"oro":800,"sobres":{"sobre_nuevo_ejercito":2}}', 91),
	('pase_60', 'Pase de Batalla', 'Sendero Completo', 'Reclamá el nivel 60 de un Pase de Batalla.', 'pase_nivel', 60, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 100),
	('oro_10k', 'Riquezas', 'Botín de Dragón', 'Ganá 10.000 de oro combatiendo (IA, campaña, Kaiser y torneos).', 'oro_combate', 10000, 4, '{"oro":400,"sobres":{"sobre_nuevo_ejercito":1}}', 110),
	('logros_15', 'Leyenda', 'Portador de Runas', 'Desbloqueá 15 logros.', 'logros', 15, 3, '{"oro":500}', 120),
	('leyenda', 'Leyenda', 'Leyenda de Maledicta', 'Desbloqueá 30 logros.', 'logros', 30, 5, '{"oro":800,"sobres":{"sobre_nuevo_ejercito":2}}', 121)
on conflict (id) do update set categoria = excluded.categoria, nombre = excluded.nombre, descripcion = excluded.descripcion,
	metrica = excluded.metrica, meta = excluded.meta, dificultad = excluded.dificultad, premio = excluded.premio, orden = excluded.orden, activo = true;

-- ---------------------------------------------------------------- métricas
create or replace function public.logros_metricas(p_uid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	with alb as (select id, rareza, shiny_posible from catalogo_cartas where activa and edicion is null),
	mias as (select distinct carta_id, shiny from cartas_online where dueno = p_uid)
	select jsonb_build_object(
		'album_normal', (select count(*) from alb where exists (select 1 from mias m where m.carta_id = alb.id)),
		'album_shiny', (select count(*) from alb where alb.shiny_posible and exists (select 1 from mias m where m.carta_id = alb.id and m.shiny)),
		'album_legendarias', (select count(*) from alb where alb.rareza = 3 and exists (select 1 from mias m where m.carta_id = alb.id)),
		'shiny_distintas', (select count(distinct carta_id) from mias where shiny),
		'primer_shiny', (select count(*) from shinys_registro where primer_dueno = p_uid),
		'navidad', (select count(distinct m.carta_id) from mias m join catalogo_cartas c on c.id = m.carta_id where c.edicion = 'navidad'),
		'sobres', (select count(*) from mp_auditoria where tipo = 'abrir_sobre' and usuario = p_uid),
		'ia_victorias', (select count(*) from pve_partidas where usuario = p_uid and resultado = 'victoria' and not prueba),
		'ia_alta', (select count(*) from pve_partidas where usuario = p_uid and resultado = 'victoria' and not prueba and dificultad >= 5),
		'ia_intacto', (select count(*) from pve_partidas where usuario = p_uid and resultado = 'victoria' and not prueba and dificultad >= 5
			and coalesce((stats ->> 'vida_perdida')::int, 1) = 0),
		'online_victorias', (select count(*) from partidas where ganador = p_uid and estado = 'finalizada'),
		'medalla', (select coalesce(max(mejor_medalla), -1) from pve_rangos where usuario = p_uid),
		'campania_jefes', (select count(distinct v.enemigo) from campania_victorias v join campania_enemigos e on e.id = v.enemigo and e.activo
			where v.usuario = p_uid and v.victorias > 0),
		'campania_victorias', (select coalesce(sum(victorias), 0) from campania_victorias where usuario = p_uid),
		'kaiser_victorias', (select count(*) from raid_participantes p join raid_incursiones i on i.id = p.incursion
			where p.usuario = p_uid and p.jugo and i.estado = 'victoria'),
		'kaiser_duo', (select count(*) from raid_participantes p join raid_incursiones i on i.id = p.incursion
			where p.usuario = p_uid and p.jugo and i.estado = 'victoria' and i.jugadores = 2),
		'kaiser_d20', (select count(*) from raid_premios where usuario = p_uid and d20 = 20),
		'kaiser_dano', (select coalesce(sum(p.dano), 0) from raid_participantes p where p.usuario = p_uid and p.jugo),
		'evoluciones', (select count(*) from evoluciones where usuario = p_uid and not coalesce(restituida, false)),
		'evo_legendaria', (select count(*) from evoluciones where usuario = p_uid and hasta >= 3 and not coalesce(restituida, false)),
		'intercambios', (select count(*) from intercambios where estado = 'completado' and p_uid in (jugador_a, jugador_b)),
		'torneos', (select count(*) from torneos where campeon = p_uid),
		'pase_nivel', (select coalesce(max(nivel), 0) from pase_reclamos where usuario = p_uid),
		'oro_combate', (select coalesce(sum(cantidad), 0) from movimientos_oro where usuario = p_uid and cantidad > 0
			and (tipo in ('pve', 'campania', 'raid') or (tipo like 'torneo%' and tipo not in ('torneo_inscripcion', 'torneo_devolucion')))),
		'logros', (select count(*) from logros_usuario where usuario = p_uid)
	)
$$;
revoke all on function public.logros_metricas(uuid) from public, anon, authenticated;

-- Metas dinámicas (crecen solas cuando se suben cartas o jefes nuevos).
create or replace function public.logros_metas_dinamicas() returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object(
		'album_normal', (select count(*) from catalogo_cartas where activa and edicion is null),
		'album_legendarias', (select count(*) from catalogo_cartas where activa and edicion is null and rareza = 3),
		'album_figuritas', (select count(*) + count(*) filter (where shiny_posible) from catalogo_cartas where activa and edicion is null),
		'campania_jefes', (select count(*) from campania_enemigos where activo))
$$;
revoke all on function public.logros_metas_dinamicas() from public, anon, authenticated;

-- ---------------------------------------------------------------- evaluar y premiar
create or replace function public.logros_evaluar(p_uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m jsonb; d jsonb; l record; v_valor bigint; v_meta bigint; v_nuevos jsonb := '[]'; k text; v_ins int; v_vuelta int;
begin
	if p_uid is null then return '[]'; end if;
	perform pg_advisory_xact_lock(hashtext('logros:' || p_uid::text));
	d := logros_metas_dinamicas();
	-- dos vueltas: los logros de "desbloqueá N logros" dependen de los de la primera
	for v_vuelta in 1 .. 2 loop
		m := logros_metricas(p_uid);
		m := m || jsonb_build_object('album_figuritas', (m ->> 'album_normal')::int + (m ->> 'album_shiny')::int);
		for l in select c.* from logros_catalogo c where c.activo
				and not exists (select 1 from logros_usuario u where u.usuario = p_uid and u.logro = c.id) order by c.orden loop
			v_valor := coalesce((m ->> l.metrica)::bigint, 0);
			v_meta := coalesce(l.meta, (d ->> l.metrica)::bigint);
			if v_meta is null or v_meta <= 0 or v_valor < v_meta then continue; end if;
			insert into logros_usuario (usuario, logro, premio) values (p_uid, l.id, l.premio) on conflict do nothing;
			get diagnostics v_ins = row_count;
			if v_ins = 0 then continue; end if;
			if coalesce((l.premio ->> 'oro')::int, 0) > 0 then
				perform oro_mover(p_uid, (l.premio ->> 'oro')::bigint, 'logro', 'Logro: ' || l.nombre, 'logro:' || l.id);
			end if;
			for k in select jsonb_object_keys(coalesce(l.premio -> 'sobres', '{}')) loop
				insert into sobres_online (usuario, sobre, cantidad) values (p_uid, k, (l.premio -> 'sobres' ->> k)::int)
					on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
			end loop;
			perform mp_auditar('logro', p_uid, null, jsonb_build_object('logro', l.id, 'premio', l.premio));
			v_nuevos := v_nuevos || jsonb_build_array(l.id);
		end loop;
	end loop;
	return v_nuevos;
end $$;
revoke all on function public.logros_evaluar(uuid) from public, anon, authenticated;

create or replace function public.logros_evaluar_todos() returns integer
language plpgsql security definer set search_path = public as $$
declare u uuid; n int := 0;
begin
	for u in select usuario from colecciones_online loop
		begin
			n := n + jsonb_array_length(logros_evaluar(u));
		exception when others then
			insert into mp_errores (usuario, contexto, mensaje) values (u, 'logros_evaluar_todos', sqlerrm);
		end;
	end loop;
	return n;
end $$;
revoke all on function public.logros_evaluar_todos() from public, anon, authenticated;

-- ---------------------------------------------------------------- lectura para el juego y la web
-- Los míos: evalúa, devuelve todos con progreso y los nuevos sin ver (y los marca vistos si se pide).
create or replace function public.logros_mios(p_marcar_vistos boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); m jsonb; d jsonb; v_lista jsonb; v_sin_ver jsonb;
begin
	if u is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform logros_evaluar(u);
	m := logros_metricas(u);
	m := m || jsonb_build_object('album_figuritas', (m ->> 'album_normal')::int + (m ->> 'album_shiny')::int);
	d := logros_metas_dinamicas();
	select coalesce(jsonb_agg(jsonb_build_object(
		'id', c.id, 'categoria', c.categoria, 'nombre', c.nombre, 'descripcion', c.descripcion, 'dificultad', c.dificultad,
		'premio', c.premio, 'valor', least(coalesce((m ->> c.metrica)::bigint, 0), coalesce(c.meta, (d ->> c.metrica)::bigint)),
		'meta', coalesce(c.meta, (d ->> c.metrica)::bigint), 'desbloqueado', lu.desbloqueado) order by c.orden), '[]')
		into v_lista
		from logros_catalogo c left join logros_usuario lu on lu.usuario = u and lu.logro = c.id where c.activo;
	select coalesce(jsonb_agg(lu.logro order by lu.desbloqueado), '[]') into v_sin_ver from logros_usuario lu where lu.usuario = u and not lu.visto;
	if p_marcar_vistos then update logros_usuario set visto = true where usuario = u and not visto; end if;
	return jsonb_build_object('logros', v_lista, 'sin_ver', v_sin_ver,
		'desbloqueados', (select count(*) from logros_usuario where usuario = u),
		'total', (select count(*) from logros_catalogo where activo),
		'coleccionista', exists (select 1 from logros_usuario where usuario = u and logro = 'coleccionista'));
end $$;
revoke all on function public.logros_mios(boolean) from public, anon;
grant execute on function public.logros_mios(boolean) to authenticated;

-- Los de otro jugador (perfil público): solo los desbloqueados, sin evaluar ni premiar.
create or replace function public.logros_de(p_usuario uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object(
		'nombre', (select coalesce(nullif(nombre_perfil, ''), nombre) from perfiles where id = p_usuario),
		'logros', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'categoria', c.categoria, 'nombre', c.nombre,
			'descripcion', c.descripcion, 'dificultad', c.dificultad, 'desbloqueado', lu.desbloqueado) order by c.orden)
			from logros_usuario lu join logros_catalogo c on c.id = lu.logro where lu.usuario = p_usuario), '[]'),
		'total', (select count(*) from logros_catalogo where activo),
		'coleccionista', exists (select 1 from logros_usuario where usuario = p_usuario and logro = 'coleccionista'))
$$;
revoke all on function public.logros_de(uuid) from public;
grant execute on function public.logros_de(uuid) to anon, authenticated;

-- Insignias para listas (lobby): cuántos logros tiene cada uno y si es Coleccionista.
create or replace function public.logros_insignias() returns jsonb
language sql stable security definer set search_path = public as $$
	select coalesce(jsonb_agg(jsonb_build_object('usuario', usuario, 'logros', n, 'coleccionista', col)), '[]')
	from (select usuario, count(*) n, bool_or(logro = 'coleccionista') col from logros_usuario group by usuario) z
$$;
revoke all on function public.logros_insignias() from public;
grant execute on function public.logros_insignias() to anon, authenticated;

-- Álbum propio: todas las cartas del juego con cuántas tengo de cada versión.
create or replace function public.album_mio() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
	if u is null then raise exception 'Tenés que iniciar sesión.'; end if;
	return jsonb_build_object(
		'cartas', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'nombre', c.nombre, 'rareza', c.rareza, 'tipo', c.tipo,
			'edicion', c.edicion, 'shiny_posible', c.shiny_posible,
			'normal', (select count(*) from cartas_online o where o.dueno = u and o.carta_id = c.id and not o.shiny),
			'shiny', (select count(*) from cartas_online o where o.dueno = u and o.carta_id = c.id and o.shiny))
			order by c.edicion nulls first, c.tipo, c.rareza, c.nombre) from catalogo_cartas c where c.activa), '[]'),
		'ediciones', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nombre', nombre)) from ediciones_especiales), '[]'),
		'nombre', (select coalesce(nullif(nombre_perfil, ''), nombre) from perfiles where id = u));
end $$;
revoke all on function public.album_mio() from public, anon;
grant execute on function public.album_mio() to authenticated;

-- Revisión automática cada hora (minuto 23).
do $$ begin
	perform cron.unschedule('logros_evaluar') where exists (select 1 from cron.job where jobname = 'logros_evaluar');
	perform cron.schedule('logros_evaluar', '23 * * * *', 'select public.logros_evaluar_todos()');
end $$;
