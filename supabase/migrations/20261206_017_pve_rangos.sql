-- =============================================================================
-- Combate contra bots · RANGOS (medallas de entrenamiento)
--
-- Medallas: 0 Bronce · 1 Plata · 2 Oro · 3 Platino · 4 Diamante · 5 Maestro.
-- Todos empiezan en Bronce. Cada 3 días se evalúa el "rate" (porcentaje de
-- victorias) de las partidas contra bots de ese período:
--   · 5 partidas o más y rate >= 60 %  → asciende una medalla.
--   · 5 partidas o más y rate <= 40 %  → desciende una medalla (nunca por debajo de Bronce).
--   · Si no, se mantiene.
-- Cuanto más alta la medalla, más difíciles los bots (Plata ya no enfrenta bots fáciles).
-- La evaluación la hace el servidor (perezosa: al consultar o jugar).
-- =============================================================================
insert into public.mp_config (clave, valor, descripcion) values
	('pve_rango_dias', '3', 'Días entre evaluaciones de medalla (combate contra bots)'),
	('pve_rango_min_partidas', '5', 'Partidas mínimas en el período para ascender o descender'),
	('pve_rango_ascenso', '60', 'Rate (% de victorias) para ascender'),
	('pve_rango_descenso', '40', 'Rate (% de victorias) para descender o menos')
on conflict (clave) do nothing;

create table if not exists public.pve_rangos (
	usuario uuid primary key references auth.users (id) on delete cascade,
	medalla smallint not null default 0 check (medalla between 0 and 5),
	mejor_medalla smallint not null default 0,
	periodo_inicio timestamptz not null default now(),
	proxima_evaluacion timestamptz not null,
	actualizado timestamptz not null default now()
);
create table if not exists public.pve_rangos_historial (
	id bigserial primary key,
	usuario uuid not null references auth.users (id) on delete cascade,
	antes smallint not null,
	despues smallint not null,
	partidas int not null,
	victorias int not null,
	rate int not null,
	creado timestamptz not null default now()
);

-- Medalla pública (se ve en el lobby y en el perfil online): cualquiera con sesión la lee.
alter table public.pve_rangos enable row level security;
alter table public.pve_rangos_historial enable row level security;
drop policy if exists pve_rangos_leer on public.pve_rangos;
create policy pve_rangos_leer on public.pve_rangos for select to authenticated using (true);
drop policy if exists pve_rangos_hist_leer on public.pve_rangos_historial;
create policy pve_rangos_hist_leer on public.pve_rangos_historial for select to authenticated using (usuario = auth.uid());
revoke all on public.pve_rangos, public.pve_rangos_historial from anon, authenticated;
grant select on public.pve_rangos, public.pve_rangos_historial to authenticated;
grant select, insert, update on public.pve_rangos, public.pve_rangos_historial to service_role;

create or replace function public.pve_medalla_nombre(p int) returns text
language sql immutable as $$
	select (array['Bronce', 'Plata', 'Oro', 'Platino', 'Diamante', 'Maestro'])[least(greatest(p, 0), 5) + 1]
$$;

-- Dificultades de bot posibles según la medalla.
create or replace function public.pve_dificultades_de(p_medalla int) returns int[]
language sql immutable as $$
	select case least(greatest(p_medalla, 0), 5)
		when 0 then array[1, 2, 3]
		when 1 then array[3, 4]          -- Plata: sin bots fáciles
		when 2 then array[3, 4, 5]
		when 3 then array[4, 5]
		when 4 then array[4, 5, 5]       -- Diamante: más Expertos
		else array[5] end
$$;

-- Evalúa (si toca) y devuelve el rango del jugador.
create or replace function public.pve_rango(p_usuario uuid) returns public.pve_rangos
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos; v_dias int := coalesce(public.mp_cfg('pve_rango_dias'), 3);
	v_min int := coalesce(public.mp_cfg('pve_rango_min_partidas'), 5); v_n int; v_g int; v_rate int; v_nueva int;
begin
	insert into public.pve_rangos (usuario, proxima_evaluacion) values (p_usuario, now() + make_interval(days => v_dias))
		on conflict do nothing;
	select * into r from public.pve_rangos where usuario = p_usuario for update;
	if now() >= r.proxima_evaluacion then
		select count(*), count(*) filter (where resultado = 'victoria') into v_n, v_g
			from public.pve_partidas where usuario = p_usuario and estado = 'finalizada' and not prueba
			and finalizada >= r.periodo_inicio and finalizada < r.proxima_evaluacion;
		v_rate := case when v_n = 0 then 0 else round(100.0 * v_g / v_n) end;
		v_nueva := r.medalla;
		if v_n >= v_min and v_rate >= coalesce(public.mp_cfg('pve_rango_ascenso'), 60) then v_nueva := least(r.medalla + 1, 5);
		elsif v_n >= v_min and v_rate <= coalesce(public.mp_cfg('pve_rango_descenso'), 40) then v_nueva := greatest(r.medalla - 1, 0);
		end if;
		insert into public.pve_rangos_historial (usuario, antes, despues, partidas, victorias, rate)
			values (p_usuario, r.medalla, v_nueva, v_n, v_g, v_rate);
		-- El período siguiente arranca ahora (si pasaron varios períodos sin jugar, no se acumulan).
		update public.pve_rangos set medalla = v_nueva, mejor_medalla = greatest(mejor_medalla, v_nueva),
			periodo_inicio = now(), proxima_evaluacion = now() + make_interval(days => v_dias), actualizado = now()
			where usuario = p_usuario returning * into r;
	end if;
	return r;
end $$;

-- Datos del rango para mostrar (medalla, rate del período y cuándo se evalúa).
create or replace function public.pve_rango_info(p_usuario uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos := public.pve_rango(p_usuario); v_n int; v_g int; ult public.pve_rangos_historial;
begin
	select count(*), count(*) filter (where resultado = 'victoria') into v_n, v_g
		from public.pve_partidas where usuario = p_usuario and estado = 'finalizada' and not prueba and finalizada >= r.periodo_inicio;
	select * into ult from public.pve_rangos_historial where usuario = p_usuario order by id desc limit 1;
	return jsonb_build_object(
		'medalla', r.medalla, 'nombre', public.pve_medalla_nombre(r.medalla),
		'mejor', r.mejor_medalla, 'mejor_nombre', public.pve_medalla_nombre(r.mejor_medalla),
		'periodo_partidas', v_n, 'periodo_victorias', v_g,
		'rate', case when v_n = 0 then 0 else round(100.0 * v_g / v_n) end,
		'proxima_evaluacion', r.proxima_evaluacion, 'ahora', now(),
		'min_partidas', coalesce(public.mp_cfg('pve_rango_min_partidas'), 5),
		'ascenso', coalesce(public.mp_cfg('pve_rango_ascenso'), 60),
		'descenso', coalesce(public.mp_cfg('pve_rango_descenso'), 40),
		'ultimo_cambio', case when ult.id is null then null else jsonb_build_object('antes', ult.antes, 'despues', ult.despues,
			'antes_nombre', public.pve_medalla_nombre(ult.antes), 'despues_nombre', public.pve_medalla_nombre(ult.despues),
			'rate', ult.rate, 'partidas', ult.partidas, 'fecha', ult.creado) end);
end $$;

revoke all on function public.pve_rango(uuid), public.pve_rango_info(uuid), public.pve_dificultades_de(int)
	from public, anon, authenticated;

-- pve_crear: el bot sale de las dificultades que corresponden a la medalla.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.pve_crear(integer,integer)'::regprocedure);
	if position('pve_dificultades_de' in d) = 0 then
		d := replace(d, 'order by random() limit 1;   -- dificultad siempre aleatoria (p_dificultad se ignora)',
			'and dificultad = any (public.pve_dificultades_de((public.pve_rango(v_uid)).medalla))
		order by random() limit 1;   -- aleatoria dentro de las dificultades de su medalla (p_dificultad se ignora)');
		execute d;
	end if;
	-- La dificultad deja de mostrarse al jugador.
	d := pg_get_functiondef('public.pve_crear(integer,integer)'::regprocedure);
	d := replace(d, 'return jsonb_build_object(''partida'', v_id, ''nombre_bot'', b.nombre, ''dificultad'', b.dificultad, ''prueba'', v_prueba);',
		'return jsonb_build_object(''partida'', v_id, ''nombre_bot'', b.nombre, ''prueba'', v_prueba);');
	execute d;
	-- pve_acceso y pve_estadisticas devuelven el rango.
	d := pg_get_functiondef('public.pve_acceso()'::regprocedure);
	if position('pve_rango_info' in d) = 0 then
		d := replace(d, '''partida_abierta'', v_abierta,', '''partida_abierta'', v_abierta, ''rango'', public.pve_rango_info(v_uid),');
		d := replace(d, 'jsonb_build_object(''id'', id, ''nombre_bot'', nombre_bot, ''dificultad'', dificultad, ''estado'', estado)',
			'jsonb_build_object(''id'', id, ''nombre_bot'', nombre_bot, ''estado'', estado)');
		execute d;
	end if;
	d := pg_get_functiondef('public.pve_estadisticas()'::regprocedure);
	if position('pve_rango_info' in d) = 0 then
		d := replace(d, '''racha'', v_actual, ''mejor_racha'', v_mejor,', '''racha'', v_actual, ''mejor_racha'', v_mejor, ''rango'', public.pve_rango_info(v_uid),');
		d := replace(d, 'select finalizada fecha, resultado, dificultad, nombre_bot, oro_delta,', 'select finalizada fecha, resultado, nombre_bot, oro_delta,');
		execute d;
	end if;
end $$;
