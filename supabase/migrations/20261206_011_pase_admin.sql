-- =============================================================================
-- Maledicta TCG · Pase de Batalla: el administrador puede otorgar o quitar el
-- Premium a un jugador registrado (desde GESTIÓN MONEDA LUNA). Queda auditado.
-- =============================================================================
create or replace function public.admin_pase_premium(p_usuario uuid, p_activar boolean, p_motivo text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_admin uuid := auth.uid(); v_t text := public.pase_temporada_activa(); v_res text; v_motivo text := left(trim(coalesce(p_motivo, '')), 200);
begin
	if v_admin is null or not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	if v_t is null then raise exception 'No hay una temporada del Pase activa.'; end if;
	if not exists (select 1 from auth.users where id = p_usuario) then raise exception 'Ese jugador no existe.'; end if;
	if v_motivo = '' then raise exception 'Escribí un motivo (queda registrado).'; end if;
	perform pg_advisory_xact_lock(hashtextextended('pase:' || p_usuario::text, 0));
	if p_activar then
		v_res := public.pase_activar_premium(p_usuario, v_t, null);
	else
		update public.pase_progreso set premium = false, actualizado = now()
			where temporada = v_t and usuario = p_usuario and premium;
		v_res := case when found then 'desactivado' else 'no_era_premium' end;
	end if;
	perform public.mp_auditar(case when p_activar then 'pase_premium_otorgado_admin' else 'pase_premium_quitado_admin' end,
		p_usuario, null, jsonb_build_object('temporada', v_t, 'admin', v_admin, 'motivo', v_motivo, 'resultado', v_res));
	return jsonb_build_object('temporada', v_t, 'resultado', v_res,
		'premium', coalesce((select premium from public.pase_progreso where temporada = v_t and usuario = p_usuario), false));
end $$;

-- Estado del pase de un jugador (solo administrador).
create or replace function public.admin_pase_estado(p_usuario uuid)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_t text := public.pase_temporada_activa(); p public.pase_progreso;
begin
	if not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	if v_t is null then return jsonb_build_object('activa', false); end if;
	select * into p from public.pase_progreso where temporada = v_t and usuario = p_usuario;
	return jsonb_build_object('activa', true, 'temporada', (select nombre from public.pase_temporadas where id = v_t),
		'premium', coalesce(p.premium, false), 'xp', coalesce(p.xp, 0),
		'nivel', public.pase_nivel_de(v_t, coalesce(p.xp, 0)),
		'pagado', p.orden_premium is not null,
		'reclamadas', (select count(*) from public.pase_reclamos where temporada = v_t and usuario = p_usuario));
end $$;

revoke all on function public.admin_pase_premium(uuid, boolean, text), public.admin_pase_estado(uuid) from public, anon;
grant execute on function public.admin_pase_premium(uuid, boolean, text), public.admin_pase_estado(uuid) to authenticated;
