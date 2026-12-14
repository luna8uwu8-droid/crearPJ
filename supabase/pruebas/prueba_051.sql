
do $$
declare u uuid := '79181751-06d9-43ab-b695-0ffaae60925f'; oro0 bigint; oro1 bigint; s0 int; s1 int; r jsonb; n2 jsonb; a jsonb; pub jsonb; ins jsonb; met jsonb;
begin
	perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
	select oro into oro0 from oro_jugadores where usuario = u;
	select coalesce(sum(cantidad), 0) into s0 from sobres_online where usuario = u;
	met := logros_metricas(u);
	r := logros_mios(false);
	select oro into oro1 from oro_jugadores where usuario = u;
	select coalesce(sum(cantidad), 0) into s1 from sobres_online where usuario = u;
	n2 := logros_evaluar(u);
	a := album_mio();
	pub := logros_de(u);
	ins := logros_insignias();
	raise exception E'RES\nmetricas=%\ndesbloqueados=% de % · sin_ver=% · coleccionista=%\noro % -> % · sobres % -> %\nsegunda vuelta nuevos=%\nalbum cartas=% · navidad=% · ediciones=%\npublico=% logros\ninsignias=%\nejemplo=%',
		met, r -> 'desbloqueados', r -> 'total', r -> 'sin_ver', r -> 'coleccionista', oro0, oro1, s0, s1, n2,
		jsonb_array_length(a -> 'cartas'), (select count(*) from jsonb_array_elements(a -> 'cartas') x where x ->> 'edicion' = 'navidad'), a -> 'ediciones',
		jsonb_array_length(pub -> 'logros'), ins, (select jsonb_agg(x) from jsonb_array_elements(r -> 'logros') x where x ->> 'id' in ('coleccionista','col_todas','campania_jefes'));
end $$;
