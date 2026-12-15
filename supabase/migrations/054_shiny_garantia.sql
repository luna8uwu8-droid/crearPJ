-- 054 · Shiny únicas: arreglo de la garantía de cajas (14/12/2026)
-- Error: en el último sobre de una caja, mp_aplicar_garantia forzaba las Shiny pendientes en cartas
-- del sobre sin mirar si esa Shiny ya tenía dueño. El candado (trigger mp_shiny_unica) la rechazaba,
-- pero la función igual respondía "shiny: true" al juego y daba la garantía por cumplida.
-- Caso real: rogfaba1986 (14/12 20:48) vio Inubriel Shiny, que es de soy_luna_88.
--
-- Arreglo:
--  1) La garantía solo elige cartas cuya Shiny está libre y anuncia Shiny solo si el servidor la guardó.
--     Si ninguna carta del sobre sirve, cambia una por otra de la misma rareza con la Shiny libre.
--  2) El candado también revisa cuando a una copia Shiny se le cambia la carta (reemplazo de garantía).
--  3) Corrección de datos pedida por la administradora (ver bloque final).

create or replace function public.mp_shiny_unica()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
	if new.shiny and (tg_op = 'INSERT' or not old.shiny or new.carta_id is distinct from old.carta_id) then
		insert into public.shinys_registro (carta_id, primer_dueno, origen)
			values (new.carta_id, new.dueno, new.origen)
			on conflict (carta_id) do nothing;
		if not found then
			new.shiny := false;
		end if;
	end if;
	return new;
end $function$;

drop trigger if exists cartas_shiny_unica on public.cartas_online;
create trigger cartas_shiny_unica before insert or update of shiny, carta_id on public.cartas_online
	for each row execute function public.mp_shiny_unica();

do $$
declare d text; a text; b text;
begin
	d := pg_get_functiondef('public.mp_aplicar_garantia(uuid,text,jsonb)'::regprocedure);
	a := 'v_idx int; v_rar int;';
	if position(a in d) = 0 then raise exception 'mp_aplicar_garantia cambió (declare)'; end if;
	d := replace(d, a, 'v_idx int; v_rar int; v_ok boolean; v_ant text;');
	a := E'\t\tfor i in 0 .. jsonb_array_length(v_res) - 1 loop\n\t\t\texit when g.shiny_pendientes - v_shiny <= 0;\n\t\t\te := v_res -> i;\n\t\t\tif not (e ->> ''shiny'')::boolean and (select shiny_posible from public.catalogo_cartas where id = e ->> ''carta'') then\n\t\t\t\tupdate public.cartas_online set shiny = true where id = (e ->> ''id'')::uuid;\n\t\t\t\tv_res := jsonb_set(v_res, array[i::text, ''shiny''], ''true''::jsonb);\n\t\t\t\tv_shiny := v_shiny + 1;\n\t\t\tend if;\n\t\tend loop;\n';
	if position(a in d) = 0 then raise exception 'mp_aplicar_garantia cambió (bloque Shiny)'; end if;
	b := E'\t\t-- 1) Cartas del sobre cuya Shiny todavía no tiene dueño (las Shiny son únicas en todo el servidor).\n'
	  || E'\t\tfor i in 0 .. jsonb_array_length(v_res) - 1 loop\n'
	  || E'\t\t\texit when g.shiny_pendientes - v_shiny <= 0;\n'
	  || E'\t\t\te := v_res -> i;\n'
	  || E'\t\t\tif not (e ->> ''shiny'')::boolean and (select shiny_posible from public.catalogo_cartas where id = e ->> ''carta'')\n'
	  || E'\t\t\t\t\tand not exists (select 1 from public.shinys_registro r where r.carta_id = e ->> ''carta'') then\n'
	  || E'\t\t\t\tupdate public.cartas_online set shiny = true where id = (e ->> ''id'')::uuid returning shiny into v_ok;\n'
	  || E'\t\t\t\t-- Solo se anuncia Shiny si el servidor de verdad la guardó.\n'
	  || E'\t\t\t\tif coalesce(v_ok, false) then\n'
	  || E'\t\t\t\t\tv_res := jsonb_set(v_res, array[i::text, ''shiny''], ''true''::jsonb);\n'
	  || E'\t\t\t\t\tv_shiny := v_shiny + 1;\n'
	  || E'\t\t\t\tend if;\n'
	  || E'\t\t\tend if;\n'
	  || E'\t\tend loop;\n'
	  || E'\t\t-- 2) Si no alcanzó (las Shiny de esas cartas ya tienen dueño), se cambia una carta del sobre\n'
	  || E'\t\t--    por otra de la misma rareza y del mismo sobre cuya Shiny esté libre.\n'
	  || E'\t\ti := jsonb_array_length(v_res) - 1;\n'
	  || E'\t\twhile g.shiny_pendientes - v_shiny > 0 and i >= 0 loop\n'
	  || E'\t\t\te := v_res -> i;\n'
	  || E'\t\t\tif not (e ->> ''shiny'')::boolean and (select edicion from public.catalogo_cartas where id = e ->> ''carta'') is null then\n'
	  || E'\t\t\t\tv_rar := (select rareza from public.catalogo_cartas where id = e ->> ''carta'');\n'
	  || E'\t\t\t\tv_carta := null;\n'
	  || E'\t\t\t\tselect c.id into v_carta from public.catalogo_cartas c\n'
	  || E'\t\t\t\t\twhere c.activa and c.edicion is null and c.shiny_posible and c.rareza = v_rar\n'
	  || E'\t\t\t\t\t\tand (s.cartas is null or c.id = any(s.cartas)) and not (c.id = any(coalesce(s.nuevas, ''{}'')))\n'
	  || E'\t\t\t\t\t\tand not exists (select 1 from public.shinys_registro r where r.carta_id = c.id)\n'
	  || E'\t\t\t\t\torder by -ln(greatest(random(), 1e-12)) / c.peso_sorteo limit 1;\n'
	  || E'\t\t\t\tif v_carta is not null then\n'
	  || E'\t\t\t\t\tupdate public.cartas_online set carta_id = v_carta, shiny = true where id = (e ->> ''id'')::uuid\n'
	  || E'\t\t\t\t\t\treturning carta_id, shiny into v_ant, v_ok;\n'
	  || E'\t\t\t\t\tv_res := jsonb_set(v_res, array[i::text], jsonb_build_object(''id'', e ->> ''id'', ''carta'', v_ant, ''shiny'', coalesce(v_ok, false)));\n'
	  || E'\t\t\t\t\tif coalesce(v_ok, false) then v_shiny := v_shiny + 1; end if;\n'
	  || E'\t\t\t\tend if;\n'
	  || E'\t\t\tend if;\n'
	  || E'\t\t\ti := i - 1;\n'
	  || E'\t\tend loop;\n';
	d := replace(d, a, b);
	-- La garantía de Legendaria nunca cambia una copia Shiny por otra carta (se perdería esa Shiny).
	a := E'if v_rar < 3 and (select edicion from public.catalogo_cartas where id = e ->> ''carta'') is null';
	if position(a in d) = 0 then raise exception 'mp_aplicar_garantia cambió (Legendaria)'; end if;
	d := replace(d, a, E'if v_rar < 3 and not coalesce((e ->> ''shiny'')::boolean, false) and (select edicion from public.catalogo_cartas where id = e ->> ''carta'') is null');
	execute d;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Corrección pedida por la administradora (14/12/2026):
--  · La Inubriel Shiny queda para rogfaba1986, como le mostró su sobre del 14/12 20:48
--    (la copia 677ece9e… que el servidor le había guardado como normal pasa a Shiny).
--  · soy_luna_88 deja de tener esa Shiny: su copia c06635d2… pasa a versión normal
--    (sigue en su mazo, así el mazo no queda incompleto).
--  · Como compensación, soy_luna_88 recibe una Shiny al azar entre las que todavía no tienen dueño.
-- Todo queda en mp_auditoria. Las Shiny siguen siendo únicas en todo el servidor.
do $$
declare v_luna uuid; v_rog uuid; v_ok boolean; v_carta text; v_id uuid;
begin
	select id into v_luna from public.perfiles where nombre = 'soy_luna_88';
	select id into v_rog from public.perfiles where nombre = 'rogfaba1986';
	if v_luna is null or v_rog is null then raise exception 'No se encontraron las cuentas'; end if;
	if not exists (select 1 from public.cartas_online where id = 'c06635d2-998a-4977-a21c-e63d543a4eef' and dueno = v_luna and carta_id = 'inubriel' and shiny) then
		raise exception 'La Inubriel Shiny ya no está en la cuenta de soy_luna_88: no se corrige nada';
	end if;
	if not exists (select 1 from public.cartas_online where id = '677ece9e-a3ed-4ece-a8cd-bbc8bff252f3' and dueno = v_rog and carta_id = 'inubriel' and not shiny) then
		raise exception 'La copia de Inubriel de rogfaba1986 cambió: no se corrige nada';
	end if;
	-- 1) Luna: la Shiny pasa a normal.
	update public.cartas_online set shiny = false where id = 'c06635d2-998a-4977-a21c-e63d543a4eef';
	-- 2) rogfaba1986: su copia del sobre pasa a Shiny (se libera el registro y lo toma él).
	delete from public.shinys_registro where carta_id = 'inubriel';
	update public.cartas_online set shiny = true where id = '677ece9e-a3ed-4ece-a8cd-bbc8bff252f3' returning shiny into v_ok;
	if not coalesce(v_ok, false) then raise exception 'No se pudo pasar la Inubriel de rogfaba1986 a Shiny'; end if;
	-- 3) Luna: una Shiny al azar entre las libres (cartas de los sobres, sin ediciones limitadas).
	select c.id into v_carta from public.catalogo_cartas c
		where c.activa and c.edicion is null and c.shiny_posible
			and not exists (select 1 from public.shinys_registro r where r.carta_id = c.id)
		order by random() limit 1;
	if v_carta is null then raise exception 'No quedan Shiny libres para compensar'; end if;
	insert into public.cartas_online (dueno, carta_id, shiny, origen)
		values (v_luna, v_carta, true, 'compensacion:shiny_inubriel') returning id, shiny into v_id, v_ok;
	if not coalesce(v_ok, false) then raise exception 'No se pudo entregar la Shiny de compensación'; end if;
	perform public.mp_auditar('correccion_shiny', v_rog, '677ece9e-a3ed-4ece-a8cd-bbc8bff252f3'::uuid,
		jsonb_build_object('carta', 'inubriel', 'motivo', 'garantía de caja mostró Shiny sin guardarla', 'antes_de', 'soy_luna_88'));
	perform public.mp_auditar('correccion_shiny', v_luna, 'c06635d2-998a-4977-a21c-e63d543a4eef'::uuid,
		jsonb_build_object('carta', 'inubriel', 'paso_a', 'normal', 'compensacion', v_carta, 'copia_nueva', v_id));
end $$;
