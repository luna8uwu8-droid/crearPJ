-- =============================================================================
-- Maledicta TCG · Medallas PvE: evaluación automática con rate + actividad (07/12/2026)
--
-- Revisión del sistema anterior:
--  * La evaluación solo pasaba cuando el jugador abría la pantalla de bots: si no
--    entraba, su medalla nunca se evaluaba.
--  * Si entraba tarde, las partidas jugadas entre la fecha de evaluación y el
--    momento en que entraba no contaban en ningún período (se perdían).
--  * Solo contaba el rate: la actividad no sumaba ni restaba.
--
-- Ahora:
--  * Un trabajo del servidor (pg_cron, cada 10 min) evalúa a todos los jugadores
--    cuya evaluación venció, aunque no entren. Al abrir la pantalla también se evalúa.
--  * Los períodos quedan encadenados (cada uno empieza donde terminó el anterior):
--    ninguna partida se pierde. Si pasaron varios períodos, se evalúa cada uno.
--  * AVANCE = RATE (victorias / partidas) + ACTIVIDAD:
--      - cada partida por encima del mínimo suma +2 % (hasta +20 %);
--      - cada partida que falte para el mínimo resta 10 %.
--    Con avance >= 60 % (y el mínimo de partidas jugado) se asciende; con avance
--    <= 40 % se desciende (no baja de Bronce). Un período sin jugar resta 50 %:
--    la inactividad hace bajar una medalla.
-- =============================================================================

insert into public.mp_config (clave, valor) values
	('pve_rango_bono_partida', '2'::jsonb), ('pve_rango_bono_max', '20'::jsonb), ('pve_rango_penal_falta', '10'::jsonb)
	on conflict (clave) do nothing;

alter table public.pve_rangos_historial add column if not exists actividad int not null default 0;
alter table public.pve_rangos_historial add column if not exists avance int not null default 0;

-- Cuentas de un período: rate, actividad y avance.
create or replace function public.pve_avance(p_partidas int, p_victorias int) returns jsonb
language sql stable set search_path = public as $$
	with c as (
		select coalesce(public.mp_cfg('pve_rango_min_partidas'), 5) mn,
			coalesce(public.mp_cfg('pve_rango_bono_partida'), 2) bono,
			coalesce(public.mp_cfg('pve_rango_bono_max'), 20) bono_max,
			coalesce(public.mp_cfg('pve_rango_penal_falta'), 10) penal
	), x as (
		select case when p_partidas = 0 then 0 else round(100.0 * p_victorias / p_partidas)::int end rate,
			case when p_partidas >= c.mn then least((p_partidas - c.mn) * c.bono, c.bono_max)
				else -(c.mn - p_partidas) * c.penal end actividad
		from c
	)
	select jsonb_build_object('rate', rate, 'actividad', actividad, 'avance', rate + actividad) from x
$$;

create or replace function public.pve_rango(p_usuario uuid) returns public.pve_rangos
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos; v_dias int := coalesce(public.mp_cfg('pve_rango_dias'), 3);
	v_min int := coalesce(public.mp_cfg('pve_rango_min_partidas'), 5);
	v_sube int := coalesce(public.mp_cfg('pve_rango_ascenso'), 60);
	v_baja int := coalesce(public.mp_cfg('pve_rango_descenso'), 40);
	v_n int; v_g int; a jsonb; v_avance int; v_nueva int; v_fin timestamptz; v_vueltas int := 0;
begin
	insert into public.pve_rangos (usuario, proxima_evaluacion) values (p_usuario, now() + make_interval(days => v_dias))
		on conflict do nothing;
	select * into r from public.pve_rangos where usuario = p_usuario for update;
	-- Evalúa cada período vencido, en orden (como mucho 30 seguidos).
	while now() >= r.proxima_evaluacion and v_vueltas < 30 loop
		v_vueltas := v_vueltas + 1;
		v_fin := r.proxima_evaluacion;
		select count(*), count(*) filter (where resultado = 'victoria') into v_n, v_g
			from public.pve_partidas where usuario = p_usuario and estado = 'finalizada' and not prueba
			and finalizada >= r.periodo_inicio and finalizada < v_fin;
		a := public.pve_avance(v_n, v_g);
		v_avance := (a ->> 'avance')::int;
		v_nueva := r.medalla;
		if v_n >= v_min and v_avance >= v_sube then
			v_nueva := least(r.medalla + 1, 5);
		elsif v_avance <= v_baja then
			v_nueva := greatest(r.medalla - 1, 0);
		end if;
		insert into public.pve_rangos_historial (usuario, antes, despues, partidas, victorias, rate, actividad, avance)
			values (p_usuario, r.medalla, v_nueva, v_n, v_g, (a ->> 'rate')::int, (a ->> 'actividad')::int, v_avance);
		update public.pve_rangos set medalla = v_nueva, mejor_medalla = greatest(mejor_medalla, v_nueva),
			periodo_inicio = v_fin, proxima_evaluacion = v_fin + make_interval(days => v_dias), actualizado = now()
			where usuario = p_usuario returning * into r;
	end loop;
	-- Si estuvo inactivo muchísimo tiempo, el próximo período arranca ahora.
	if now() >= r.proxima_evaluacion then
		update public.pve_rangos set periodo_inicio = now(), proxima_evaluacion = now() + make_interval(days => v_dias)
			where usuario = p_usuario returning * into r;
	end if;
	return r;
end $$;
revoke all on function public.pve_rango(uuid) from public, anon, authenticated;

-- Evaluación automática de todos los jugadores con la evaluación vencida.
create or replace function public.pve_evaluar_rangos() returns int
language plpgsql security definer set search_path = public as $$
declare u uuid; n int := 0;
begin
	for u in select usuario from public.pve_rangos where proxima_evaluacion <= now() loop
		perform public.pve_rango(u);
		n := n + 1;
	end loop;
	return n;
end $$;
revoke all on function public.pve_evaluar_rangos() from public, anon, authenticated;

do $$
begin
	perform cron.unschedule('pve_evaluar_rangos') where exists (select 1 from cron.job where jobname = 'pve_evaluar_rangos');
	perform cron.schedule('pve_evaluar_rangos', '*/10 * * * *', 'select public.pve_evaluar_rangos()');
end $$;

create or replace function public.pve_rango_info(p_usuario uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos := public.pve_rango(p_usuario); v_n int; v_g int; ult public.pve_rangos_historial; a jsonb;
begin
	select count(*), count(*) filter (where resultado = 'victoria') into v_n, v_g
		from public.pve_partidas where usuario = p_usuario and estado = 'finalizada' and not prueba and finalizada >= r.periodo_inicio;
	a := public.pve_avance(v_n, v_g);
	select * into ult from public.pve_rangos_historial where usuario = p_usuario order by id desc limit 1;
	return jsonb_build_object(
		'medalla', r.medalla, 'nombre', public.pve_medalla_nombre(r.medalla),
		'mejor', r.mejor_medalla, 'mejor_nombre', public.pve_medalla_nombre(r.mejor_medalla),
		'periodo_partidas', v_n, 'periodo_victorias', v_g,
		'rate', (a ->> 'rate')::int, 'actividad', (a ->> 'actividad')::int, 'avance', (a ->> 'avance')::int,
		'proxima_evaluacion', r.proxima_evaluacion, 'ahora', now(),
		'min_partidas', coalesce(public.mp_cfg('pve_rango_min_partidas'), 5),
		'ascenso', coalesce(public.mp_cfg('pve_rango_ascenso'), 60),
		'descenso', coalesce(public.mp_cfg('pve_rango_descenso'), 40),
		'bono_partida', coalesce(public.mp_cfg('pve_rango_bono_partida'), 2),
		'bono_max', coalesce(public.mp_cfg('pve_rango_bono_max'), 20),
		'penal_falta', coalesce(public.mp_cfg('pve_rango_penal_falta'), 10),
		'ultimo_cambio', case when ult.id is null then null else jsonb_build_object('id', ult.id, 'antes', ult.antes, 'despues', ult.despues,
			'antes_nombre', public.pve_medalla_nombre(ult.antes), 'despues_nombre', public.pve_medalla_nombre(ult.despues),
			'rate', ult.rate, 'actividad', ult.actividad, 'avance', ult.avance, 'partidas', ult.partidas, 'fecha', ult.creado) end);
end $$;
