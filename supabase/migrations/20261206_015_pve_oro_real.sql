-- Combate contra bots: se juega con el ORO REAL de cada jugador (sin cartera de
-- prueba) y hace falta tener al menos el oro de la derrota (5) para empezar.
-- El acceso sigue limitado a la cuenta administradora y testers hasta publicarlo
-- (pve_publico = 1).
insert into public.mp_config (clave, valor, descripcion) values
	('pve_cartera_prueba', '0', 'Combate contra bots: 1 = usa la cartera de prueba, 0 = oro real')
on conflict (clave) do update set valor = excluded.valor;

-- Antes "prueba" dependía de si era público; ahora de pve_cartera_prueba.
create or replace function public.pve_en_prueba() returns boolean
language sql stable security definer set search_path = public as $$
	select coalesce(public.mp_cfg('pve_cartera_prueba'), 0) = 1
$$;
revoke all on function public.pve_en_prueba() from public, anon, authenticated;

do $$
declare f text; d text;
begin
	foreach f in array array['public.pve_acceso()', 'public.pve_crear(integer,integer)', 'public.pve_estadisticas()'] loop
		d := pg_get_functiondef(f::regprocedure);
		d := replace(d, 'v_prueba boolean := not public.pve_es_publico();', 'v_prueba boolean := public.pve_en_prueba();');
		execute d;
	end loop;
end $$;

-- Mínimo para jugar: el oro que se pierde en una derrota.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.pve_crear(integer,integer)'::regprocedure);
	if position('pve_minimo' in d) = 0 then
		d := replace(d, '	select jsonb_agg(carta_id order by obtenida, id), count(*) into v_mazo, v_cant',
'	-- pve_minimo: hace falta tener al menos el oro de la derrota para apostar.
	if public.pve_oro(v_uid, v_prueba) < coalesce(public.mp_cfg(''pve_oro_derrota''), 5) then
		raise exception ''Necesitás al menos % de oro para jugar contra bots.'', coalesce(public.mp_cfg(''pve_oro_derrota''), 5);
	end if;
	select jsonb_agg(carta_id order by obtenida, id), count(*) into v_mazo, v_cant');
		execute d;
	end if;
	d := pg_get_functiondef('public.pve_acceso()'::regprocedure);
	if position('oro_minimo' in d) = 0 then
		d := replace(d, '''oro'', public.pve_oro(v_uid, v_prueba),',
			'''oro'', public.pve_oro(v_uid, v_prueba), ''oro_minimo'', coalesce(public.mp_cfg(''pve_oro_derrota''), 5),
		''alcanza'', public.pve_oro(v_uid, v_prueba) >= coalesce(public.mp_cfg(''pve_oro_derrota''), 5),');
		execute d;
	end if;
end $$;
