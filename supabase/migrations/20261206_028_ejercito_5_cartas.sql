-- =============================================================================
-- Maledicta TCG · Sobre Nuevo Ejército: 5 cartas, como máximo 2 de las nuevas.
-- (pedido del autor 06/12/2026)
-- =============================================================================
alter table public.catalogo_sobres add column if not exists nuevas text[];
alter table public.catalogo_sobres add column if not exists max_nuevas int;

update public.catalogo_sobres set cartas_por_sobre = 5, max_nuevas = 2,
	nuevas = array['aethelon', 'dalia_drake', 'hoar', 'khazareth', 'lyra_de_aelthiriel', 'noire',
		'obita_malverna_grimmbook', 'seth_darkheart', 'yukki']
	where id = 'sobre_nuevo_ejercito';

-- Al abrir: cuando ya salieron max_nuevas cartas nuevas, el resto sale de las demás
-- cartas del sobre (de la misma rareza si hay; si no, Común).
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_abrir_sobre_online(text)'::regprocedure);
	if position('v_n_nuevas' in d) = 0 then
		d := replace(d, '	v_mezcla boolean; i int; k text;', '	v_mezcla boolean; i int; k text; v_n_nuevas int := 0;');
		d := replace(d, '		v_shiny := random() < s.prob_shiny',
'		if s.max_nuevas is not null and v_carta = any(coalesce(s.nuevas, ''{}'')) then
			if v_n_nuevas >= s.max_nuevas then
				v_carta := null;
				select id into v_carta from public.catalogo_cartas
					where activa and (s.cartas is null or id = any(s.cartas)) and not (id = any(s.nuevas)) and rareza = v_rareza
					order by random() limit 1;
				if v_carta is null then
					select id into v_carta from public.catalogo_cartas
						where activa and (s.cartas is null or id = any(s.cartas)) and not (id = any(s.nuevas)) and rareza = 0
						order by random() limit 1;
				end if;
			else
				v_n_nuevas := v_n_nuevas + 1;
			end if;
		end if;
		v_shiny := random() < s.prob_shiny');
		if position('v_n_nuevas >= s.max_nuevas' in d) = 0 or position('v_n_nuevas int := 0' in d) = 0 then
			raise exception 'No se pudo aplicar el máximo de cartas nuevas';
		end if;
		execute d;
	end if;
end $$;

-- Garantía de la Booster Box: si tiene que forzar una Legendaria en un Sobre Nuevo
-- Ejército que ya tiene el máximo de cartas nuevas, reemplaza una carta nueva (no Legendaria)
-- en vez de una común, así nunca pasa de 2 cartas nuevas.
create or replace function public.mp_aplicar_garantia(p_uid uuid, p_sobre text, p_cartas jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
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
			if v_rar < 3 and (s.max_nuevas is null or v_nuevas < s.max_nuevas
					or (e ->> 'carta') = any(coalesce(s.nuevas, '{}'))) then
				v_idx := i;
				exit;
			end if;
		end loop;
		exit when v_idx is null;
		select id into v_carta from public.catalogo_cartas c where c.activa and c.rareza = 3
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
		legendarias_pendientes = greatest(0, legendarias_pendientes - v_leg),
		shiny_pendientes = greatest(0, shiny_pendientes - v_shiny),
		actualizado = now()
		where usuario = p_uid and sobre = 'caja';
	delete from public.cajas_garantia where usuario = p_uid and sobre = 'caja' and sobres_restantes <= 0;
	return v_res;
end $$;
revoke all on function public.mp_aplicar_garantia(uuid, text, jsonb) from public, anon, authenticated;
