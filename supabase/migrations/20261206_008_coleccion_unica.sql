-- =============================================================================
-- Maledicta TCG · Colección única (autor, 06/12/2026)
--
-- Ya no hay cartas "online" y cartas "de un jugador": hay UNA colección por
-- cuenta, en el servidor (cartas_online / mazos_online / sobres_online), que se
-- usa en la campaña y en el multijugador. El oro también vive en el servidor.
--
-- - coleccion_iniciar(p_local): al entrar con Discord. La primera vez pasa (una
--   sola vez) lo que el jugador tenía en el navegador: cartas, sobres y oro. Si
--   la cuenta ya había recibido el kit inicial online, las cartas del kit del
--   navegador no se duplican. Si no había nada en el navegador, entrega el kit.
-- - oro_comprar_sobres, coleccion_vender, campania_premio: todo cambio de oro,
--   cartas o sobres pasa por el servidor.
-- Valores marcados como PROVISIONAL: confirmar con el autor.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Precios (copiados de card_system_config.tres y de los sobres del juego)
-- ---------------------------------------------------------------------------
alter table public.catalogo_cartas add column if not exists precio_venta int;
update public.catalogo_cartas set precio_venta = case rareza when 0 then 4 when 1 then 9 when 2 then 20 when 3 then 50 end
	where precio_venta is null;
alter table public.catalogo_sobres add column if not exists precio_oro int;
update public.catalogo_sobres set precio_oro = 300 where id = 'booster_inauguracion' and precio_oro is null;

insert into public.mp_config (clave, valor) values
	('precio_venta_shiny', to_jsonb(120)),
	('oro_inicial', to_jsonb(500)),
	('oro_maximo_migracion', to_jsonb(1000000)),          -- PROVISIONAL
	('sobres_maximo_migracion', to_jsonb(500)),           -- PROVISIONAL (por tipo)
	('campania_oro_repeticion_dia', to_jsonb(250)),       -- PROVISIONAL (oro por victorias repetidas por día)
	('campania_segundos_entre_premios', to_jsonb(20))     -- PROVISIONAL
	on conflict (clave) do nothing;

-- ---------------------------------------------------------------------------
-- Oro
-- ---------------------------------------------------------------------------
create table if not exists public.oro_jugadores (
	usuario uuid primary key references auth.users (id) on delete cascade,
	oro bigint not null default 0 check (oro >= 0),
	actualizado timestamptz not null default now()
);
create table if not exists public.movimientos_oro (
	id bigserial primary key,
	usuario uuid not null references auth.users (id) on delete cascade,
	cantidad bigint not null,
	oro_resultante bigint not null,
	tipo text not null,
	detalle text,
	referencia text,
	creado timestamptz not null default now()
);
create unique index if not exists movimientos_oro_ref on public.movimientos_oro (usuario, tipo, referencia) where referencia is not null;
create index if not exists movimientos_oro_usuario on public.movimientos_oro (usuario, creado desc);

alter table public.oro_jugadores enable row level security;
alter table public.movimientos_oro enable row level security;
drop policy if exists oro_leer on public.oro_jugadores;
create policy oro_leer on public.oro_jugadores for select to authenticated using (usuario = auth.uid() or public.es_admin());
drop policy if exists movimientos_oro_leer on public.movimientos_oro;
create policy movimientos_oro_leer on public.movimientos_oro for select to authenticated using (usuario = auth.uid() or public.es_admin());
revoke all on public.oro_jugadores, public.movimientos_oro from anon, authenticated;
grant select on public.oro_jugadores, public.movimientos_oro to authenticated;

-- Único lugar que cambia el oro. Interno (no lo puede llamar el juego).
create or replace function public.oro_mover(p_usuario uuid, p_cantidad bigint, p_tipo text, p_detalle text, p_ref text default null)
returns bigint language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
	insert into public.oro_jugadores (usuario, oro) values (p_usuario, 0) on conflict do nothing;
	select oro into v from public.oro_jugadores where usuario = p_usuario for update;
	if v + p_cantidad < 0 then raise exception 'No te alcanza el oro.'; end if;
	update public.oro_jugadores set oro = oro + p_cantidad, actualizado = now() where usuario = p_usuario returning oro into v;
	insert into public.movimientos_oro (usuario, cantidad, oro_resultante, tipo, detalle, referencia)
		values (p_usuario, p_cantidad, v, p_tipo, left(coalesce(p_detalle, ''), 200), p_ref);
	return v;
end $$;

-- ---------------------------------------------------------------------------
-- Migración única y kit
-- ---------------------------------------------------------------------------
alter table public.colecciones_online add column if not exists migrado timestamptz;
alter table public.colecciones_online add column if not exists migracion jsonb;

create or replace function public.coleccion_estado() returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object(
		'oro', coalesce((select oro from public.oro_jugadores where usuario = auth.uid()), 0),
		'migrado', (select migrado is not null from public.colecciones_online where usuario = auth.uid()),
		'kit', (select kit_entregado is not null from public.colecciones_online where usuario = auth.uid()))
$$;

-- p_local: { cartas: [{carta, shiny, origen}], sobres: {id: cantidad}, oro: n } o null si no había nada.
create or replace function public.coleccion_iniciar(p_local jsonb default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
	v_uid uuid := auth.uid(); v_col public.colecciones_online; v_libre int; v_cartas int := 0; v_omitidas int := 0;
	v_oro bigint; v_kit_previo boolean; c jsonb; k text; v_n int; v_max_sobres int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('coleccion_iniciar:' || v_uid::text, 0));
	insert into public.colecciones_online (usuario) values (v_uid) on conflict (usuario) do nothing;
	select * into v_col from public.colecciones_online where usuario = v_uid for update;
	if v_col.migrado is not null then
		return public.coleccion_estado() || jsonb_build_object('migrado_ahora', false);
	end if;
	insert into public.mazos_online (usuario, indice, nombre)
		select v_uid, i, case when i = 0 then 'Mazo inicial' else 'Mazo ' || (i + 1) end from generate_series(0, 4) i
		on conflict do nothing;
	v_kit_previo := v_col.kit_entregado is not null;

	if p_local is not null and jsonb_typeof(p_local -> 'cartas') = 'array' and jsonb_array_length(p_local -> 'cartas') > 0 then
		-- Cartas del navegador (una sola vez). Se validan contra el catálogo.
		v_libre := public.mp_cfg('max_cartas_online') - (select count(*) from public.cartas_online where dueno = v_uid);
		for c in select * from jsonb_array_elements(p_local -> 'cartas') loop
			if v_kit_previo and coalesce(c ->> 'origen', '') = 'inicial' then
				v_omitidas := v_omitidas + 1;   -- el kit ya lo tenía en la colección online
				continue;
			end if;
			if v_libre <= 0 then v_omitidas := v_omitidas + 1; continue; end if;
			if not exists (select 1 from public.catalogo_cartas where id = c ->> 'carta') then
				v_omitidas := v_omitidas + 1; continue;
			end if;
			insert into public.cartas_online (dueno, carta_id, shiny, mazo, origen)
				values (v_uid, c ->> 'carta', coalesce((c ->> 'shiny')::boolean, false), null,
					'navegador:' || left(coalesce(c ->> 'origen', ''), 40));
			v_cartas := v_cartas + 1;
			v_libre := v_libre - 1;
		end loop;
		-- Las cartas del kit del navegador cuentan como el kit inicial.
		if not v_kit_previo then
			update public.colecciones_online set kit_entregado = now() where usuario = v_uid;
		end if;
		-- Sobres sin abrir.
		v_max_sobres := public.mp_cfg('sobres_maximo_migracion');
		if jsonb_typeof(p_local -> 'sobres') = 'object' then
			for k in select jsonb_object_keys(p_local -> 'sobres') loop
				v_n := least(greatest(coalesce((p_local -> 'sobres' ->> k)::int, 0), 0), v_max_sobres);
				if v_n > 0 and exists (select 1 from public.catalogo_sobres where id = k) then
					insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, k, v_n)
						on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
				end if;
			end loop;
		end if;
		v_oro := least(greatest(coalesce((p_local ->> 'oro')::bigint, 0), 0), public.mp_cfg('oro_maximo_migracion'));
	else
		-- Jugador nuevo: kit inicial y oro inicial.
		if not v_kit_previo then
			perform public.mp_reclamar_kit_inicial();
		end if;
		v_oro := public.mp_cfg('oro_inicial');
	end if;

	if not exists (select 1 from public.oro_jugadores where usuario = v_uid) then
		perform public.oro_mover(v_uid, v_oro, 'inicial', 'Oro al unificar la colección');
	end if;
	update public.colecciones_online set migrado = now(),
		migracion = jsonb_build_object('cartas', v_cartas, 'omitidas', v_omitidas, 'oro', v_oro)
		where usuario = v_uid;
	perform public.mp_auditar('coleccion_unificada', v_uid, null,
		jsonb_build_object('cartas', v_cartas, 'omitidas', v_omitidas, 'oro', v_oro));
	return public.coleccion_estado() || jsonb_build_object('migrado_ahora', true, 'cartas_pasadas', v_cartas,
		'cartas_omitidas', v_omitidas);
end $$;

-- ---------------------------------------------------------------------------
-- Compra de sobres con oro (idempotente por referencia)
-- ---------------------------------------------------------------------------
create or replace function public.oro_comprar_sobres(p_sobre text, p_cantidad int, p_referencia text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); s public.catalogo_sobres; v_oro bigint; v_ref text;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_cantidad is null or p_cantidad < 1 or p_cantidad > 100 then raise exception 'Cantidad inválida.'; end if;
	if p_referencia is null or char_length(p_referencia) > 64 then raise exception 'Referencia inválida.'; end if;
	select * into s from public.catalogo_sobres where id = p_sobre and activo;
	if not found or s.precio_oro is null or s.precio_oro < 0 then raise exception 'Ese sobre no se vende por oro.'; end if;
	v_ref := 'sobres:' || p_referencia;
	perform pg_advisory_xact_lock(hashtextextended('oro:' || v_uid::text, 0));
	if exists (select 1 from public.movimientos_oro where usuario = v_uid and tipo = 'compra_sobres' and referencia = v_ref) then
		return jsonb_build_object('oro', (select oro from public.oro_jugadores where usuario = v_uid), 'repetida', true);
	end if;
	v_oro := public.oro_mover(v_uid, -(s.precio_oro::bigint * p_cantidad), 'compra_sobres',
		p_cantidad || ' × ' || s.nombre, v_ref);
	insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, p_sobre, p_cantidad)
		on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
	return jsonb_build_object('oro', v_oro, 'repetida', false);
end $$;

-- ---------------------------------------------------------------------------
-- Venta de cartas (si están en un mazo, se sacan; no si están en un intercambio)
-- ---------------------------------------------------------------------------
create or replace function public.coleccion_vender(p_cartas uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_total bigint := 0; v_n int; v_oro bigint; v_shiny int := public.mp_cfg('precio_venta_shiny');
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	v_n := coalesce(array_length(p_cartas, 1), 0);
	if v_n = 0 or v_n > 100 then raise exception 'Elegí entre 1 y 100 cartas.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('oro:' || v_uid::text, 0));
	perform 1 from public.cartas_online where id = any(p_cartas) order by id for update;
	if (select count(*) from public.cartas_online where id = any(p_cartas) and dueno = v_uid) <> (select count(distinct x) from unnest(p_cartas) x) then
		raise exception 'Alguna carta no es tuya.';
	end if;
	if exists (select 1 from public.cartas_online where id = any(p_cartas) and bloqueo_intercambio is not null) then
		raise exception 'Una carta está ofrecida en un intercambio: sacala de la oferta primero.';
	end if;
	if exists (select 1 from public.cartas_online where id = any(p_cartas) and mazo is not null)
			and exists (select 1 from public.mp_ocupacion where usuario = v_uid and tipo = 'combate') then
		raise exception 'No podés vender cartas de tus mazos durante un combate.';
	end if;
	select coalesce(sum(case when c.shiny then v_shiny else coalesce(k.precio_venta, 0) end), 0) into v_total
		from public.cartas_online c join public.catalogo_cartas k on k.id = c.carta_id
		where c.id = any(p_cartas);
	delete from public.cartas_online where id = any(p_cartas) and dueno = v_uid;
	v_oro := public.oro_mover(v_uid, v_total, 'venta_cartas', v_n || ' carta(s) vendida(s)');
	return jsonb_build_object('oro', v_oro, 'ganado', v_total, 'vendidas', v_n);
end $$;

-- ---------------------------------------------------------------------------
-- Premios de la campaña (contra la IA)
-- ---------------------------------------------------------------------------
create table if not exists public.campania_enemigos (
	id text primary key,
	oro_victoria int not null default 0,
	oro_primera int not null default 0,
	sobres_primera jsonb not null default '{}',
	sobres_repeticion jsonb not null default '{}',
	activo boolean not null default true
);
-- Copiado de resources/enemies/*.tres (los de prueba DEV no dan premios).
insert into public.campania_enemigos (id, oro_victoria, oro_primera, sobres_primera, sobres_repeticion) values
	('arcecos', 0, 500, '{"booster_inauguracion": 2}', '{}'),
	('ophelia', 25, 0, '{"booster_inauguracion": 1}', '{}'),
	('revorn', 25, 0, '{"booster_inauguracion": 1}', '{}'),
	('shinna', 25, 0, '{"booster_inauguracion": 1}', '{}'),
	('vladimir', 25, 0, '{"booster_inauguracion": 1}', '{}')
	on conflict (id) do nothing;
create table if not exists public.campania_victorias (
	usuario uuid not null references auth.users (id) on delete cascade,
	enemigo text not null,
	victorias int not null default 0,
	primera timestamptz,
	ultima timestamptz,
	primary key (usuario, enemigo)
);
create table if not exists public.campania_oro_dia (
	usuario uuid not null references auth.users (id) on delete cascade,
	dia date not null,
	oro int not null default 0,
	primary key (usuario, dia)
);
alter table public.campania_enemigos enable row level security;
alter table public.campania_victorias enable row level security;
alter table public.campania_oro_dia enable row level security;
drop policy if exists campania_enemigos_leer on public.campania_enemigos;
create policy campania_enemigos_leer on public.campania_enemigos for select to authenticated using (true);
drop policy if exists campania_victorias_leer on public.campania_victorias;
create policy campania_victorias_leer on public.campania_victorias for select to authenticated using (usuario = auth.uid());
revoke all on public.campania_enemigos, public.campania_victorias, public.campania_oro_dia from anon, authenticated;
grant select on public.campania_enemigos, public.campania_victorias to authenticated;

create or replace function public.campania_premio(p_enemigo text, p_victoria boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
	v_uid uuid := auth.uid(); e public.campania_enemigos; v_primera boolean; v_oro int := 0; v_tope int; v_dado int;
	v_sobres jsonb := '{}'; k text; v_ultima timestamptz; v_saldo bigint;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into e from public.campania_enemigos where id = p_enemigo and activo;
	if not found or not coalesce(p_victoria, false) then
		return jsonb_build_object('primera', false, 'oro', 0, 'sobres', '{}'::jsonb);
	end if;
	perform pg_advisory_xact_lock(hashtextextended('oro:' || v_uid::text, 0));
	select ultima into v_ultima from public.campania_victorias where usuario = v_uid and enemigo = p_enemigo;
	v_primera := not found;
	if not v_primera and v_ultima > now() - make_interval(secs => public.mp_cfg('campania_segundos_entre_premios')) then
		raise exception 'Esperá unos segundos antes de reclamar otro premio.';
	end if;
	insert into public.campania_victorias (usuario, enemigo, victorias, primera, ultima)
		values (v_uid, p_enemigo, 1, now(), now())
		on conflict (usuario, enemigo) do update set victorias = public.campania_victorias.victorias + 1, ultima = now();

	if v_primera then
		v_oro := e.oro_victoria + e.oro_primera;
		v_sobres := e.sobres_primera;
	else
		-- Victorias repetidas: oro con tope diario (evita sumar oro sin jugar).
		v_tope := public.mp_cfg('campania_oro_repeticion_dia');
		insert into public.campania_oro_dia (usuario, dia, oro) values (v_uid, current_date, 0) on conflict do nothing;
		select oro into v_dado from public.campania_oro_dia where usuario = v_uid and dia = current_date for update;
		v_oro := greatest(0, least(e.oro_victoria, v_tope - v_dado));
		update public.campania_oro_dia set oro = oro + v_oro where usuario = v_uid and dia = current_date;
	end if;
	for k in select jsonb_object_keys(e.sobres_repeticion) loop
		v_sobres := jsonb_set(v_sobres, array[k], to_jsonb(coalesce((v_sobres ->> k)::int, 0) + (e.sobres_repeticion ->> k)::int));
	end loop;
	if v_oro > 0 then
		v_saldo := public.oro_mover(v_uid, v_oro, 'campania', 'Victoria contra ' || p_enemigo);
	end if;
	for k in select jsonb_object_keys(v_sobres) loop
		if (v_sobres ->> k)::int > 0 and exists (select 1 from public.catalogo_sobres where id = k) then
			insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, k, (v_sobres ->> k)::int)
				on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
		end if;
	end loop;
	return jsonb_build_object('primera', v_primera, 'oro', v_oro, 'sobres', v_sobres,
		'oro_total', coalesce(v_saldo, (select oro from public.oro_jugadores where usuario = v_uid)));
end $$;

-- ---------------------------------------------------------------------------
-- Permisos
-- ---------------------------------------------------------------------------
revoke all on function public.oro_mover(uuid, bigint, text, text, text) from public, anon, authenticated;
revoke all on function public.coleccion_estado(), public.coleccion_iniciar(jsonb), public.oro_comprar_sobres(text, int, text),
	public.coleccion_vender(uuid[]), public.campania_premio(text, boolean) from public, anon;
grant execute on function public.coleccion_estado(), public.coleccion_iniciar(jsonb), public.oro_comprar_sobres(text, int, text),
	public.coleccion_vender(uuid[]), public.campania_premio(text, boolean) to authenticated;

do $$ begin
	if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'oro_jugadores') then
		alter publication supabase_realtime add table public.oro_jugadores;
	end if;
end $$;
