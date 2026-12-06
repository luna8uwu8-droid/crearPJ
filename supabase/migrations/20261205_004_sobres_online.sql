-- =============================================================================
-- Maledicta TCG · Migración 004 · Sobres de la colección ONLINE
-- Los sobres comprados con Lunas van a la colección online y se abren en el
-- SERVIDOR (el juego no puede elegir ni inventar cartas). Misma lógica que
-- scripts/boosters/booster_opener.gd:
--   1) se sortea el grupo por rareza (pesos 70/20/8/2) y, si el sobre mezcla el
--      Grimorio, "Magia o Trampa" es un grupo más con el peso de las Épicas;
--   2) dentro del grupo se sortea la rareza del Grimorio con los mismos pesos;
--   3) se sortea la carta (todas pesan igual) y si sale Shiny (1%).
-- =============================================================================

create table if not exists public.catalogo_sobres (
	id text primary key,
	nombre text not null,
	precio_lunas int not null check (precio_lunas > 0),
	cartas_por_sobre int not null check (cartas_por_sobre between 1 and 15),
	pesos jsonb not null,                 -- {"0":70,"1":20,"2":8,"3":2}
	peso_grimorio numeric,                -- null = el peso de las Épicas
	prob_shiny numeric not null default 0.01,
	activo boolean not null default true
);
alter table public.catalogo_sobres enable row level security;
drop policy if exists sobres_cat_leer on public.catalogo_sobres;
create policy sobres_cat_leer on public.catalogo_sobres for select to authenticated, anon using (true);
grant select on public.catalogo_sobres to anon, authenticated;

insert into public.catalogo_sobres (id, nombre, precio_lunas, cartas_por_sobre, pesos, peso_grimorio, prob_shiny)
values ('booster_inauguracion', 'Sobre Inauguración', 22, 5, '{"0":70,"1":20,"2":8,"3":2}', null, 0.01)
on conflict (id) do update set nombre = excluded.nombre, precio_lunas = excluded.precio_lunas,
	cartas_por_sobre = excluded.cartas_por_sobre, pesos = excluded.pesos, prob_shiny = excluded.prob_shiny;

create table if not exists public.sobres_online (
	usuario uuid not null references auth.users(id) on delete cascade,
	sobre text not null references public.catalogo_sobres(id),
	cantidad int not null default 0 check (cantidad >= 0),
	primary key (usuario, sobre)
);
alter table public.sobres_online enable row level security;
drop policy if exists sobres_online_leer on public.sobres_online;
create policy sobres_online_leer on public.sobres_online for select to authenticated using (usuario = auth.uid());
grant select on public.sobres_online to authenticated;
revoke insert, update, delete on public.sobres_online from anon, authenticated;

-- Compra con Lunas: cobra y acredita en una sola transacción. Con la misma
-- referencia no se cobra dos veces (si se corta internet, reintentar es seguro).
create or replace function public.mp_comprar_sobres_online(p_sobre text, p_cantidad int, p_referencia text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); s public.catalogo_sobres; v_ref text; v_saldo bigint; v_total int;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if p_cantidad is null or p_cantidad < 1 or p_cantidad > 10 then raise exception 'Se pueden comprar de 1 a 10 sobres por vez.'; end if;
	if p_referencia is null or char_length(p_referencia) < 8 or char_length(p_referencia) > 64 then raise exception 'Referencia inválida.'; end if;
	select * into s from public.catalogo_sobres where id = p_sobre and activo;
	if not found then raise exception 'Ese sobre no está a la venta.'; end if;
	v_ref := v_uid::text || ':' || p_referencia;
	perform pg_advisory_xact_lock(hashtextextended('mp_compra:' || v_ref, 0));
	if exists (select 1 from public.movimientos_luna where tipo = 'gasto' and referencia = v_ref) then
		select saldo into v_saldo from public.saldos_luna where usuario = v_uid;
		return jsonb_build_object('repetida', true, 'saldo', v_saldo,
			'sobres', (select cantidad from public.sobres_online where usuario = v_uid and sobre = p_sobre));
	end if;
	v_total := s.precio_lunas * p_cantidad;
	v_saldo := public.aplicar_movimiento(v_uid, -v_total::bigint, 'gasto', v_ref,
		left(p_cantidad || ' × ' || s.nombre || ' (colección online)', 120));
	insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, p_sobre, p_cantidad)
		on conflict (usuario, sobre) do update set cantidad = sobres_online.cantidad + excluded.cantidad;
	perform public.mp_auditar('compra_sobres', v_uid, null, jsonb_build_object('sobre', p_sobre, 'cantidad', p_cantidad, 'lunas', v_total));
	return jsonb_build_object('repetida', false, 'saldo', v_saldo,
		'sobres', (select cantidad from public.sobres_online where usuario = v_uid and sobre = p_sobre));
end $$;

-- Abre un sobre: descuenta 1 y crea las cartas en la colección online.
create or replace function public.mp_abrir_sobre_online(p_sobre text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
	v_uid uuid := auth.uid(); s public.catalogo_sobres; v_cant int; v_peso_g numeric;
	v_grupos jsonb := '{}'; v_grupos_g jsonb := '{}'; v_total numeric; v_tiro numeric; v_clave text;
	v_rareza int; v_grimorio boolean; v_carta text; v_shiny boolean; v_id uuid; v_res jsonb := '[]';
	v_mezcla boolean; i int; k text;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into s from public.catalogo_sobres where id = p_sobre;
	if not found then raise exception 'Ese sobre no existe.'; end if;
	select cantidad into v_cant from public.sobres_online where usuario = v_uid and sobre = p_sobre for update;
	if coalesce(v_cant, 0) < 1 then raise exception 'No tenés sobres de ese tipo para abrir.'; end if;
	if (select count(*) from public.cartas_online where dueno = v_uid) + s.cartas_por_sobre > public.mp_cfg('max_cartas_online') then
		raise exception 'Tu colección online está llena (máximo % cartas).', public.mp_cfg('max_cartas_online');
	end if;
	update public.sobres_online set cantidad = cantidad - 1 where usuario = v_uid and sobre = p_sobre;
	insert into public.colecciones_online (usuario) values (v_uid) on conflict do nothing;

	v_mezcla := exists (select 1 from public.catalogo_cartas where activa and tipo in (4, 5))
		and exists (select 1 from public.catalogo_cartas where activa and tipo not in (4, 5));
	-- Pesos de los grupos que tienen cartas.
	for k in select jsonb_object_keys(s.pesos) loop
		if exists (select 1 from public.catalogo_cartas where activa and rareza = k::int and (not v_mezcla or tipo not in (4, 5)))
				and (s.pesos ->> k)::numeric > 0 then
			v_grupos := v_grupos || jsonb_build_object(k, (s.pesos ->> k)::numeric);
		end if;
		if v_mezcla and exists (select 1 from public.catalogo_cartas where activa and rareza = k::int and tipo in (4, 5))
				and (s.pesos ->> k)::numeric > 0 then
			v_grupos_g := v_grupos_g || jsonb_build_object(k, (s.pesos ->> k)::numeric);
		end if;
	end loop;
	if v_mezcla and v_grupos_g <> '{}'::jsonb then
		v_peso_g := coalesce(s.peso_grimorio, (s.pesos ->> '2')::numeric, 0);
		if v_peso_g > 0 then v_grupos := v_grupos || jsonb_build_object('-1', v_peso_g); end if;
	end if;
	if v_grupos = '{}'::jsonb then raise exception 'Este sobre no tiene cartas que puedan salir.'; end if;

	for i in 1 .. s.cartas_por_sobre loop
		-- 1) grupo
		select sum(value::numeric) into v_total from jsonb_each_text(v_grupos);
		v_tiro := random() * v_total;
		v_clave := null;
		for k in select key from jsonb_each_text(v_grupos) loop
			v_clave := k;
			v_tiro := v_tiro - (v_grupos ->> k)::numeric;
			exit when v_tiro < 0;
		end loop;
		v_grimorio := v_clave = '-1';
		-- 2) rareza dentro del Grimorio
		if v_grimorio then
			select sum(value::numeric) into v_total from jsonb_each_text(v_grupos_g);
			v_tiro := random() * v_total;
			for k in select key from jsonb_each_text(v_grupos_g) loop
				v_clave := k;
				v_tiro := v_tiro - (v_grupos_g ->> k)::numeric;
				exit when v_tiro < 0;
			end loop;
		end if;
		v_rareza := v_clave::int;
		-- 3) carta y shiny
		select id into v_carta from public.catalogo_cartas
			where activa and rareza = v_rareza
				and (not v_mezcla or (tipo in (4, 5)) = v_grimorio)
			order by random() limit 1;
		v_shiny := random() < s.prob_shiny and (select shiny_posible from public.catalogo_cartas where id = v_carta);
		insert into public.cartas_online (dueno, carta_id, shiny, origen)
			values (v_uid, v_carta, v_shiny, 'sobre:' || p_sobre) returning id into v_id;
		v_res := v_res || jsonb_build_array(jsonb_build_object('id', v_id, 'carta', v_carta, 'shiny', v_shiny));
	end loop;
	perform public.mp_auditar('abrir_sobre', v_uid, null, jsonb_build_object('sobre', p_sobre, 'cartas', v_res));
	return jsonb_build_object('cartas', v_res, 'quedan', v_cant - 1);
end $$;

revoke all on function public.mp_comprar_sobres_online(text, int, text) from public, anon;
revoke all on function public.mp_abrir_sobre_online(text) from public, anon;
grant execute on function public.mp_comprar_sobres_online(text, int, text) to authenticated;
grant execute on function public.mp_abrir_sobre_online(text) to authenticated;

do $$ begin
	if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'sobres_online') then
		alter publication supabase_realtime add table public.sobres_online;
	end if;
end $$;
