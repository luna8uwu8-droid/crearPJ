do $$
declare v uuid; r jsonb; e jsonb; n int := 0; i int;
begin
	select id into v from perfiles where nombre = 'soy_luna_88';
	perform set_config('request.jwt.claims', json_build_object('sub', v, 'role', 'authenticated')::text, true);
	delete from cajas_garantia where usuario = v;
	insert into sobres_online (usuario, sobre, cantidad) values (v, 'sobre_nuevo_ejercito', 400) on conflict (usuario, sobre) do update set cantidad = 400;
	delete from cartas_online where dueno = v;
	for i in 1 .. 400 loop
		r := mp_abrir_sobre_online('sobre_nuevo_ejercito');
		for e in select * from jsonb_array_elements(r -> 'cartas') loop
			if e ->> 'carta' in ('delfi_hokku', 'garra') then n := n + 1; end if;
		end loop;
	end loop;
	raise exception 'RES NE: % de 2000 cartas fueron Delfi/Garra | en Inauguración: % | en NE: %', n,
		(select count(*) from catalogo_sobres where id = 'booster_inauguracion' and cartas && array['delfi_hokku','garra']),
		(select array_length(cartas, 1) from catalogo_sobres where id = 'sobre_nuevo_ejercito');
end $$;
