-- 039 · Unranked y reglas de Top 10 / Top 15
-- Reglas nuevas (Staff, 13/12/2026):
--   1) Los jugadores nuevos empiezan en "Unranked" (medalla -1) y desde ahí ascienden a Bronce.
--      Los jugadores que ya existían conservan su medalla.
--   2) Desde Oro en adelante, para ASCENDER hay que estar sí o sí en el top 10 de tu medalla
--      (además de cumplir el avance de siempre). Fuera del top 10 no se asciende.
--   3) Quien esté por debajo del top 15 de su medalla DESCIENDE un rango en su evaluación
--      (Bronce por debajo del top 15 baja a Unranked). Unranked es el piso.
-- El puesto es el mismo que muestra el Salón de las Medallas: puntos en décimas
-- (victoria online/Ranked +15, VS bot Ranked +10, VS Maledict-IA +5 solo debajo de Oro, derrota -3),
-- desempate: menos derrotas, más partidas. Quien no jugó ninguna partida queda detrás de los que sí.

-- ---------------------------------------------------------------- 1) Unranked = -1
alter table public.pve_rangos drop constraint if exists pve_rangos_medalla_check;
alter table public.pve_rangos add constraint pve_rangos_medalla_check check (medalla between -1 and 5);
alter table public.torneos drop constraint if exists torneos_medalla_check;
alter table public.torneos add constraint torneos_medalla_check check (medalla between -1 and 5);

-- Jugadores que ya habían jugado pero no tenían fila: conservan Bronce (no son "nuevos").
insert into public.pve_rangos (usuario, medalla, mejor_medalla, proxima_evaluacion)
select x.usuario, 0, 0, now() + make_interval(days => coalesce(public.mp_cfg('pve_rango_dias'), 3))
from (select usuario from public.pve_partidas where estado = 'finalizada' and not prueba
      union select jugador_a from public.partidas union select jugador_b from public.partidas) x
join public.perfiles pf on pf.id = x.usuario
where x.usuario is not null and not exists (select 1 from public.pve_rangos r where r.usuario = x.usuario)
on conflict do nothing;

alter table public.pve_rangos alter column medalla set default -1;
alter table public.pve_rangos alter column mejor_medalla set default -1;

alter table public.pve_rangos_historial add column if not exists posicion int;
alter table public.pve_rangos_historial add column if not exists motivo text;

insert into public.mp_config (clave, valor) values ('rango_top_ascenso', '10'::jsonb), ('rango_top_descenso', '15'::jsonb)
on conflict (clave) do nothing;

create or replace function public.pve_medalla_nombre(p integer)
returns text language sql immutable as $$
	select case when p < 0 then 'Unranked'
		else (array['Bronce', 'Plata', 'Oro', 'Platino', 'Diamante', 'Maestro'])[least(p, 5) + 1] end
$$;

-- ---------------------------------------------------------------- 2) Tabla de posiciones (servidor = web)
create or replace function public.rango_tabla()
returns table (usuario uuid, medalla int, on_w int, on_l int, on_r int, rb_w int, rb_l int, ia_w int, ia_l int,
	pts int, perdidas int, juegos int, pos int)
language sql stable security definer set search_path = public as $$
	with ia as (
		select p.usuario, count(*) n, count(*) filter (where resultado = 'victoria') g
		from public.pve_partidas p where estado = 'finalizada' and not prueba and not ranked group by p.usuario),
	rb as (
		select p.usuario, count(*) n, count(*) filter (where resultado = 'victoria') g
		from public.pve_partidas p where estado = 'finalizada' and not prueba and ranked group by p.usuario),
	onl as (
		select j.u usuario, count(*) n, count(*) filter (where p.ganador = j.u) g, count(*) filter (where p.ranked) nr
		from public.partidas p,
			lateral (values (p.jugador_a, p.cuenta_rango_a), (p.jugador_b, p.cuenta_rango_b)) j(u, cuenta)
		where p.estado in ('finalizada', 'abandonada') and j.u is not null and j.cuenta is not false group by j.u),
	jug as (
		select x.usuario from (select r.usuario from public.pve_rangos r union select usuario from ia
			union select usuario from rb union select usuario from onl) x
		where x.usuario <> 'aaaaaaaa-0000-4000-8000-00000000beef'::uuid),
	s as (
		select j.usuario, coalesce(r.medalla, -1)::int medalla,
			coalesce(onl.g, 0)::int on_w, coalesce(onl.n - onl.g, 0)::int on_l, coalesce(onl.nr, 0)::int on_r,
			coalesce(rb.g, 0)::int rb_w, coalesce(rb.n - rb.g, 0)::int rb_l,
			case when coalesce(r.medalla, -1) >= public.rango_umbral() then 0 else coalesce(ia.g, 0) end::int ia_w,
			case when coalesce(r.medalla, -1) >= public.rango_umbral() then 0 else coalesce(ia.n - ia.g, 0) end::int ia_l
		from jug j
		left join public.pve_rangos r on r.usuario = j.usuario
		left join ia on ia.usuario = j.usuario
		left join rb on rb.usuario = j.usuario
		left join onl on onl.usuario = j.usuario),
	t as (
		select s.*, (s.on_l + s.rb_l + s.ia_l) perdidas, (s.on_w + s.on_l + s.rb_w + s.rb_l + s.ia_w + s.ia_l) juegos,
			(s.on_w * 15 + s.rb_w * 10 + s.ia_w * 5 - (s.on_l + s.rb_l + s.ia_l) * 3) pts
		from s)
	select t.usuario, t.medalla, t.on_w, t.on_l, t.on_r, t.rb_w, t.rb_l, t.ia_w, t.ia_l, t.pts, t.perdidas, t.juegos,
		row_number() over (partition by t.medalla
			order by (t.juegos > 0) desc, t.pts desc, t.perdidas asc, t.juegos desc, md5('maledicta:' || t.usuario::text))::int pos
	from t
$$;
revoke all on function public.rango_tabla() from public, anon, authenticated;

create or replace function public.rango_posicion(p_usuario uuid)
returns int language sql stable security definer set search_path = public as $$
	select pos from public.rango_tabla() where usuario = p_usuario
$$;
revoke all on function public.rango_posicion(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- 3) Evaluación con las reglas nuevas
create or replace function public.pve_rango(p_usuario uuid)
returns public.pve_rangos
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos; v_dias int := coalesce(public.mp_cfg('pve_rango_dias'), 3); v_min int := coalesce(public.mp_cfg('pve_rango_min_partidas'), 5);
  v_sube int := coalesce(public.mp_cfg('pve_rango_ascenso'), 60); v_baja int := coalesce(public.mp_cfg('pve_rango_descenso'), 40);
  v_umbral int := public.rango_umbral();
  v_top_sube int := coalesce(public.mp_cfg('rango_top_ascenso'), 10); v_top_baja int := coalesce(public.mp_cfg('rango_top_descenso'), 15);
  v_n int; v_g int; a jsonb; v_avance int; v_nueva int; v_fin timestamptz; v_vueltas int := 0; v_pos int; v_motivo text;
begin
  -- Jugador nuevo: arranca en Unranked (default de la columna).
  insert into public.pve_rangos (usuario, proxima_evaluacion) values (p_usuario, now() + make_interval(days => v_dias)) on conflict do nothing;
  select * into r from public.pve_rangos where usuario = p_usuario for update;
  while now() >= r.proxima_evaluacion and v_vueltas < 30 loop
    v_vueltas := v_vueltas + 1; v_fin := r.proxima_evaluacion; v_motivo := null;
    select c.partidas, c.victorias into v_n, v_g from public.rango_conteo(p_usuario, r.periodo_inicio, v_fin) c;
    a := public.pve_avance(v_n, v_g); v_avance := (a ->> 'avance')::int; v_nueva := r.medalla;
    v_pos := public.rango_posicion(p_usuario);
    if v_n >= v_min and v_avance >= v_sube and r.medalla < 5 then
      if r.medalla >= v_umbral and coalesce(v_pos, 999) > v_top_sube then
        v_motivo := 'sin_top_ascenso';                 -- desde Oro: fuera del top 10 no asciende
      else
        v_nueva := r.medalla + 1; v_motivo := 'avance';
      end if;
    elsif v_avance <= v_baja and r.medalla > 0 then
      v_nueva := r.medalla - 1; v_motivo := 'avance';  -- por avance se baja como mucho a Bronce
    end if;
    -- Por debajo del top 15 de su medalla: desciende (Bronce → Unranked). Tiene prioridad.
    if r.medalla >= 0 and coalesce(v_pos, 999) > v_top_baja then
      v_nueva := r.medalla - 1; v_motivo := 'fuera_top_descenso';
    end if;
    insert into public.pve_rangos_historial (usuario, antes, despues, partidas, victorias, rate, actividad, avance, modo, posicion, motivo)
      values (p_usuario, r.medalla, v_nueva, v_n, v_g, (a ->> 'rate')::int, (a ->> 'actividad')::int, v_avance,
              case when r.medalla >= v_umbral then 'solo_ranked' else 'todo' end, v_pos, v_motivo);
    if v_nueva >= v_umbral and r.medalla < v_umbral then
      perform public.mp_auditar('rango_oro_alcanzado', p_usuario, null,
        jsonb_build_object('medalla', v_nueva, 'fecha', v_fin, 'regla', 'desde ahora solo cuentan las partidas Ranked'));
    elsif v_nueva < v_umbral and r.medalla >= v_umbral then
      perform public.mp_auditar('rango_oro_perdido', p_usuario, null, jsonb_build_object('medalla', v_nueva, 'fecha', v_fin, 'motivo', v_motivo));
    end if;
    update public.pve_rangos set medalla = v_nueva, mejor_medalla = greatest(mejor_medalla, v_nueva), periodo_inicio = v_fin,
      proxima_evaluacion = v_fin + make_interval(days => v_dias), actualizado = now(),
      oro_desde = case when v_nueva >= v_umbral then coalesce(oro_desde, v_fin) else null end
      where usuario = p_usuario returning * into r;
  end loop;
  if now() >= r.proxima_evaluacion then
    update public.pve_rangos set periodo_inicio = now(), proxima_evaluacion = now() + make_interval(days => v_dias) where usuario = p_usuario returning * into r;
  end if;
  return r;
end $$;

create or replace function public.pve_rango_info(p_usuario uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos := public.pve_rango(p_usuario); v_n int; v_g int; ult public.pve_rangos_historial; a jsonb;
  v_umbral int := public.rango_umbral(); v_ia_ignoradas int; v_pos int; v_total int;
begin
  select c.partidas, c.victorias into v_n, v_g from public.rango_conteo(p_usuario, r.periodo_inicio) c;
  a := public.pve_avance(v_n, v_g);
  select * into ult from public.pve_rangos_historial where usuario = p_usuario order by id desc limit 1;
  select count(*) into v_ia_ignoradas from public.pve_partidas
    where usuario = p_usuario and estado = 'finalizada' and cuenta_rango = false and not prueba and finalizada >= r.periodo_inicio;
  select t.pos, (select count(*) from public.rango_tabla() x where x.medalla = r.medalla)
    into v_pos, v_total from public.rango_tabla() t where t.usuario = p_usuario;
  return jsonb_build_object('medalla', r.medalla, 'nombre', public.pve_medalla_nombre(r.medalla), 'mejor', r.mejor_medalla,
    'mejor_nombre', public.pve_medalla_nombre(r.mejor_medalla), 'periodo_partidas', v_n, 'periodo_victorias', v_g,
    'rate', (a ->> 'rate')::int, 'actividad', (a ->> 'actividad')::int, 'avance', (a ->> 'avance')::int,
    'proxima_evaluacion', r.proxima_evaluacion, 'ahora', now(), 'min_partidas', coalesce(public.mp_cfg('pve_rango_min_partidas'), 5),
    'ascenso', coalesce(public.mp_cfg('pve_rango_ascenso'), 60), 'descenso', coalesce(public.mp_cfg('pve_rango_descenso'), 40),
    'bono_partida', coalesce(public.mp_cfg('pve_rango_bono_partida'), 2), 'bono_max', coalesce(public.mp_cfg('pve_rango_bono_max'), 20),
    'penal_falta', coalesce(public.mp_cfg('pve_rango_penal_falta'), 10),
    'solo_ranked', r.medalla >= v_umbral, 'umbral_ranked', v_umbral, 'umbral_nombre', public.pve_medalla_nombre(v_umbral),
    'oro_desde', r.oro_desde, 'ia_sin_efecto', v_ia_ignoradas,
    'posicion', v_pos, 'en_medalla', v_total,
    'top_ascenso', coalesce(public.mp_cfg('rango_top_ascenso'), 10), 'top_descenso', coalesce(public.mp_cfg('rango_top_descenso'), 15),
    'necesita_top', r.medalla >= v_umbral and r.medalla < 5,
    'ultimo_cambio', case when ult.id is null then null else jsonb_build_object('id', ult.id, 'antes', ult.antes, 'despues', ult.despues,
      'antes_nombre', public.pve_medalla_nombre(ult.antes), 'despues_nombre', public.pve_medalla_nombre(ult.despues), 'rate', ult.rate,
      'actividad', ult.actividad, 'avance', ult.avance, 'partidas', ult.partidas, 'fecha', ult.creado, 'modo', ult.modo,
      'posicion', ult.posicion, 'motivo', ult.motivo) end);
end $$;

-- ---------------------------------------------------------------- 4) Ranking público con el puesto del servidor
create or replace function public.ranking_publico()
returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', md5('maledicta:' || t.usuario::text),
      'name', coalesce(nullif(pf.nombre_perfil, ''), nullif(pf.nombre, ''), 'Jugador'),
      'avatar', coalesce(nullif(pf.avatar_perfil, ''), pf.avatar_url),
      'medalla', t.medalla,
      'pos', t.pos,
      'ia_oculta', t.medalla >= public.rango_umbral(),
      'online', jsonb_build_object('wins', t.on_w, 'losses', t.on_l, 'ranked', t.on_r),
      'ranked_bot', jsonb_build_object('wins', t.rb_w, 'losses', t.rb_l),
      'ia', jsonb_build_object('wins', t.ia_w, 'losses', t.ia_l))), '[]'::jsonb)
  from public.rango_tabla() t
  left join public.perfiles pf on pf.id = t.usuario
  where t.juegos > 0
$$;
