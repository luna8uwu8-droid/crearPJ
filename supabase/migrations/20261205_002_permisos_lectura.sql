-- =============================================================================
-- Maledicta TCG · Migración 002 · Permisos de lectura de las tablas multijugador
-- En este proyecto las tablas nuevas no se exponen solas a la API: hay que dar
-- SELECT explícito. Qué filas ve cada uno lo siguen decidiendo las políticas RLS
-- de la migración 001. Escribir sigue siendo posible solo mediante las funciones.
-- =============================================================================
grant select on public.mp_config, public.catalogo_cartas to anon, authenticated;
grant select on public.mp_kit_inicial, public.colecciones_online, public.cartas_online, public.mazos_online,
	public.presencia, public.chat_mensajes, public.invitaciones, public.partidas, public.intercambios,
	public.transferencias_cartas to authenticated;
-- Tablas internas: sin acceso para clientes.
revoke all on public.mp_sesiones, public.mp_ocupacion, public.partidas_estado, public.partidas_acciones,
	public.mp_auditoria, public.mp_errores from anon, authenticated;
