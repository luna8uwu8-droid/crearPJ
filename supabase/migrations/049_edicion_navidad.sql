-- =============================================================================
-- Maledicta TCG · 049: Edición Navidad.
--  · 5 cartas Épicas nuevas (edición "navidad").
--  · Cualquier carta de cualquier sobre tiene 1 % de probabilidad de ser una carta de
--    Navidad (al azar entre las 5). El resto del sorteo (rareza, carta, shiny) no cambia.
--  · Las cartas de una edición especial nunca salen por el sorteo normal, ni como
--    premio de carta al azar del Pase, y la garantía de la caja no las reemplaza.
--  · Para apagar la edición: update public.ediciones_especiales set activa = false where id = 'navidad';
-- =============================================================================

alter table public.catalogo_cartas add column if not exists edicion text;

create table if not exists public.ediciones_especiales (
	id text primary key,
	nombre text not null,
	prob numeric not null check (prob >= 0 and prob <= 1),
	activa boolean not null default true,
	creada timestamptz not null default now()
);
alter table public.ediciones_especiales enable row level security;
drop policy if exists ediciones_especiales_leer on public.ediciones_especiales;
create policy ediciones_especiales_leer on public.ediciones_especiales for select to anon, authenticated using (true);
grant select on public.ediciones_especiales to anon, authenticated;
grant select on public.ediciones_especiales to service_role;

insert into public.ediciones_especiales (id, nombre, prob, activa) values ('navidad', 'Navidad', 0.01, true)
on conflict (id) do update set nombre = excluded.nombre, prob = excluded.prob, activa = excluded.activa;

insert into public.catalogo_cartas (id, nombre, rareza, tipo, coste, shiny_posible, activa, precio_venta, edicion) values
	('aethelon_el_grunon_navideno', 'Aethelon el Gruñón Navideño', 2, 0, 4, true, true, 20, 'navidad'),
	('lyra_copos_de_nieve', 'Lyra Copos de Nieve', 2, 0, 3, true, true, 20, 'navidad'),
	('noire_noche_de_galletas_y_leche', 'Noire Noche de Galletas y Leche', 2, 0, 3, true, true, 20, 'navidad'),
	('santa_vidar', 'Santa Vidar', 2, 0, 3, true, true, 20, 'navidad'),
	('seth_buenas_intenciones', 'Seth Buenas Intenciones', 2, 0, 4, true, true, 20, 'navidad')
on conflict (id) do update set nombre = excluded.nombre, rareza = excluded.rareza, tipo = excluded.tipo,
	coste = excluded.coste, activa = true, precio_venta = excluded.precio_venta, edicion = excluded.edicion;

-- ---------------------------------------------------------------- abrir sobre
create or replace function public.mp_abrir_sobre_online(p_sobre text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
	v_uid uuid := auth.uid(); s public.catalogo_sobres; v_cant int; v_peso_g numeric;
	v_grupos jsonb := '{}'; v_grupos_g jsonb := '{}'; v_total numeric; v_tiro numeric; v_clave text;
	v_rareza int; v_grimorio boolean; v_carta text; v_shiny boolean; v_id uuid; v_res jsonb := '[]';
	v_mezcla boolean; i int; k text; v_n_nuevas int := 0; v_ed public.ediciones_especiales;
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

	v_mezcla := exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and tipo in (4, 5))
		and exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and tipo not in (4, 5));
	-- Pesos de los grupos que tienen cartas.
	for k in select jsonb_object_keys(s.pesos) loop
		if exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and rareza = k::int and (not v_mezcla or tipo not in (4, 5)))
				and (s.pesos ->> k)::numeric > 0 then
			v_grupos := v_grupos || jsonb_build_object(k, (s.pesos ->> k)::numeric);
		end if;
		if v_mezcla and exists (select 1 from public.catalogo_cartas where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and rareza = k::int and tipo in (4, 5))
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
		-- 0) edición especial: cada carta del sobre tiene su probabilidad propia (Navidad: 1 %)
		v_carta := null;
		for v_ed in select * from public.ediciones_especiales where activa and prob > 0 order by random() loop
			if random() < v_ed.prob then
				select id into v_carta from public.catalogo_cartas where activa and edicion = v_ed.id order by random() limit 1;
				exit when v_carta is not null;
			end if;
		end loop;
		if v_carta is null then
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
			-- 3) carta
			select id into v_carta from public.catalogo_cartas
				where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and rareza = v_rareza
					and (not v_mezcla or (tipo in (4, 5)) = v_grimorio)
				order by random() limit 1;
			if s.max_nuevas is not null and v_carta = any(coalesce(s.nuevas, '{}')) then
				if v_n_nuevas >= s.max_nuevas then
					v_carta := null;
					select id into v_carta from public.catalogo_cartas
						where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and not (id = any(s.nuevas)) and rareza = v_rareza
						order by random() limit 1;
					if v_carta is null then
						select id into v_carta from public.catalogo_cartas
							where activa and edicion is null and (s.cartas is null or id = any(s.cartas)) and not (id = any(s.nuevas)) and rareza = 0
							order by random() limit 1;
					end if;
				else
					v_n_nuevas := v_n_nuevas + 1;
				end if;
			end if;
		end if;
		-- 4) shiny
		v_shiny := random() < s.prob_shiny and (select shiny_posible from public.catalogo_cartas where id = v_carta);
		insert into public.cartas_online (dueno, carta_id, shiny, origen)
			values (v_uid, v_carta, v_shiny, 'sobre:' || p_sobre) returning id, shiny into v_id, v_shiny;
		v_res := v_res || jsonb_build_array(jsonb_build_object('id', v_id, 'carta', v_carta, 'shiny', v_shiny));
	end loop;
	v_res := public.mp_aplicar_garantia(v_uid, p_sobre, v_res);
	perform public.pase_evento(v_uid, 'sobre_abierto');
	perform public.mp_auditar('abrir_sobre', v_uid, null, jsonb_build_object('sobre', p_sobre, 'cartas', v_res));
	return jsonb_build_object('cartas', v_res, 'quedan', v_cant - 1);
end $function$;

-- ---------------------------------------------------------------- garantía de la caja
-- Igual que antes, pero nunca reemplaza una carta de edición especial (ni la usa como reemplazo).
create or replace function public.mp_aplicar_garantia(p_uid uuid, p_sobre text, p_cartas jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare g public.cajas_garantia; s public.catalogo_sobres; v_res jsonb := p_cartas; v_leg int := 0; v_shiny int := 0;
	i int; e jsonb; v_forzar_leg int; v_carta text; v_nuevas int := 0; v_idx int; v_rar int;
begin
	if p_sobre not in ('booster_inauguracion', 'sobre_nuevo_ejercito') then return v_res; end if;
	select * into g from public.cajas_garantia where usuario = p_uid and sobre = 'caja' for update;
	if not found or g.sobres_restantes <= 0 then return v_res; end if;
	select * into s from public.catalogo_sobres where id = p_sobre;
	for i in 0 .. jsonb_array_length(v_res) - 1 loop
		e := v_res -> i;
		if (select rareza from public.catalogo_cartas where id = e ->> 'carta') = 3 then v_leg := v_leg + 1; end if;
		if (e ->> 'shiny')::boolean then v_shiny := v_shiny + 1; end if;
		if (e ->> 'carta') = any(coalesce(s.nuevas, '{}')) then v_nuevas := v_nuevas + 1; end if;
	end loop;
	v_forzar_leg := greatest(0, (g.legendarias_pendientes - v_leg) - (g.sobres_restantes - 1));
	if g.sobres_restantes = 1 then v_forzar_leg := greatest(0, g.legendarias_pendientes - v_leg); end if;
	while v_forzar_leg > 0 loop
		-- Qué carta reemplazar: una no Legendaria (si el sobre ya tiene el máximo de nuevas, una nueva).
		v_idx := null;
		for i in 0 .. jsonb_array_length(v_res) - 1 loop
			e := v_res -> i;
			v_rar := coalesce((select rareza from public.catalogo_cartas where id = e ->> 'carta'), 3);
			if v_rar < 3 and (select edicion from public.catalogo_cartas where id = e ->> 'carta') is null
					and (s.max_nuevas is null or v_nuevas < s.max_nuevas
					or (e ->> 'carta') = any(coalesce(s.nuevas, '{}'))) then
				v_idx := i;
				exit;
			end if;
		end loop;
		exit when v_idx is null;
		select id into v_carta from public.catalogo_cartas c where c.activa and c.edicion is null and c.rareza = 3
			and (s.cartas is null or c.id = any(s.cartas)) order by random() limit 1;
		exit when v_carta is null;
		e := v_res -> v_idx;
		if s.nuevas is not null and not ((e ->> 'carta') = any(s.nuevas)) and v_carta = any(s.nuevas) then
			v_nuevas := v_nuevas + 1;
		end if;
		update public.cartas_online set carta_id = v_carta,
			shiny = shiny and (select shiny_posible from public.catalogo_cartas where id = v_carta)
			where id = (e ->> 'id')::uuid;
		v_res := jsonb_set(v_res, array[v_idx::text], jsonb_build_object('id', e ->> 'id', 'carta', v_carta,
			'shiny', (select shiny from public.cartas_online where id = (e ->> 'id')::uuid)));
		v_leg := v_leg + 1;
		v_forzar_leg := v_forzar_leg - 1;
	end loop;
	if g.sobres_restantes = 1 and g.shiny_pendientes - v_shiny > 0 then
		for i in 0 .. jsonb_array_length(v_res) - 1 loop
			exit when g.shiny_pendientes - v_shiny <= 0;
			e := v_res -> i;
			if not (e ->> 'shiny')::boolean and (select shiny_posible from public.catalogo_cartas where id = e ->> 'carta') then
				update public.cartas_online set shiny = true where id = (e ->> 'id')::uuid;
				v_res := jsonb_set(v_res, array[i::text, 'shiny'], 'true'::jsonb);
				v_shiny := v_shiny + 1;
			end if;
		end loop;
	end if;
	update public.cajas_garantia set
		sobres_restantes = sobres_restantes - 1,
		detalle = case when coalesce((detalle ->> p_sobre)::int, 0) > 0
			then jsonb_set(detalle, array[p_sobre], to_jsonb((detalle ->> p_sobre)::int - 1)) else detalle end,
		legendarias_pendientes = greatest(0, legendarias_pendientes - v_leg),
		shiny_pendientes = greatest(0, shiny_pendientes - v_shiny),
		actualizado = now()
		where usuario = p_uid and sobre = 'caja';
	delete from public.cajas_garantia where usuario = p_uid and sobre = 'caja' and sobres_restantes <= 0;
	return v_res;
end $function$;

-- ---------------------------------------------------------------- Pase: carta al azar
create or replace function public.pase_entregar(p_usuario uuid, r pase_recompensas)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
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
			select id into v_carta from public.catalogo_cartas where activa and edicion is null and rareza = r.rareza order by random() limit 1;
			insert into public.cartas_online (dueno, carta_id, shiny, origen)
				values (p_usuario, v_carta, false, 'pase:' || r.temporada) returning id, shiny into v_id, v_shiny;
			v_cartas := v_cartas || jsonb_build_array(jsonb_build_object('id', v_id, 'carta', v_carta, 'shiny', v_shiny));
		end loop;
		return jsonb_build_object('cartas', v_cartas);
	elsif r.tipo = 'lunas' then
		perform public.aplicar_movimiento(p_usuario, r.cantidad, 'premio_pase',
			format('pase:%s:%s:%s:%s', p_usuario, r.temporada, r.nivel, r.linea),
			format('Pase de Batalla %s · nivel %s', r.temporada, r.nivel));
		return jsonb_build_object('lunas', r.cantidad);
	end if;
	raise exception 'Recompensa desconocida.';
end $function$;
