-- =============================================================================
-- 036 · Pase de Batalla: "Cazador de campeones" (campaña) se reemplaza por una
-- misión de pelear contra otros jugadores: ganar partidas Ranked (13/12/2026).
-- Solo cuentan las Ranked contra jugadores (tabla partidas, ranked = true), no el
-- bot Ranked. La misión vieja queda desactivada (su progreso y lo ya reclamado no se tocan).
-- =============================================================================

create or replace function public.pase_al_terminar_partida()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
	if new.estado = 'finalizada' and old.estado is distinct from 'finalizada'
			and (select count(*) from public.partidas_acciones where partida = new.id) >= 3 then
		perform public.pase_evento(new.jugador_a, 'combate_jugado');
		perform public.pase_evento(new.jugador_b, 'combate_jugado');
		perform public.pase_evento(new.jugador_a, 'online_jugado');
		perform public.pase_evento(new.jugador_b, 'online_jugado');
		if new.ganador is not null then
			perform public.pase_evento(new.ganador, 'combate_ganado');
			perform public.pase_evento(new.ganador, 'online_ganado');
		end if;
		-- Ranked contra otro jugador.
		if coalesce(new.ranked, false) then
			perform public.pase_evento(new.jugador_a, 'ranked_jugado');
			perform public.pase_evento(new.jugador_b, 'ranked_jugado');
			if new.ganador is not null then
				perform public.pase_evento(new.ganador, 'ranked_ganado');
			end if;
		end if;
	end if;
	return new;
end $$;

update public.pase_misiones set activa = false where id = 't1_t_campeones';

insert into public.pase_misiones (id, temporada, periodo, evento, objetivo, xp, titulo, descripcion, orden, activa)
values ('t1_t_ranked', 't1', 'temporada', 'ranked_ganado', 5, 500, 'Gladiador de la Arena',
        'Ganá 5 partidas Ranked contra otros jugadores.', 3, true)
on conflict (id) do update set evento = excluded.evento, objetivo = excluded.objetivo, xp = excluded.xp,
  titulo = excluded.titulo, descripcion = excluded.descripcion, orden = excluded.orden, activa = true;
