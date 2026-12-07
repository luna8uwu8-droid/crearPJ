-- =============================================================================
-- Maledicta TCG · Booster Box: qué sobres quedan dentro de la caja (para la
-- animación de la caja en ABRIR SOBRES). detalle = { sobre: cantidad }.
-- =============================================================================
alter table public.cajas_garantia add column if not exists detalle jsonb not null default '{}'::jsonb;

-- Cajas ya compradas: se reparte lo que queda (los 2 Nuevo Ejército primero).
update public.cajas_garantia set detalle = jsonb_build_object(
		'booster_inauguracion', greatest(0, sobres_restantes - least(2, sobres_restantes)),
		'sobre_nuevo_ejercito', least(2, sobres_restantes))
	where sobre = 'caja' and detalle = '{}'::jsonb;

do $$
declare d text;
begin
	-- Compra: suma 8 + 2 al contenido de la caja.
	d := pg_get_functiondef('public.mp_comprar_caja(text)'::regprocedure);
	if position('detalle' in d) = 0 then
		d := replace(d, '	insert into public.cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes)
		values (v_uid, ''caja'', 10, coalesce(public.mp_cfg(''caja_legendarias''), 2), coalesce(public.mp_cfg(''caja_shiny''), 1))
		on conflict (usuario, sobre) do update set',
'	insert into public.cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes, detalle)
		values (v_uid, ''caja'', 10, coalesce(public.mp_cfg(''caja_legendarias''), 2), coalesce(public.mp_cfg(''caja_shiny''), 1),
			''{"booster_inauguracion": 8, "sobre_nuevo_ejercito": 2}''::jsonb)
		on conflict (usuario, sobre) do update set
			detalle = jsonb_build_object(
				''booster_inauguracion'', coalesce((cajas_garantia.detalle ->> ''booster_inauguracion'')::int, 0) + 8,
				''sobre_nuevo_ejercito'', coalesce((cajas_garantia.detalle ->> ''sobre_nuevo_ejercito'')::int, 0) + 2),');
		if position('detalle' in d) = 0 then raise exception 'No se pudo actualizar la compra de la caja'; end if;
		execute d;
	end if;
	-- Al abrir un sobre de la caja: se descuenta de su tipo.
	d := pg_get_functiondef('public.mp_aplicar_garantia(uuid,text,jsonb)'::regprocedure);
	if position('detalle' in d) = 0 then
		d := replace(d, '		sobres_restantes = sobres_restantes - 1,',
'		sobres_restantes = sobres_restantes - 1,
		detalle = case when coalesce((detalle ->> p_sobre)::int, 0) > 0
			then jsonb_set(detalle, array[p_sobre], to_jsonb((detalle ->> p_sobre)::int - 1)) else detalle end,');
		if position('detalle' in d) = 0 then raise exception 'No se pudo actualizar la garantía'; end if;
		execute d;
	end if;
end $$;
