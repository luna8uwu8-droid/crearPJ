-- =============================================================================
-- Maledicta TCG · Cartas nuevas (ANOTADOR 06/12/2026)
-- 9 Personajes: rareza al azar (Seth Darkheart y Noire Legendarias por pedido del
-- autor); valores y palabras clave con la fórmula de tools/assign_card_values.py.
-- Yukki tiene ilustración propia para su versión Shiny (en el juego).
-- =============================================================================
insert into public.catalogo_cartas (id, nombre, rareza, tipo, coste, shiny_posible, activa, precio_venta) values
	('aethelon', 'Aethelon', 0, 0, 2, true, true, 4),
	('dalia_drake', 'Dalia Drake', 1, 0, 3, true, true, 9),
	('hoar', 'Hoar', 2, 0, 4, true, true, 20),
	('khazareth', 'Khazareth', 0, 0, 1, true, true, 4),
	('lyra_de_aelthiriel', 'Lyra de Aelthiriel', 3, 0, 5, true, true, 50),
	('noire', 'Noire', 3, 0, 4, true, true, 50),
	('obita_malverna_grimmbook', 'Óbita Malverna Grimmbook', 0, 0, 1, true, true, 4),
	('seth_darkheart', 'Seth Darkheart', 3, 0, 5, true, true, 50),
	('yukki', 'Yukki', 0, 0, 1, true, true, 4)
on conflict (id) do update set nombre = excluded.nombre, rareza = excluded.rareza, tipo = excluded.tipo,
	coste = excluded.coste, shiny_posible = excluded.shiny_posible, activa = excluded.activa, precio_venta = excluded.precio_venta;
