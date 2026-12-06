-- =============================================================================
-- Maledicta TCG · Migración 003 · Estado de las partidas para el motor del servidor
-- La función de combate (Edge Function "combate", con la clave de servicio) lee
-- y guarda el estado. Ningún cliente puede llamar estas funciones.
-- =============================================================================

create or replace function public.mp_partida_leer(p_partida uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object('partida', to_jsonb(p), 'estado', to_jsonb(e))
	from public.partidas p join public.partidas_estado e on e.partida = p.id
	where p.id = p_partida
$$;

-- Guarda el nuevo estado solo si nadie lo cambió desde que se leyó (versión).
-- Si hay ganador, cierra la partida con un único resultado. Devuelve la versión nueva
-- o -1 si hubo conflicto (otra jugada se guardó antes).
create or replace function public.mp_partida_guardar(p_partida uuid, p_version int, p_estado jsonb,
		p_turno_de uuid, p_usuario uuid, p_accion jsonb, p_ganador uuid) returns int
language plpgsql security definer set search_path = public as $$
declare v public.partidas; v_nueva int;
begin
	select * into v from public.partidas where id = p_partida for update;
	if not found then raise exception 'La partida no existe.'; end if;
	if v.version <> p_version then return -1; end if;
	if v.estado <> 'en_curso' then return -1; end if;
	v_nueva := p_version + 1;
	update public.partidas_estado set estado_juego = p_estado where partida = p_partida;
	update public.partidas set version = v_nueva, turno_de = p_turno_de, ultimo_movimiento = now()
		where id = p_partida;
	if p_accion is not null then
		insert into public.partidas_acciones (partida, usuario, version, accion)
			values (p_partida, p_usuario, v_nueva, p_accion);
	end if;
	if p_ganador is not null then
		perform public.mp_cerrar_partida(p_partida, p_ganador, 'victoria');
		select version into v_nueva from public.partidas where id = p_partida;
	end if;
	return v_nueva;
end $$;

revoke all on function public.mp_partida_leer(uuid) from public, anon, authenticated;
revoke all on function public.mp_partida_guardar(uuid, int, jsonb, uuid, uuid, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.mp_partida_leer(uuid) to service_role;
grant execute on function public.mp_partida_guardar(uuid, int, jsonb, uuid, uuid, jsonb, uuid) to service_role;

-- La función de combate usa la clave de servicio: necesita permisos sobre las tablas.
grant select, insert, update on public.partidas, public.partidas_estado, public.partidas_acciones,
	public.mp_errores, public.mp_auditoria to service_role;
