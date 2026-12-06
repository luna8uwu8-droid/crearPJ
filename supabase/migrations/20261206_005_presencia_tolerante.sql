-- Presencia más tolerante: en el navegador, una pestaña en segundo plano manda
-- latidos con menos frecuencia (el navegador frena los temporizadores). Con 45 s
-- los jugadores desaparecían del lobby al cambiar de pestaña.
update public.mp_config set valor = to_jsonb(150) where clave = 'presencia_timeout_seg';
update public.mp_config set valor = to_jsonb(150) where clave = 'intercambio_desconexion_seg';
