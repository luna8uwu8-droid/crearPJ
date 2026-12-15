-- (se pega después de 054; todo se revierte con la excepción final)
do $$
declare v uuid; r jsonb; e jsonb; mal int := 0; tot int := 0; luna_sh text; comp text;
	r2 jsonb; tot2 int := 0; mal2 int := 0;
begin
	select id into v from perfiles where nombre = 'soy_luna_88';
	select string_agg(carta_id || case when shiny then '*' else '' end, ',') into luna_sh from cartas_online where carta_id = 'inubriel' and shiny;
	select carta_id into comp from cartas_online where origen = 'compensacion:shiny_inubriel';
	perform set_config('request.jwt.claims', json_build_object('sub', v, 'role', 'authenticated')::text, true);
	-- Caso A: todas las Shiny ocupadas menos tomoe y elunara (comunes): la garantía tiene que cambiar cartas.
	insert into shinys_registro (carta_id, primer_dueno, origen) select id, v, 'prueba' from catalogo_cartas where id not in ('tomoe', 'elunara') on conflict do nothing;
	delete from cajas_garantia where usuario = v;
	insert into cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes) values (v, 'caja', 1, 1, 2);
	insert into sobres_online (usuario, sobre, cantidad) values (v, 'booster_inauguracion', 5) on conflict (usuario, sobre) do update set cantidad = 5;
	r := mp_abrir_sobre_online('booster_inauguracion');
	for e in select * from jsonb_array_elements(r -> 'cartas') loop
		if (e ->> 'shiny')::boolean then
			tot := tot + 1;
			if not exists (select 1 from cartas_online where id = (e ->> 'id')::uuid and shiny and carta_id = e ->> 'carta') then mal := mal + 1; end if;
		end if;
	end loop;
	-- Caso B: ninguna Shiny libre: no puede anunciar ninguna.
	insert into shinys_registro (carta_id, primer_dueno, origen) select id, v, 'prueba' from catalogo_cartas on conflict do nothing;
	insert into cajas_garantia (usuario, sobre, sobres_restantes, legendarias_pendientes, shiny_pendientes) values (v, 'caja', 1, 0, 2)
		on conflict do nothing;
	update cajas_garantia set sobres_restantes = 1, shiny_pendientes = 2 where usuario = v and sobre = 'caja';
	r2 := mp_abrir_sobre_online('booster_inauguracion');
	for e in select * from jsonb_array_elements(r2 -> 'cartas') loop
		if (e ->> 'shiny')::boolean then tot2 := tot2 + 1;
			if not exists (select 1 from cartas_online where id = (e ->> 'id')::uuid and shiny) then mal2 := mal2 + 1; end if; end if;
	end loop;
	raise exception 'RES inubriel_shiny=% (de %) compensacion=% | A: anunciadas % falsas % cartas % | B: anunciadas % falsas % | duplicadas=%',
		luna_sh, (select p.nombre from cartas_online o join perfiles p on p.id = o.dueno where o.carta_id = 'inubriel' and o.shiny), comp,
		tot, mal, (select string_agg(x ->> 'carta' || case when (x->>'shiny')::boolean then '*' else '' end, ',') from jsonb_array_elements(r -> 'cartas') x),
		tot2, mal2, (select count(*) from (select carta_id from cartas_online where shiny group by 1 having count(*) > 1) z);
end $$;
