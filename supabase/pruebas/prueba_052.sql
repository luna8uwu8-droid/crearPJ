-- 052 · Guerras Viejas (14/12/2026)
-- 14 cartas de personaje nuevas con rareza fija. Salen en los sobres Inauguración y Nuevo Ejército
-- con la MITAD de probabilidad que cualquier otra carta de su misma rareza (peso_sorteo 0.5 contra 1).
-- El sorteo dentro de cada rareza pasa a ser ponderado: order by -ln(U) / peso (muestreo exponencial:
-- la probabilidad de cada carta es proporcional a su peso). Todas las cartas existentes quedan con peso 1,
-- así que para ellas nada cambia salvo que ahora comparten la rareza con las nuevas.
-- Aplica también a la garantía de cajas y a las cartas al azar del pase.

alter table public.catalogo_cartas add column if not exists peso_sorteo numeric not null default 1;
do $$ begin
	if not exists (select 1 from pg_constraint where conname = 'catalogo_cartas_peso_sorteo_chk') then
		alter table public.catalogo_cartas add constraint catalogo_cartas_peso_sorteo_chk check (peso_sorteo > 0);
	end if;
end $$;

insert into public.catalogo_cartas (id, nombre, rareza, tipo, coste, shiny_posible, activa, precio_venta, peso_sorteo) values
	('elunara', 'Elunara', 0, 0, 2, true, true, 4, 0.5),
	('himawari', 'Himawari', 0, 0, 2, true, true, 4, 0.5),
	('lucia_halvarsson', 'Lucia Halvarsson', 0, 0, 1, true, true, 4, 0.5),
	('seguidora_victoria', 'Seguidora Victoria', 0, 0, 2, true, true, 4, 0.5),
	('tomoe', 'Tomoe', 0, 0, 1, true, true, 4, 0.5),
	('hinata', 'Hinata', 1, 0, 3, true, true, 9, 0.5),
	('sayori', 'Sayori', 1, 0, 3, true, true, 9, 0.5),
	('luna_arco_largo', 'Luna Arco Largo', 2, 0, 3, true, true, 20, 0.5),
	('vladimir', 'Vladimir', 2, 0, 3, true, true, 20, 0.5),
	('luna_grimorio_secreto', 'Luna Grimorio Secreto', 3, 0, 4, true, true, 50, 0.5),
	('ophelia', 'Ophelia', 3, 0, 5, true, true, 50, 0.5),
	('sol', 'Sol', 3, 0, 5, true, true, 50, 0.5),
	('vajra', 'Vajra', 3, 0, 4, true, true, 50, 0.5),
	('tefi_yokai', 'Tefi Yokai', 3, 0, 4, true, true, 50, 0.5)
on conflict (id) do update set nombre = excluded.nombre, rareza = excluded.rareza, tipo = excluded.tipo, coste = excluded.coste,
	precio_venta = excluded.precio_venta, peso_sorteo = excluded.peso_sorteo, activa = true;

update public.catalogo_sobres s set cartas = s.cartas || array(select x from unnest(array['elunara', 'himawari', 'lucia_halvarsson', 'seguidora_victoria', 'tomoe', 'hinata', 'sayori', 'luna_arco_largo', 'vladimir', 'luna_grimorio_secreto', 'ophelia', 'sol', 'vajra', 'tefi_yokai']::text[]) x where not (x = any(s.cartas)))
	where s.id in ('booster_inauguracion', 'sobre_nuevo_ejercito') and s.cartas is not null;

-- Sorteo ponderado en las funciones que eligen una carta al azar dentro de una rareza.
do $$
declare d text; n int;
begin
	d := pg_get_functiondef('public.mp_abrir_sobre_online(text)'::regprocedure);
	n := (select count(*) from regexp_matches(d, '\n\t+order by random\(\) limit 1;', 'g'));
	if n <> 3 then raise exception 'mp_abrir_sobre_online: esperaba 3 sorteos, hay %', n; end if;
	execute regexp_replace(d, '(\n\t+)order by random\(\) limit 1;', '\1order by -ln(greatest(random(), 1e-12)) / peso_sorteo limit 1;', 'g');

	d := pg_get_functiondef('public.mp_aplicar_garantia(uuid,text,jsonb)'::regprocedure);
	if position('c.id = any(s.cartas)) order by random() limit 1;' in d) = 0 then raise exception 'mp_aplicar_garantia cambió'; end if;
	execute replace(d, 'c.id = any(s.cartas)) order by random() limit 1;', 'c.id = any(s.cartas)) order by -ln(greatest(random(), 1e-12)) / c.peso_sorteo limit 1;');

	d := pg_get_functiondef('public.pase_entregar(uuid,pase_recompensas)'::regprocedure);
	if position('rareza = r.rareza order by random() limit 1;' in d) = 0 then raise exception 'pase_entregar cambió'; end if;
	execute replace(d, 'rareza = r.rareza order by random() limit 1;', 'rareza = r.rareza order by -ln(greatest(random(), 1e-12)) / peso_sorteo limit 1;');
end $$;

do $$
declare v_res text; n_nueva numeric; n_vieja numeric; c_nueva int; c_vieja int; f text;
begin
	select count(*) filter (where peso_sorteo = 0.5), count(*) filter (where peso_sorteo = 1) into c_nueva, c_vieja
		from catalogo_cartas c, catalogo_sobres s where s.id = 'booster_inauguracion' and c.id = any(s.cartas) and c.rareza = 3 and c.activa and c.edicion is null;
	with t as (select (select id from catalogo_cartas c where c.activa and c.edicion is null and c.rareza = 3
			and c.id = any((select cartas from catalogo_sobres where id = 'booster_inauguracion')::text[])
			and g > 0 order by -ln(greatest(random(), 1e-12)) / peso_sorteo limit 1) x from generate_series(1, 40000) g)
	select count(*) filter (where k.peso_sorteo = 0.5)::numeric / c_nueva, count(*) filter (where k.peso_sorteo = 1)::numeric / c_vieja
		into n_nueva, n_vieja from t join catalogo_cartas k on k.id = t.x;
	select string_agg(id || ':' || array_length(cartas, 1), ' ') into f from catalogo_sobres where id in ('booster_inauguracion','sobre_nuevo_ejercito');
	raise exception 'RES leg nuevas % viejas %, por carta nueva % vieja % ratio % | % | abrir:% garantia:% pase:%', c_nueva, c_vieja, round(n_nueva), round(n_vieja), round(n_nueva/n_vieja, 3), f,
		(select count(*) from regexp_matches(pg_get_functiondef('mp_abrir_sobre_online(text)'::regprocedure), 'peso_sorteo', 'g')),
		position('peso_sorteo' in pg_get_functiondef('mp_aplicar_garantia(uuid,text,jsonb)'::regprocedure)) > 0,
		position('peso_sorteo' in pg_get_functiondef('pase_entregar(uuid,pase_recompensas)'::regprocedure)) > 0;
end $$;