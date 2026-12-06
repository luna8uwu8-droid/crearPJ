-- =============================================================================
-- Maledicta TCG · Campaña: los jefes se pueden combatir siempre, pero el premio
-- (oro y sobres) se entrega una sola vez cada 24 horas por jefe.
-- La primera victoria contra cada jefe siempre da su premio.
-- =============================================================================
alter table public.campania_victorias add column if not exists premio_ultimo timestamptz;
-- Quien ya venció a un jefe en las últimas 24 h espera desde esa victoria.
update public.campania_victorias set premio_ultimo = ultima where premio_ultimo is null;

insert into public.mp_config (clave, valor, descripcion) values ('campania_horas_entre_premios', '24', 'Horas entre premios del mismo jefe de la campaña')
	on conflict (clave) do nothing;

create or replace function public.campania_premio(p_enemigo text, p_victoria boolean)
returns jsonb
language plpgsql security definer set search_path = public as $function$
declare
	v_uid uuid := auth.uid(); e public.campania_enemigos; v_primera boolean; v_oro int := 0; v_tope int; v_dado int;
	v_sobres jsonb := '{}'; k text; v_premio_ultimo timestamptz; v_saldo bigint; v_espera interval; v_con_premio boolean;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	select * into e from public.campania_enemigos where id = p_enemigo and activo;
	if not found or not coalesce(p_victoria, false) then
		return jsonb_build_object('primera', false, 'oro', 0, 'sobres', '{}'::jsonb);
	end if;
	perform pg_advisory_xact_lock(hashtextextended('oro:' || v_uid::text, 0));
	v_espera := make_interval(hours => public.mp_cfg('campania_horas_entre_premios'));
	select premio_ultimo into v_premio_ultimo from public.campania_victorias where usuario = v_uid and enemigo = p_enemigo;
	v_primera := not found;
	v_con_premio := v_primera or v_premio_ultimo is null or v_premio_ultimo <= now() - v_espera;
	insert into public.campania_victorias (usuario, enemigo, victorias, primera, ultima, premio_ultimo)
		values (v_uid, p_enemigo, 1, now(), now(), now())
		on conflict (usuario, enemigo) do update set victorias = public.campania_victorias.victorias + 1, ultima = now(),
			premio_ultimo = case when v_con_premio then now() else public.campania_victorias.premio_ultimo end;

	perform public.pase_evento(v_uid, 'combate_ganado');
	perform public.pase_evento(v_uid, 'combate_jugado');
	if v_primera then
		perform public.pase_evento(v_uid, 'campeon_nuevo');
	end if;

	if not v_con_premio then
		-- Ya cobró el premio de este jefe en las últimas 24 h: la victoria cuenta, el premio no.
		return jsonb_build_object('primera', false, 'oro', 0, 'sobres', '{}'::jsonb, 'sin_premio', true,
			'proximo_premio', v_premio_ultimo + v_espera,
			'oro_total', (select oro from public.oro_jugadores where usuario = v_uid));
	end if;

	if v_primera then
		v_oro := e.oro_victoria + e.oro_primera;
		v_sobres := e.sobres_primera;
	else
		-- Victorias repetidas: oro con tope diario (además de las 24 h por jefe).
		v_tope := public.mp_cfg('campania_oro_repeticion_dia');
		insert into public.campania_oro_dia (usuario, dia, oro) values (v_uid, current_date, 0) on conflict do nothing;
		select oro into v_dado from public.campania_oro_dia where usuario = v_uid and dia = current_date for update;
		v_oro := greatest(0, least(e.oro_victoria, v_tope - v_dado));
		update public.campania_oro_dia set oro = oro + v_oro where usuario = v_uid and dia = current_date;
	end if;
	for k in select jsonb_object_keys(e.sobres_repeticion) loop
		v_sobres := jsonb_set(v_sobres, array[k], to_jsonb(coalesce((v_sobres ->> k)::int, 0) + (e.sobres_repeticion ->> k)::int));
	end loop;
	if v_oro > 0 then
		v_saldo := public.oro_mover(v_uid, v_oro, 'campania', 'Victoria contra ' || p_enemigo);
	end if;
	for k in select jsonb_object_keys(v_sobres) loop
		if (v_sobres ->> k)::int > 0 and exists (select 1 from public.catalogo_sobres where id = k) then
			insert into public.sobres_online (usuario, sobre, cantidad) values (v_uid, k, (v_sobres ->> k)::int)
				on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
		end if;
	end loop;
	return jsonb_build_object('primera', v_primera, 'oro', v_oro, 'sobres', v_sobres, 'sin_premio', false,
		'proximo_premio', now() + v_espera,
		'oro_total', coalesce(v_saldo, (select oro from public.oro_jugadores where usuario = v_uid)));
end $function$;

-- Cuándo vuelve a dar premio cada jefe (para mostrarlo en la lista de la campaña).
create or replace function public.campania_premios_estado()
returns jsonb
language sql stable security definer set search_path = public as $$
	select coalesce(jsonb_object_agg(enemigo, premio_ultimo + make_interval(hours => public.mp_cfg('campania_horas_entre_premios'))), '{}'::jsonb)
	from public.campania_victorias
	where usuario = auth.uid() and premio_ultimo is not null
		and premio_ultimo + make_interval(hours => public.mp_cfg('campania_horas_entre_premios')) > now()
$$;
revoke all on function public.campania_premios_estado() from public, anon;
grant execute on function public.campania_premios_estado() to authenticated;
