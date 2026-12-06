-- Las tablas nuevas no traen permisos para la clave de servicio (la usa la Edge Function combate-bot).
grant select, insert, update on public.pve_partidas, public.pve_bots, public.pve_testers, public.pve_cartera_prueba,
	public.pve_movimientos, public.pve_cartas_motor to service_role;
