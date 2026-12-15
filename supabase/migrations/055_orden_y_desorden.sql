-- 055 · Orden y Desorden (14/12/2026)
-- 2 cartas Legendarias de personaje (Delfi Hokku y Garra) que salen ÚNICAMENTE en el sobre Nuevo Ejército,
-- con la probabilidad normal de una Legendaria de ese sobre (peso de sorteo 1).
insert into public.catalogo_cartas (id, nombre, rareza, tipo, coste, shiny_posible, activa, precio_venta, peso_sorteo) values
	('delfi_hokku', 'Delfi Hokku', 3, 0, 5, true, true, 50, 1),
	('garra', 'Garra', 3, 0, 5, true, true, 50, 1)
on conflict (id) do nothing;

do $$
begin
	if (select count(*) from public.catalogo_cartas where id in ('delfi_hokku', 'garra') and nombre in ('Delfi Hokku', 'Garra')) <> 2 then
		raise exception 'Ya existía una carta con ese id: revisar antes de seguir';
	end if;
end $$;

update public.catalogo_sobres s set cartas = s.cartas || array(select x from unnest(array['delfi_hokku', 'garra']::text[]) x where not (x = any(s.cartas)))
	where s.id = 'sobre_nuevo_ejercito' and s.cartas is not null;
