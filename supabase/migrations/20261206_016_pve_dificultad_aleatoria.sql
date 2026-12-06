-- Combate contra bots: la dificultad SIEMPRE es aleatoria (decisión del autor).
-- El servidor ignora la dificultad que pida el juego, así nadie puede elegir
-- bots fáciles para juntar oro.
do $$
declare d text;
begin
	d := pg_get_functiondef('public.pve_crear(integer,integer)'::regprocedure);
	d := replace(d, 'and (p_dificultad is null or p_dificultad = 0 or dificultad = p_dificultad) order by random() limit 1;',
		'order by random() limit 1;   -- dificultad siempre aleatoria (p_dificultad se ignora)');
	execute d;
end $$;
