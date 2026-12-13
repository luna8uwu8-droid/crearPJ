-- 048 · Kaiser abierto YA para todos y sin modo prueba (13/12/2026).
-- Nuevo ajuste opcional raid_config.calendario.abierto_hasta (fecha ISO): mientras now() sea anterior,
-- el evento queda abierto aunque no sea día de evento. Se fija hasta el cierre normal del sábado 19/12
-- (domingo 20/12 00:00 de Buenos Aires), así empalma con el calendario de jueves a sábado.
-- Para volver al calendario normal: update public.raid_config set valor = valor - 'abierto_hasta' where clave = 'calendario';

create or replace function public.raid_calendario() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c jsonb := public.raid_cfg('calendario'); v_zona text; v_dias int[]; v_local timestamp; v_hoy date;
	v_dow int; v_abierto boolean; v_abre timestamptz; v_cierra timestamptz; i int; v_extra timestamptz;
begin
	v_zona := coalesce(c ->> 'zona', 'America/Buenos_Aires');
	select array_agg(x::int) into v_dias from jsonb_array_elements_text(coalesce(c -> 'dias', '[4,5,6]'::jsonb)) x;
	v_local := now() at time zone v_zona;
	v_hoy := v_local::date;
	v_dow := extract(isodow from v_local)::int;
	v_abierto := v_dow = any (v_dias);
	begin v_extra := (c ->> 'abierto_hasta')::timestamptz; exception when others then v_extra := null; end;
	if v_abierto then
		for i in 1..7 loop
			if not (extract(isodow from v_hoy + i)::int = any (v_dias)) then
				v_cierra := ((v_hoy + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
		if v_extra is not null and v_extra > v_cierra then v_cierra := v_extra; end if;
		for i in 1..14 loop
			if extract(isodow from (v_cierra at time zone v_zona)::date + i)::int = any (v_dias) then
				v_abre := (((v_cierra at time zone v_zona)::date + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
	elsif v_extra is not null and now() < v_extra then
		-- apertura extraordinaria: si el período extra toca un tramo de días de evento, cierra al final de ese tramo
		v_abierto := true;
		v_cierra := v_extra;
		for i in 0..14 loop
			if extract(isodow from (v_cierra at time zone v_zona)::date + i)::int = any (v_dias) then
				v_abre := (((v_cierra at time zone v_zona)::date + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
		if v_abre = v_cierra then v_abre := null;
			for i in 1..7 loop
				if not (extract(isodow from (v_extra at time zone v_zona)::date + i)::int = any (v_dias)) then
					v_cierra := (((v_extra at time zone v_zona)::date + i)::timestamp) at time zone v_zona; exit;
				end if;
			end loop;
			for i in 1..14 loop
				if extract(isodow from (v_cierra at time zone v_zona)::date + i)::int = any (v_dias) then
					v_abre := (((v_cierra at time zone v_zona)::date + i)::timestamp) at time zone v_zona; exit;
				end if;
			end loop;
		end if;
	else
		for i in 1..7 loop
			if extract(isodow from v_hoy + i)::int = any (v_dias) then
				v_abre := ((v_hoy + i)::timestamp) at time zone v_zona; exit;
			end if;
		end loop;
	end if;
	return jsonb_build_object('abierto', v_abierto, 'ahora', now(), 'cierra', v_cierra, 'abre', v_abre, 'zona', v_zona,
		'nombre', 'La Resurrección del Liche', 'jefe', 'Kaiser el Liche', 'titulo', 'El Emperador de los Muertos');
end $$;

update public.raid_config set valor = valor || '{"oculto": false, "abierto_hasta": "2026-12-20T00:00:00-03:00"}'::jsonb where clave = 'calendario';
-- Sin modo prueba: la cuenta administradora juega como cualquier jugador.
update public.raid_config set valor = valor || '{"probador_admin": false}'::jsonb where clave = 'reglas';
delete from public.raid_probadores;
