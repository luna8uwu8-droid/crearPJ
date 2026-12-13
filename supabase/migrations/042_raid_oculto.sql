-- 042 · La Resurrección del Liche queda OCULTA para todos menos los probadores.
-- Mientras raid_config.calendario.oculto sea true, quien no es probador no ve el evento (el juego esconde el cartel)
-- y el servidor rechaza crear, unirse e iniciar aunque sea jueves. Los probadores lo ven siempre abierto.
-- Mostrarlo a todos (con su calendario normal de jueves a sábado):
--   update public.raid_config set valor = valor || '{"oculto": false}'::jsonb where clave = 'calendario';

update public.raid_config set valor = valor || '{"oculto": true}'::jsonb where clave = 'calendario';

create or replace function public.raid_evento_estado() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e jsonb := public.raid_calendario();
	v_oculto boolean := coalesce((public.raid_cfg('calendario') ->> 'oculto')::boolean, false);
	v_probador boolean := public.raid_es_probador(auth.uid());
begin
	if v_oculto and not v_probador then
		return jsonb_build_object('oculto', true, 'abierto', false, 'ahora', e -> 'ahora');
	end if;
	if v_probador and (v_oculto or not (e ->> 'abierto')::boolean) then
		e := e || jsonb_build_object('abierto', true, 'prueba', true,
			'cierra', case when (e ->> 'abierto')::boolean then e -> 'cierra' else e -> 'abre' end);
	end if;
	return e;
end $$;
grant execute on function public.raid_evento_estado() to anon, authenticated;

-- Los probadores no tienen espera: tampoco se les muestra el contador.
create or replace function public.raid_cooldown_de(p_usuario uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select case when public.raid_es_probador(p_usuario)
		then c || jsonb_build_object('disponible', true, 'restante_seg', 0, 'disponible_en', null, 'prueba', true) else c end
	from (select public.raid_cooldown_real(p_usuario) c) x
$$;
revoke all on function public.raid_cooldown_de(uuid) from public, anon, authenticated;
