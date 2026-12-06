-- Prueba de sobres online (se deshace sola). Compra 2, abre 400 para medir probabilidades.
do $$
declare a uuid := gen_random_uuid(); j jsonb; log text := ''; n int; err text; c jsonb;
	cnt jsonb := '{}'; grim int := 0; tot int := 0; shiny int := 0;
begin
	insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
	values (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'prueba_s@x.test', '{"full_name":"S"}', now(), now());
	perform public.aplicar_movimiento(a, 20000, 'ajuste_admin', 'prueba:' || a::text, 'prueba');
	perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
	begin perform public.mp_abrir_sobre_online('booster_inauguracion'); log := log || 'abrir sin sobres FALLA | ';
	exception when others then log := log || 'sin sobres rechazado OK | '; end;
	j := public.mp_comprar_sobres_online('booster_inauguracion', 2, 'ref-prueba-001');
	j := public.mp_comprar_sobres_online('booster_inauguracion', 2, 'ref-prueba-001');   -- repetida
	log := log || format('compra repetida=%s sobres=%s saldo=%s | ', j->>'repetida', j->>'sobres', j->>'saldo');
	update public.sobres_online set cantidad = 400 where usuario = a;
	for i in 1..400 loop
		j := public.mp_abrir_sobre_online('booster_inauguracion');
		for c in select * from jsonb_array_elements(j->'cartas') loop
			tot := tot + 1;
			if (c->>'shiny')::boolean then shiny := shiny + 1; end if;
			if (select tipo from public.catalogo_cartas where id = c->>'carta') in (4,5) then grim := grim + 1;
			else cnt := jsonb_set(cnt, array[(select rareza::text from public.catalogo_cartas where id = c->>'carta')],
				to_jsonb(coalesce((cnt->>(select rareza::text from public.catalogo_cartas where id = c->>'carta'))::int, 0) + 1)); end if;
		end loop;
	end loop;
	select count(*) into n from public.cartas_online where dueno = a;
	log := log || format('cartas=%s total=%s por_rareza=%s grimorio=%s (%s%%) shiny=%s quedan=%s',
		n, tot, cnt, grim, round(100.0 * grim / tot, 1), shiny, j->>'quedan');
	raise exception 'RESULTADOS: %', log;
end $$;
