-- =============================================================================
-- Maledicta TCG · ACTIVAR lo del ANOTADOR cuando se publique el juego (/tcg/)
-- (recién cuando el juego público ya conoce las cartas y el sobre nuevo)
-- =============================================================================
update public.catalogo_cartas set activa = true
	where id in ('aethelon', 'dalia_drake', 'hoar', 'khazareth', 'lyra_de_aelthiriel', 'noire', 'obita_malverna_grimmbook', 'seth_darkheart', 'yukki');
update public.catalogo_sobres set activo = true where id = 'sobre_nuevo_ejercito';
update public.catalogo_sobres set prob_shiny = 0.002;
