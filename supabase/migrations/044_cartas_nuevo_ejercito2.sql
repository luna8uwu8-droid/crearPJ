-- =============================================================================
-- Maledicta TCG · 044: cartas nuevas (Nuevo Ejército 2).
--  · 15 cartas al catálogo (Jirazherys NO: es una ficha del mazo extra, nadie la posee).
--  · 7 al Sobre Inauguración y 8 al Sobre Nuevo Ejército (que también cuentan como
--    "nuevas" ahí, así se mantiene el máximo de 2 cartas nuevas por sobre).
--  · El Sobre del Pase T1 no cambia.
-- =============================================================================
insert into public.catalogo_cartas (id, nombre, rareza, tipo, coste, shiny_posible, activa, precio_venta) values
	('ashley_ravenfall', 'Ashley Ravenfall', 0, 0, 1, true, true, 4),
	('ermitano_erudicion_impermanente', 'Ermitaño Erudición Impermanente', 0, 0, 2, true, true, 4),
	('isabela', 'Isabela', 2, 0, 3, true, true, 20),
	('lago_prime', 'Lago Prime', 3, 0, 5, true, true, 50),
	('naomi_prime', 'Naomi Prime', 3, 0, 4, true, true, 50),
	('vespera_noctis_yokai', 'Vespera Noctis Yokai', 2, 0, 4, true, true, 20),
	('zhaerys_con_diaval', 'Zhaerys con Diaval', 1, 1, 3, true, true, 9),
	('artorias_di_caliban', 'Artorias Di Caliban', 0, 0, 2, true, true, 4),
	('credo_y_ossric', 'Credo y Ossric', 1, 0, 2, true, true, 9),
	('fang_incontrolable', 'Fang Incontrolable', 3, 0, 5, true, true, 50),
	('fang_modo_lycan', 'Fang Modo Lycan', 3, 0, 5, true, true, 50),
	('lobsel', 'Lobsel', 2, 0, 3, true, true, 20),
	('noire_gata_yokai', 'Noire Gata Yokai', 3, 0, 4, true, true, 50),
	('penitente_de_la_culpa_roja', 'Penitente de la Culpa Roja', 1, 0, 3, true, true, 9),
	('saryel', 'Saryel', 0, 0, 2, true, true, 4)
on conflict (id) do update set nombre = excluded.nombre, rareza = excluded.rareza, tipo = excluded.tipo,
	coste = excluded.coste, activa = true, precio_venta = excluded.precio_venta;

update public.catalogo_sobres set cartas = array(select distinct unnest(cartas || array['ashley_ravenfall', 'ermitano_erudicion_impermanente', 'isabela', 'lago_prime', 'naomi_prime', 'vespera_noctis_yokai', 'zhaerys_con_diaval']::text[]))
	where id = 'booster_inauguracion';

update public.catalogo_sobres set
	cartas = array(select distinct unnest(cartas || array['artorias_di_caliban', 'credo_y_ossric', 'fang_incontrolable', 'fang_modo_lycan', 'lobsel', 'noire_gata_yokai', 'penitente_de_la_culpa_roja', 'saryel']::text[])),
	nuevas = array(select distinct unnest(coalesce(nuevas, '{}') || array['artorias_di_caliban', 'credo_y_ossric', 'fang_incontrolable', 'fang_modo_lycan', 'lobsel', 'noire_gata_yokai', 'penitente_de_la_culpa_roja', 'saryel']::text[]))
	where id = 'sobre_nuevo_ejercito';
