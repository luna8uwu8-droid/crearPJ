-- 053 · Grimorio: secciones Shiny y Míticas (14/12/2026)
-- album_mio() devuelve además, por carta, cuántas copias Míticas tiene el jugador (copias evolucionadas
-- hasta rareza 4) y si la carta puede llegar a Mítica (solo Personajes y Equipamientos evolucionan).
-- Solo lectura: el jugador ve únicamente sus propias cartas (auth.uid()).
create or replace function public.album_mio()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare u uuid := auth.uid();
begin
	if u is null then raise exception 'Tenés que iniciar sesión.'; end if;
	return jsonb_build_object(
		'cartas', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'nombre', c.nombre, 'rareza', c.rareza, 'tipo', c.tipo,
			'edicion', c.edicion, 'shiny_posible', c.shiny_posible, 'mitica_posible', c.tipo in (0, 3),
			'normal', (select count(*) from cartas_online o where o.dueno = u and o.carta_id = c.id and not o.shiny),
			'shiny', (select count(*) from cartas_online o where o.dueno = u and o.carta_id = c.id and o.shiny),
			'mitica', (select count(*) from cartas_online o where o.dueno = u and o.carta_id = c.id and coalesce(o.rareza_evo, c.rareza) >= 4))
			order by c.edicion nulls first, c.tipo, c.rareza, c.nombre) from catalogo_cartas c where c.activa), '[]'),
		'ediciones', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nombre', nombre)) from ediciones_especiales), '[]'),
		'nombre', (select coalesce(nullif(nombre_perfil, ''), nombre) from perfiles where id = u));
end $function$;
