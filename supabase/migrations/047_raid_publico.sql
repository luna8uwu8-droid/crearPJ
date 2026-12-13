-- 047 · La Resurrección del Liche pasa a ser PÚBLICA (aplicada el 13/12/2026).
-- Todos los jugadores ven el evento con su calendario normal (jueves a sábado, hora de Buenos Aires).
-- Los probadores lo siguen viendo siempre abierto. Para volver a ocultarlo:
--   update public.raid_config set valor = valor || '{"oculto": true}'::jsonb where clave = 'calendario';
update public.raid_config set valor = valor || '{"oculto": false}'::jsonb where clave = 'calendario';
