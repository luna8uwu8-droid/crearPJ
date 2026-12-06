-- =============================================================================
-- Maledicta TCG · EVOLUCIÓN DE CARTAS (Dupes)
--
-- Rarezas reales del juego: 0 Común → 1 Rara → 2 Épica → 3 Legendaria.
-- Única rareza nueva: 4 Mítica (solo se llega evolucionando una Legendaria).
-- Cada evolución consume 20 copias adicionales de la MISMA carta y sube una
-- rareza a la carta principal (una copia concreta del jugador).
--   · Evolucionan Personajes (tipo 0) y Equipamientos (tipo 3).
--   · Las copias Shiny nunca se consumen (una Shiny sí puede ser la principal).
--   · Solo se consumen copias libres: fuera de los mazos, sin evolucionar y sin
--     bloqueo de intercambio.
-- El catálogo NO cambia: la rareza evolucionada vive en la copia del jugador
-- (cartas_online.rareza_evo) y el motor de combate recibe "carta@rareza".
-- Estadísticas: fórmula existente del TCG (tools/assign_card_values.py),
-- aplicada en el juego y en el motor del servidor.
-- =============================================================================
alter table public.cartas_online add column if not exists rareza_evo smallint
	check (rareza_evo is null or rareza_evo between 1 and 4);

insert into public.mp_config (clave, valor, descripcion) values
	('evolucion_copias', '20', 'Copias adicionales que consume cada evolución de carta')
on conflict (clave) do nothing;

create table if not exists public.evoluciones (
	id bigserial primary key,
	usuario uuid not null references auth.users (id) on delete cascade,
	carta uuid not null,
	carta_id text not null,
	desde smallint not null,
	hasta smallint not null,
	consumidas jsonb not null,
	creado timestamptz not null default now()
);
alter table public.evoluciones enable row level security;
drop policy if exists evoluciones_leer on public.evoluciones;
create policy evoluciones_leer on public.evoluciones for select to authenticated using (usuario = auth.uid() or public.es_admin());
revoke all on public.evoluciones from anon, authenticated;
grant select on public.evoluciones to authenticated;

-- Id de carta que recibe el motor de combate (con la rareza evolucionada).
create or replace function public.carta_motor(p_carta_id text, p_rareza_evo smallint) returns text
language sql immutable as $$
	select case when p_rareza_evo is null then p_carta_id else p_carta_id || '@' || p_rareza_evo end
$$;

-- Evoluciona la carta principal p_carta (copia del jugador).
create or replace function public.mp_evolucionar(p_carta uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); c public.cartas_online; k public.catalogo_cartas; v_actual int; v_n int;
	v_ids uuid[]; v_cuantas int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('coleccion:' || v_uid::text, 0));
	select * into c from public.cartas_online where id = p_carta for update;
	if not found or c.dueno is distinct from v_uid then raise exception 'Esa carta no es tuya.'; end if;
	select * into k from public.catalogo_cartas where id = c.carta_id;
	if not found or k.tipo not in (0, 3) then raise exception 'Solo evolucionan Personajes y Equipamientos.'; end if;
	v_actual := coalesce(c.rareza_evo, k.rareza);
	if v_actual >= 4 then raise exception 'Esta carta ya es Mítica: es la rareza máxima.'; end if;
	v_n := coalesce(public.mp_cfg('evolucion_copias'), 20);
	select array_agg(id) into v_ids from (
		select id from public.cartas_online
		where dueno = v_uid and carta_id = c.carta_id and id <> c.id and not shiny and rareza_evo is null
			and mazo is null and not coalesce(bloqueo_intercambio, false)
		order by obtenida desc, id limit v_n for update) x;
	v_cuantas := coalesce(array_length(v_ids, 1), 0);
	if v_cuantas < v_n then
		raise exception 'Necesitás % copias libres de esta carta (fuera de los mazos y sin ser Shiny); tenés %.', v_n, v_cuantas;
	end if;
	delete from public.cartas_online where id = any (v_ids);
	update public.cartas_online set rareza_evo = v_actual + 1 where id = c.id;
	insert into public.evoluciones (usuario, carta, carta_id, desde, hasta, consumidas)
		values (v_uid, c.id, c.carta_id, v_actual, v_actual + 1, to_jsonb(v_ids));
	perform public.mp_auditar('evolucion', v_uid, c.id,
		jsonb_build_object('carta', c.carta_id, 'desde', v_actual, 'hasta', v_actual + 1, 'consumidas', v_n));
	return jsonb_build_object('carta', c.id, 'carta_id', c.carta_id, 'desde', v_actual, 'hasta', v_actual + 1, 'consumidas', v_n);
end $$;
revoke all on function public.mp_evolucionar(uuid) from public, anon;
grant execute on function public.mp_evolucionar(uuid) to authenticated;

-- Los mazos que van al motor (PvP y contra la IA) llevan la rareza evolucionada.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_mazo_contenido(uuid, smallint)'::regprocedure);
	if position('carta_motor' in d) = 0 then
		d := replace(d, '''carta'', carta_id,', '''carta'', public.carta_motor(carta_id, rareza_evo),');
		execute d;
	end if;
	d := pg_get_functiondef('public.pve_crear(integer,integer)'::regprocedure);
	if position('carta_motor' in d) = 0 then
		d := replace(d, 'select jsonb_agg(carta_id order by obtenida, id), count(*) into v_mazo, v_cant',
			'select jsonb_agg(public.carta_motor(carta_id, rareza_evo) order by obtenida, id), count(*) into v_mazo, v_cant');
		execute d;
	end if;
end $$;

-- Las cartas evolucionadas no se venden (se perdería la evolución por error).
do $$
declare d text;
begin
	d := pg_get_functiondef('public.coleccion_vender(uuid[])'::regprocedure);
	if position('rareza_evo' in d) = 0 then
		d := replace(d, '	if exists (select 1 from public.cartas_online where id = any(p_cartas) and bloqueo_intercambio is not null) then',
'	if exists (select 1 from public.cartas_online where id = any(p_cartas) and rareza_evo is not null) then
		raise exception ''Las cartas evolucionadas no se pueden vender.'';
	end if;
	if exists (select 1 from public.cartas_online where id = any(p_cartas) and bloqueo_intercambio is not null) then');
		execute d;
	end if;
end $$;
