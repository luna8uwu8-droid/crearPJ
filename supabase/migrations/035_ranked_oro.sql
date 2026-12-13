-- =============================================================================
-- 035 · Regla de Oro + Ranked (12/12/2026)
--
-- 1) Desde ORO (medalla >= 2) las partidas contra la Maledict-IA (bots comunes) ya
--    no cuentan para la medalla ni para los puntos del Salón de las Medallas.
--    Desde Oro solo cuentan las partidas RANKED (contra jugadores o contra el bot
--    Ranked aceptado). Las partidas online casuales (por invitación) tampoco cuentan
--    desde Oro.
--    Registro: cada partida guarda si contó o no para el rango (cuenta_rango*), en
--    el momento en que termina, según la medalla que tenía el jugador. Cada
--    evaluación guarda el modo ('todo' o 'solo_ranked') y pve_rangos guarda desde
--    cuándo el jugador está en Oro o más (oro_desde). Llegar a Oro queda auditado.
-- 2) Ranked: cola automática emparejada por medalla (la tolerancia se abre con la
--    espera). Si pasados 45 s no hay rival, el jugador PUEDE aceptar el bot Ranked
--    (Maledict-IA Maestro, dificultad 6). Una victoria contra el bot Ranked vale
--    2/3 de una victoria contra un jugador (rango) y 1 punto en vez de 1,5 (Salón).
-- Todo se valida en el servidor; el cliente no puede marcar partidas como ranked
-- ni elegir si cuentan.
-- =============================================================================

-- ---------------------------------------------------------------- configuración
insert into public.mp_config (clave, valor) values
  ('rango_umbral_ranked', '2'::jsonb),      -- medalla desde la que solo cuenta Ranked (2 = Oro)
  ('ranked_bot_espera', '45'::jsonb),       -- segundos de búsqueda antes de ofrecer el bot Ranked
  ('ranked_bot_peso_pct', '67'::jsonb)      -- % de victoria que vale ganarle al bot Ranked (rango)
on conflict (clave) do nothing;

-- ---------------------------------------------------------------- columnas
alter table public.partidas add column if not exists ranked boolean not null default false;
alter table public.partidas add column if not exists cuenta_rango_a boolean;   -- null = partida anterior a la regla (contaba)
alter table public.partidas add column if not exists cuenta_rango_b boolean;
alter table public.pve_partidas add column if not exists ranked boolean not null default false;
alter table public.pve_partidas add column if not exists cuenta_rango boolean;
alter table public.pve_rangos add column if not exists oro_desde timestamptz;
alter table public.pve_rangos_historial add column if not exists modo text not null default 'todo';

comment on column public.partidas.cuenta_rango_a is 'Si la partida contó para la medalla de jugador_a (se fija al terminar). null = anterior a la regla de Oro.';
comment on column public.pve_partidas.cuenta_rango is 'Si la partida contó para la medalla (se fija al terminar). false = el jugador ya era Oro y no era Ranked.';
comment on column public.pve_rangos.oro_desde is 'Desde cuándo el jugador está en Oro o más (solo cuenta Ranked). null = por debajo de Oro.';
comment on column public.pve_rangos_historial.modo is 'todo = contaban IA + online; solo_ranked = desde Oro, solo partidas Ranked.';

-- Bot Ranked (inactivo para el sorteo común: solo lo crea ranked_bot; en la partida juega con dificultad 6 = Maestro).
insert into public.pve_bots (id, nombre, dificultad, estilo, activo)
  values ('ranked_maestro', 'Maledict-IA · Maestro', 5, 'estrategico', false)
  on conflict (id) do update set activo = false;

create index if not exists partidas_ranked_idx on public.partidas (ranked) where ranked;
create index if not exists pve_partidas_ranked_idx on public.pve_partidas (ranked) where ranked;

-- ---------------------------------------------------------------- helpers
create or replace function public.rango_umbral() returns int
language sql stable set search_path = public as $$
  select coalesce(public.mp_cfg('rango_umbral_ranked'), 2)
$$;

create or replace function public.rango_medalla_actual(p_usuario uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select medalla from public.pve_rangos where usuario = p_usuario), 0)::int
$$;

-- ---------------------------------------------------------------- marca al terminar
-- Se fija una sola vez, cuando la partida pasa a un estado final.
create or replace function public.rango_marcar_partida() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.estado <> 'en_curso' and old.estado = 'en_curso' then
    if new.estado = 'anulada' then
      new.cuenta_rango_a := false; new.cuenta_rango_b := false;
    else
      if new.cuenta_rango_a is null then
        new.cuenta_rango_a := new.ranked or public.rango_medalla_actual(new.jugador_a) < public.rango_umbral();
      end if;
      if new.cuenta_rango_b is null then
        new.cuenta_rango_b := new.ranked or public.rango_medalla_actual(new.jugador_b) < public.rango_umbral();
      end if;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists rango_marcar on public.partidas;
create trigger rango_marcar before update of estado on public.partidas
  for each row execute function public.rango_marcar_partida();

create or replace function public.rango_marcar_pve() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.estado = 'finalizada' and old.estado is distinct from 'finalizada' and new.cuenta_rango is null then
    new.cuenta_rango := not coalesce(new.prueba, false)
      and (new.ranked or public.rango_medalla_actual(new.usuario) < public.rango_umbral());
  elsif new.estado = 'cancelada' and new.cuenta_rango is null then
    new.cuenta_rango := false;
  end if;
  return new;
end $$;

drop trigger if exists rango_marcar on public.pve_partidas;
create trigger rango_marcar before update of estado on public.pve_partidas
  for each row execute function public.rango_marcar_pve();

-- ---------------------------------------------------------------- conteo del período
-- Misma firma que antes. Cuenta solo lo que "contó" (o partidas anteriores a la regla).
-- Las victorias contra el bot Ranked valen ranked_bot_peso_pct %.
create or replace function public.rango_conteo(p_usuario uuid, p_desde timestamptz, p_hasta timestamptz default 'infinity')
returns table (partidas int, victorias int)
language sql stable security definer set search_path = public as $$
  select (ia.n + onl.n)::int,
         round(ia.g + ia.gb * coalesce(public.mp_cfg('ranked_bot_peso_pct'), 67) / 100.0 + onl.g)::int
  from (select count(*) n,
               count(*) filter (where resultado = 'victoria' and not ranked) g,
               count(*) filter (where resultado = 'victoria' and ranked) gb
        from public.pve_partidas
        where usuario = p_usuario and estado = 'finalizada' and not prueba
          and cuenta_rango is not false
          and finalizada >= p_desde and finalizada < p_hasta) ia,
       (select count(*) n, count(*) filter (where ganador = p_usuario) g
        from public.partidas
        where estado in ('finalizada', 'abandonada')
          and ((jugador_a = p_usuario and cuenta_rango_a is not false)
            or (jugador_b = p_usuario and cuenta_rango_b is not false))
          and coalesce(finalizada, ultimo_movimiento, iniciada) >= p_desde
          and coalesce(finalizada, ultimo_movimiento, iniciada) < p_hasta) onl
$$;

-- ---------------------------------------------------------------- evaluación
create or replace function public.pve_rango(p_usuario uuid)
returns public.pve_rangos
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos; v_dias int := coalesce(public.mp_cfg('pve_rango_dias'), 3); v_min int := coalesce(public.mp_cfg('pve_rango_min_partidas'), 5);
  v_sube int := coalesce(public.mp_cfg('pve_rango_ascenso'), 60); v_baja int := coalesce(public.mp_cfg('pve_rango_descenso'), 40);
  v_umbral int := public.rango_umbral();
  v_n int; v_g int; a jsonb; v_avance int; v_nueva int; v_fin timestamptz; v_vueltas int := 0;
begin
  insert into public.pve_rangos (usuario, proxima_evaluacion) values (p_usuario, now() + make_interval(days => v_dias)) on conflict do nothing;
  select * into r from public.pve_rangos where usuario = p_usuario for update;
  -- Evalúa cada período vencido, en orden (como mucho 30 seguidos).
  while now() >= r.proxima_evaluacion and v_vueltas < 30 loop
    v_vueltas := v_vueltas + 1; v_fin := r.proxima_evaluacion;
    -- Partidas que contaron en el período (desde Oro: solo Ranked; ver rango_conteo).
    select c.partidas, c.victorias into v_n, v_g from public.rango_conteo(p_usuario, r.periodo_inicio, v_fin) c;
    a := public.pve_avance(v_n, v_g); v_avance := (a ->> 'avance')::int; v_nueva := r.medalla;
    if v_n >= v_min and v_avance >= v_sube then v_nueva := least(r.medalla + 1, 5);
    elsif v_avance <= v_baja then v_nueva := greatest(r.medalla - 1, 0); end if;
    insert into public.pve_rangos_historial (usuario, antes, despues, partidas, victorias, rate, actividad, avance, modo)
      values (p_usuario, r.medalla, v_nueva, v_n, v_g, (a ->> 'rate')::int, (a ->> 'actividad')::int, v_avance,
              case when r.medalla >= v_umbral then 'solo_ranked' else 'todo' end);
    if v_nueva >= v_umbral and r.medalla < v_umbral then
      perform public.mp_auditar('rango_oro_alcanzado', p_usuario, null,
        jsonb_build_object('medalla', v_nueva, 'fecha', v_fin, 'regla', 'desde ahora solo cuentan las partidas Ranked'));
    elsif v_nueva < v_umbral and r.medalla >= v_umbral then
      perform public.mp_auditar('rango_oro_perdido', p_usuario, null, jsonb_build_object('medalla', v_nueva, 'fecha', v_fin));
    end if;
    update public.pve_rangos set medalla = v_nueva, mejor_medalla = greatest(mejor_medalla, v_nueva), periodo_inicio = v_fin,
      proxima_evaluacion = v_fin + make_interval(days => v_dias), actualizado = now(),
      oro_desde = case when v_nueva >= v_umbral then coalesce(oro_desde, v_fin) else null end
      where usuario = p_usuario returning * into r;
  end loop;
  -- Si estuvo inactivo muchísimo tiempo, el próximo período arranca ahora.
  if now() >= r.proxima_evaluacion then
    update public.pve_rangos set periodo_inicio = now(), proxima_evaluacion = now() + make_interval(days => v_dias) where usuario = p_usuario returning * into r;
  end if;
  return r;
end $$;

create or replace function public.pve_rango_info(p_usuario uuid)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.pve_rangos := public.pve_rango(p_usuario); v_n int; v_g int; ult public.pve_rangos_historial; a jsonb;
  v_umbral int := public.rango_umbral(); v_ia_ignoradas int;
begin
  select c.partidas, c.victorias into v_n, v_g from public.rango_conteo(p_usuario, r.periodo_inicio) c;
  a := public.pve_avance(v_n, v_g);
  select * into ult from public.pve_rangos_historial where usuario = p_usuario order by id desc limit 1;
  select count(*) into v_ia_ignoradas from public.pve_partidas
    where usuario = p_usuario and estado = 'finalizada' and cuenta_rango = false and not prueba and finalizada >= r.periodo_inicio;
  return jsonb_build_object('medalla', r.medalla, 'nombre', public.pve_medalla_nombre(r.medalla), 'mejor', r.mejor_medalla,
    'mejor_nombre', public.pve_medalla_nombre(r.mejor_medalla), 'periodo_partidas', v_n, 'periodo_victorias', v_g,
    'rate', (a ->> 'rate')::int, 'actividad', (a ->> 'actividad')::int, 'avance', (a ->> 'avance')::int,
    'proxima_evaluacion', r.proxima_evaluacion, 'ahora', now(), 'min_partidas', coalesce(public.mp_cfg('pve_rango_min_partidas'), 5),
    'ascenso', coalesce(public.mp_cfg('pve_rango_ascenso'), 60), 'descenso', coalesce(public.mp_cfg('pve_rango_descenso'), 40),
    'bono_partida', coalesce(public.mp_cfg('pve_rango_bono_partida'), 2), 'bono_max', coalesce(public.mp_cfg('pve_rango_bono_max'), 20),
    'penal_falta', coalesce(public.mp_cfg('pve_rango_penal_falta'), 10),
    'solo_ranked', r.medalla >= v_umbral, 'umbral_ranked', v_umbral, 'umbral_nombre', public.pve_medalla_nombre(v_umbral),
    'oro_desde', r.oro_desde, 'ia_sin_efecto', v_ia_ignoradas,
    'ultimo_cambio', case when ult.id is null then null else jsonb_build_object('id', ult.id, 'antes', ult.antes, 'despues', ult.despues,
      'antes_nombre', public.pve_medalla_nombre(ult.antes), 'despues_nombre', public.pve_medalla_nombre(ult.despues), 'rate', ult.rate,
      'actividad', ult.actividad, 'avance', ult.avance, 'partidas', ult.partidas, 'fecha', ult.creado, 'modo', ult.modo) end);
end $$;

-- ---------------------------------------------------------------- Salón de las Medallas
-- ia: bots comunes (oculto por completo para quien está en Oro o más, también lo viejo).
-- ranked_bot: victorias/derrotas contra el bot Ranked (el Salón las cuenta a 1 punto).
-- online: partidas contra jugadores que contaron para ese jugador.
create or replace function public.ranking_publico()
returns jsonb
language sql stable security definer set search_path = public as $$
  with ia as (
    select usuario, count(*) n, count(*) filter (where resultado = 'victoria') g
    from public.pve_partidas where estado = 'finalizada' and not prueba and not ranked group by usuario),
  rb as (
    select usuario, count(*) n, count(*) filter (where resultado = 'victoria') g
    from public.pve_partidas where estado = 'finalizada' and not prueba and ranked group by usuario),
  onl as (
    select j.u usuario, count(*) n, count(*) filter (where p.ganador = j.u) g,
           count(*) filter (where p.ranked) nr
    from public.partidas p,
         lateral (values (p.jugador_a, p.cuenta_rango_a), (p.jugador_b, p.cuenta_rango_b)) j(u, cuenta)
    where p.estado in ('finalizada', 'abandonada') and j.u is not null and j.cuenta is not false group by j.u),
  jug as (select usuario from (select usuario from ia union select usuario from rb union select usuario from onl) x
    where usuario <> 'aaaaaaaa-0000-4000-8000-00000000beef'::uuid)   -- "Rival de prueba": cuenta de pruebas, no se muestra
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', md5('maledicta:' || j.usuario::text),
      'name', coalesce(nullif(pf.nombre_perfil, ''), nullif(pf.nombre, ''), 'Jugador'),
      'avatar', coalesce(nullif(pf.avatar_perfil, ''), pf.avatar_url),
      'medalla', coalesce(r.medalla, 0),
      'ia_oculta', coalesce(r.medalla, 0) >= public.rango_umbral(),
      'online', jsonb_build_object('wins', coalesce(onl.g, 0), 'losses', coalesce(onl.n - onl.g, 0), 'ranked', coalesce(onl.nr, 0)),
      'ranked_bot', jsonb_build_object('wins', coalesce(rb.g, 0), 'losses', coalesce(rb.n - rb.g, 0)),
      'ia', case when coalesce(r.medalla, 0) >= public.rango_umbral()
                 then jsonb_build_object('wins', 0, 'losses', 0)
                 else jsonb_build_object('wins', coalesce(ia.g, 0), 'losses', coalesce(ia.n - ia.g, 0)) end)), '[]'::jsonb)
  from jug j
  left join public.perfiles pf on pf.id = j.usuario
  left join public.pve_rangos r on r.usuario = j.usuario
  left join ia on ia.usuario = j.usuario
  left join rb on rb.usuario = j.usuario
  left join onl on onl.usuario = j.usuario
$$;

-- =============================================================================
-- Ranked: cola y emparejamiento
-- =============================================================================
create table if not exists public.ranked_cola (
  usuario uuid primary key references auth.users (id) on delete cascade,
  mazo smallint not null,
  medalla smallint not null,
  estado text not null default 'buscando' check (estado in ('buscando', 'emparejado')),
  partida uuid,
  desde timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.ranked_cola enable row level security;   -- sin políticas: solo por las funciones de abajo
revoke all on public.ranked_cola from anon, authenticated;

create table if not exists public.ranked_registro (
  id bigserial primary key,
  usuario uuid not null,
  evento text not null,          -- buscar, cancelar, emparejado, bot
  medalla smallint,
  espera_seg int,
  ref uuid,
  rival uuid,
  creado timestamptz not null default now()
);
alter table public.ranked_registro enable row level security;
revoke all on public.ranked_registro from anon, authenticated;
create index if not exists ranked_registro_usuario_idx on public.ranked_registro (usuario, creado desc);

-- Tolerancia de medallas según la espera (la del que más espera).
create or replace function public.ranked_tolerancia(p_espera int) returns int
language sql immutable as $$
  select case when p_espera < 20 then 0 when p_espera < 40 then 1 when p_espera < 90 then 2 else 5 end
$$;

-- Intenta emparejar al usuario con alguien de la cola. Devuelve la partida creada o null.
create or replace function public.ranked_emparejar(p_uid uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare me public.ranked_cola; c public.ranked_cola; v_ref uuid; a public.ranked_cola; b public.ranked_cola;
  v_mazo_a jsonb; v_mazo_b jsonb; v_espera int;
begin
  delete from public.ranked_cola where actualizado < now() - interval '2 minutes';
  select * into me from public.ranked_cola where usuario = p_uid and estado = 'buscando' for update;
  if not found then return null; end if;
  v_espera := extract(epoch from now() - me.desde)::int;
  select * into c from public.ranked_cola q
    where q.estado = 'buscando' and q.usuario <> p_uid and q.actualizado > now() - interval '15 seconds'
      and abs(q.medalla - me.medalla) <= public.ranked_tolerancia(greatest(v_espera, extract(epoch from now() - q.desde)::int))
      and not exists (select 1 from public.mp_ocupacion o where o.usuario = q.usuario)
      and public.mp_en_linea(q.usuario)
    order by abs(q.medalla - me.medalla), q.desde
    limit 1 for update skip locked;
  if not found then return null; end if;
  perform public.mp_bloquear_jugadores(me.usuario, c.usuario);
  if exists (select 1 from public.mp_ocupacion where usuario in (me.usuario, c.usuario)) then return null; end if;
  -- Empieza el que más esperó.
  if c.desde <= me.desde then a := c; b := me; else a := me; b := c; end if;
  begin
    perform public.mazo_exigir(b.usuario, b.mazo);
  exception when others then
    delete from public.ranked_cola where usuario = b.usuario;
    return null;
  end;
  begin
    perform public.mazo_exigir(a.usuario, a.mazo);
  exception when others then
    delete from public.ranked_cola where usuario = a.usuario;
    return null;
  end;
  v_mazo_a := public.mp_mazo_contenido(a.usuario, a.mazo);
  v_mazo_b := public.mp_mazo_contenido(b.usuario, b.mazo);
  insert into public.partidas (jugador_a, jugador_b, nombre_a, nombre_b, turno_de, ranked)
    values (a.usuario, b.usuario, public.mp_nombre(a.usuario), public.mp_nombre(b.usuario), a.usuario, true)
    returning id into v_ref;
  insert into public.partidas_estado (partida, mazo_a, mazo_b) values (v_ref, v_mazo_a, v_mazo_b);
  insert into public.mp_ocupacion (usuario, tipo, ref) values (a.usuario, 'combate', v_ref), (b.usuario, 'combate', v_ref);
  update public.ranked_cola set estado = 'emparejado', partida = v_ref, actualizado = now() where usuario in (a.usuario, b.usuario);
  update public.invitaciones set estado = 'cancelada', respondida = now()
    where estado = 'pendiente' and (de in (a.usuario, b.usuario) or para in (a.usuario, b.usuario));
  perform public.mp_refrescar_estado(a.usuario);
  perform public.mp_refrescar_estado(b.usuario);
  insert into public.ranked_registro (usuario, evento, medalla, espera_seg, ref, rival) values
    (a.usuario, 'emparejado', a.medalla, extract(epoch from now() - a.desde)::int, v_ref, b.usuario),
    (b.usuario, 'emparejado', b.medalla, extract(epoch from now() - b.desde)::int, v_ref, a.usuario);
  perform public.mp_auditar('ranked_emparejado', a.usuario, v_ref, jsonb_build_object('rival', b.usuario, 'medallas', jsonb_build_array(a.medalla, b.medalla)));
  return v_ref;
end $$;

create or replace function public.ranked_estado() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); q public.ranked_cola; v_espera int; v_bot int := coalesce(public.mp_cfg('ranked_bot_espera'), 45);
begin
  if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
  update public.ranked_cola set actualizado = now() where usuario = v_uid and estado = 'buscando';
  perform public.ranked_emparejar(v_uid);
  select * into q from public.ranked_cola where usuario = v_uid;
  if not found then return jsonb_build_object('estado', 'ninguno'); end if;
  v_espera := extract(epoch from now() - q.desde)::int;
  if q.estado = 'emparejado' then
    delete from public.ranked_cola where usuario = v_uid;   -- ya se entregó: la ocupación lleva al combate
    return jsonb_build_object('estado', 'emparejado', 'partida', q.partida, 'espera', v_espera);
  end if;
  return jsonb_build_object('estado', 'buscando', 'espera', v_espera, 'medalla', q.medalla,
    'medalla_nombre', public.pve_medalla_nombre(q.medalla), 'tolerancia', public.ranked_tolerancia(v_espera),
    'bot_en', v_bot, 'bot_disponible', v_espera >= v_bot,
    'en_cola', (select count(*) from public.ranked_cola where estado = 'buscando' and actualizado > now() - interval '15 seconds'));
end $$;

create or replace function public.ranked_buscar(p_mazo smallint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_medalla int;
begin
  if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
  perform public.mp_requerir_sesion();
  if exists (select 1 from public.mp_ocupacion where usuario = v_uid) then
    raise exception 'Ya estás en un combate o intercambio.';
  end if;
  perform public.pve_cerrar_vencidas(v_uid);
  if exists (select 1 from public.pve_partidas where usuario = v_uid and estado in ('creada', 'iniciada')) then
    raise exception 'Tenés una partida contra un bot en curso: terminala antes de buscar Ranked.';
  end if;
  if p_mazo is null or p_mazo < 0 or p_mazo > 9 then raise exception 'Elegí un mazo.'; end if;
  perform public.mazo_exigir(v_uid, p_mazo);
  v_medalla := (public.pve_rango(v_uid)).medalla;
  insert into public.ranked_cola (usuario, mazo, medalla) values (v_uid, p_mazo, v_medalla)
    on conflict (usuario) do update set mazo = excluded.mazo, medalla = excluded.medalla,
      estado = 'buscando', partida = null, desde = now(), actualizado = now();
  insert into public.ranked_registro (usuario, evento, medalla) values (v_uid, 'buscar', v_medalla);
  return public.ranked_estado();
end $$;

create or replace function public.ranked_cancelar() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); q public.ranked_cola;
begin
  if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
  delete from public.ranked_cola where usuario = v_uid and estado = 'buscando' returning * into q;
  if found then
    insert into public.ranked_registro (usuario, evento, medalla, espera_seg)
      values (v_uid, 'cancelar', q.medalla, extract(epoch from now() - q.desde)::int);
  end if;
  return public.ranked_estado();
end $$;

-- Acepta el bot Ranked (solo si lleva buscando el tiempo mínimo y no lo emparejaron).
create or replace function public.ranked_bot() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); q public.ranked_cola; v_espera int; r jsonb; v_id uuid; v_estilo text; v_validas text[];
  v_nombre text := 'Maledict-IA · Maestro';
begin
  if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
  perform public.ranked_emparejar(v_uid);   -- si apareció un jugador, tiene prioridad
  select * into q from public.ranked_cola where usuario = v_uid for update;
  if not found then raise exception 'No estás buscando partida Ranked.'; end if;
  if q.estado = 'emparejado' then
    delete from public.ranked_cola where usuario = v_uid;
    return jsonb_build_object('estado', 'emparejado', 'partida', q.partida);
  end if;
  v_espera := extract(epoch from now() - q.desde)::int;
  if v_espera < coalesce(public.mp_cfg('ranked_bot_espera'), 45) then
    raise exception 'Todavía se está buscando un jugador (% s).', v_espera;
  end if;
  delete from public.ranked_cola where usuario = v_uid;
  r := public.pve_crear(q.mazo, 6);   -- valida mazo, oro mínimo y que no haya otra partida
  v_id := (r ->> 'partida')::uuid;
  v_estilo := (array['estrategico', 'control', 'equilibrado'])[1 + floor(random() * 3)::int];
  select array_agg(id) into v_validas from public.pve_cartas_motor;
  update public.pve_partidas set ranked = true, dificultad = 6, bot = 'ranked_maestro', nombre_bot = v_nombre, estilo = v_estilo,
      mazo_bot = public.pve_generar_mazo(v_validas, 5, v_estilo)
    where id = v_id;
  insert into public.ranked_registro (usuario, evento, medalla, espera_seg, ref) values (v_uid, 'bot', q.medalla, v_espera, v_id);
  perform public.mp_auditar('ranked_bot', v_uid, v_id, jsonb_build_object('espera', v_espera, 'medalla', q.medalla, 'estilo', v_estilo));
  return jsonb_build_object('estado', 'bot', 'partida', v_id, 'nombre_bot', v_nombre, 'prueba', r -> 'prueba');
end $$;

revoke all on function public.ranked_emparejar(uuid) from public, anon, authenticated;
revoke all on function public.rango_marcar_partida() from public, anon, authenticated;
revoke all on function public.rango_marcar_pve() from public, anon, authenticated;
grant execute on function public.ranked_buscar(smallint), public.ranked_estado(), public.ranked_cancelar(), public.ranked_bot() to authenticated;

-- ---------------------------------------------------------------- datos existentes
-- Quienes ya están en Oro o más: oro_desde = la evaluación en la que llegaron.
update public.pve_rangos r set oro_desde = coalesce(
    (select max(h.creado) from public.pve_rangos_historial h
      where h.usuario = r.usuario and h.despues >= public.rango_umbral() and h.antes < public.rango_umbral()),
    r.periodo_inicio)
  where r.medalla >= public.rango_umbral() and r.oro_desde is null;
-- Sus partidas contra la Maledict-IA desde que llegaron a Oro ya no surten efecto.
update public.pve_partidas p set cuenta_rango = false
  from public.pve_rangos r
  where r.usuario = p.usuario and r.medalla >= public.rango_umbral() and p.estado = 'finalizada'
    and p.finalizada >= r.oro_desde and not p.ranked and p.cuenta_rango is null;
do $$ declare x record; begin
  for x in select usuario, medalla, oro_desde from public.pve_rangos where medalla >= public.rango_umbral() loop
    perform public.mp_auditar('rango_oro_alcanzado', x.usuario, null,
      jsonb_build_object('medalla', x.medalla, 'fecha', x.oro_desde, 'regla', 'desde ahora solo cuentan las partidas Ranked', 'origen', 'migracion_035'));
  end loop;
end $$;
