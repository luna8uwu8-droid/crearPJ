do $t$
declare u uuid; base public.pve_partidas; i int; n int; out text; r jsonb;
begin
	select usuario into u from public.pve_rangos limit 1;
	select * into base from public.pve_partidas where estado = 'finalizada' limit 1;
	delete from public.pve_partidas where usuario = u;
	update public.pve_rangos set medalla = 2, mejor_medalla = 2, periodo_inicio = now() - interval '10 days',
		proxima_evaluacion = now() - interval '7 days' where usuario = u;
	-- período 1: 8 partidas, 7 victorias
	for i in 1..8 loop
		base.id := gen_random_uuid(); base.usuario := u; base.prueba := false; base.estado := 'finalizada';
		base.resultado := case when i <= 7 then 'victoria' else 'derrota' end;
		base.finalizada := now() - interval '9 days' + make_interval(mins => i);
		insert into public.pve_partidas select base.*;
	end loop;
	-- período 2: 2 partidas, 1 victoria
	for i in 1..2 loop
		base.id := gen_random_uuid(); base.resultado := case when i = 1 then 'victoria' else 'derrota' end;
		base.finalizada := now() - interval '6 days' + make_interval(mins => i);
		insert into public.pve_partidas select base.*;
	end loop;
	-- período 3: nada. Período actual: 6 partidas, 5 victorias
	for i in 1..6 loop
		base.id := gen_random_uuid(); base.resultado := case when i <= 5 then 'victoria' else 'derrota' end;
		base.finalizada := now() - interval '12 hours' + make_interval(mins => i);
		insert into public.pve_partidas select base.*;
	end loop;
	n := public.pve_evaluar_rangos();
	select string_agg(format('[%s->%s n=%s g=%s rate=%s act=%s avance=%s]', antes, despues, partidas, victorias, rate, actividad, avance), ' ' order by id)
		into out from public.pve_rangos_historial where usuario = u;
	r := public.pve_rango_info(u);
	raise exception 'R evaluados=% | %  | ahora: medalla=% partidas=% rate=% act=% avance=% prox=%', n, out,
		r->>'medalla', r->>'periodo_partidas', r->>'rate', r->>'actividad', r->>'avance', r->>'proxima_evaluacion';
end $t$;
