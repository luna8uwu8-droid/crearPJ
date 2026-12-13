-- 043 · La Edge Function "raid" (clave de servicio) necesita leer y guardar el estado de la incursión.
-- Los jugadores siguen sin poder llamarlas directamente.
grant execute on function public.raid_leer(uuid) to service_role;
grant execute on function public.raid_guardar(uuid, int, jsonb, uuid, jsonb, jsonb, jsonb) to service_role;
