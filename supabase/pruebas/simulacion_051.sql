
do $$
declare n int; res text;
begin
	n := logros_evaluar_todos();
	select string_agg(format('%s=%s', logro, c), ' ' order by c desc) into res from (select logro, count(*) c from logros_usuario group by 1) z;
	raise exception E'SIM logros_entregados=% jugadores_con_logros=% oro_total=% sobres_total=% max_oro_un_jugador=%\n%',
		n, (select count(distinct usuario) from logros_usuario),
		(select coalesce(sum((premio ->> 'oro')::int), 0) from logros_usuario),
		(select coalesce(sum((v)::int), 0) from logros_usuario, jsonb_each_text(coalesce(premio -> 'sobres', '{}')) as s(k, v)),
		(select max(t) from (select usuario, sum((premio ->> 'oro')::int) t from logros_usuario group by 1) z2), res;
end $$;
