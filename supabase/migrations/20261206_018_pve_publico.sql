-- Publicación del combate contra bots (06/12/2026): para todos, oro real y misiones del Pase activas.
update public.mp_config set valor = '1' where clave = 'pve_publico';
update public.mp_config set valor = '0' where clave = 'pve_cartera_prueba';
update public.pase_misiones set activa = true where temporada = 't1' and evento like 'bot_%';
