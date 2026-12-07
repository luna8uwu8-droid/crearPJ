do $t$
declare u uuid; out text := ''; n int; casos int[] := array[19,20,21,23,39,40,43,400]; r jsonb; e text;
	function_ok boolean;
begin
	select id into u from auth.users order by id limit 1;
	perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
	foreach n in array casos loop
		delete from public.cartas_online where dueno = u and carta_id = 'caden';
		insert into public.cartas_online (dueno, carta_id, origen, obtenida)
			select u, 'caden', 'test', now() - make_interval(secs => g) from generate_series(1, n) g;
		e := '';
		begin r := public.mp_evolucionar_lote('caden', 0, 500); exception when others then e := ' (error: sin evolución)'; end;
		out := out || format('%s C -> %s R + %s C%s | ', n,
			(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and rareza_evo = 1),
			(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and rareza_evo is null), e);
	end loop;
	-- 400 -> 20 R; luego 20 R -> 1 Épica (evolución consecutiva)
	r := public.mp_evolucionar_lote('caden', 1, 500);
	out := out || format('20 R -> %s E + %s R | ', (select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and rareza_evo = 2),
		(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and rareza_evo = 1));
	-- recibir 5 comunes después de evolucionar: quedan comunes, nada se auto-evoluciona
	insert into public.cartas_online (dueno, carta_id, origen) select u, 'caden', 'sobre' from generate_series(1, 5);
	out := out || format('+5 nuevas -> %s C, %s E (sin auto-evolución) | ',
		(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and rareza_evo is null),
		(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and rareza_evo = 2));
	-- protecciones: 25 comunes con 1 Shiny, 3 en mazo -> la Shiny es la principal; no se gastan las del mazo
	delete from public.cartas_online where dueno = u and carta_id = 'caden';
	insert into public.cartas_online (dueno, carta_id, origen, shiny, mazo)
		select u, 'caden', 'test', g = 1, case when g between 2 and 4 then 0 else null end from generate_series(1, 25) g;
	r := public.mp_evolucionar_lote('caden', 0, 500);
	out := out || format('25 (1 Shiny + 3 en mazo) -> evoluciones=%s, Shiny rara=%s, en mazo comunes=%s, comunes libres=%s | ', r->>'evoluciones',
		(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and shiny and rareza_evo = 1),
		(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and mazo is not null and rareza_evo is null),
		(select count(*) from public.cartas_online where dueno = u and carta_id = 'caden' and mazo is null and rareza_evo is null and not shiny));
	-- mezcla prohibida: 10 comunes + 10 raras del mismo personaje no alcanzan
	delete from public.cartas_online where dueno = u and carta_id = 'caden';
	insert into public.cartas_online (dueno, carta_id, origen, rareza_evo) select u, 'caden', 'test', case when g <= 10 then null else 1 end from generate_series(1, 20) g;
	e := 'evolucionó (MAL)';
	begin r := public.mp_evolucionar_lote('caden', 0, 500); exception when others then e := 'rechazado (bien)'; end;
	out := out || '10 C + 10 R: ' || e || ' | ';
	-- principal ofrecida en intercambio: rechazada
	delete from public.cartas_online where dueno = u and carta_id = 'caden';
	insert into public.cartas_online (dueno, carta_id, origen) select u, 'caden', 'test' from generate_series(1, 20);
	e := 'evolucionó (MAL)';
	begin
		update public.cartas_online set bloqueo_intercambio = gen_random_uuid() where id = (select id from public.cartas_online where dueno = u and carta_id = 'caden' limit 1);
	exception when others then null; end;
	begin r := public.mp_evolucionar((select id from public.cartas_online where dueno = u and carta_id = 'caden' and bloqueo_intercambio is not null limit 1)); exception when others then e := 'rechazado (bien): ' || sqlerrm; end;
	out := out || 'principal en intercambio: ' || e;
	raise exception 'R %', out;
end $t$;
