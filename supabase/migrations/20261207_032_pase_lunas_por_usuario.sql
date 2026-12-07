-- =============================================================================
-- Maledicta TCG · Pase de Batalla: no se podían reclamar las Monedas Luna
-- (07/12/2026). La referencia del movimiento era "pase:temporada:nivel:línea",
-- igual para todos los jugadores, y movimientos_luna no permite referencias
-- repetidas: el primero que reclamaba un nivel lo cobraba y a los demás les
-- salía "duplicate key value violates unique constraint".
-- Ahora la referencia lleva el id del jugador. Reclamar dos veces el mismo
-- premio sigue siendo imposible (lo impide pase_reclamos).
-- =============================================================================
do $$
declare d text;
begin
	d := pg_get_functiondef('public.pase_entregar(uuid,public.pase_recompensas)'::regprocedure);
	if position('pase:%s:%s:%s:%s' in d) = 0 then
		d := replace(d, 'format(''pase:%s:%s:%s'', r.temporada, r.nivel, r.linea)',
			'format(''pase:%s:%s:%s:%s'', p_usuario, r.temporada, r.nivel, r.linea)');
		if position('pase:%s:%s:%s:%s' in d) = 0 then
			raise exception 'No se pudo corregir la referencia de las Lunas del pase';
		end if;
		execute d;
	end if;
end $$;
