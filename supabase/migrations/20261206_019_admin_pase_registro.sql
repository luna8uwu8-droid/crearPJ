-- GESTIÓN MONEDA LUNA: registro de Pases de Batalla Premium (compras con PayPal,
-- reembolsos y los otorgados o quitados por administración). Solo administradora.
create or replace function public.admin_pase_registro(p_limite int default 200) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
	if not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	return jsonb_build_object(
		'resumen', (select jsonb_build_object(
			'pagados', count(*) filter (where o.estado = 'completada'),
			'reembolsados', count(*) filter (where o.estado in ('reembolsada', 'reembolso_parcial')),
			'pendientes', count(*) filter (where o.estado = 'creada' and o.paypal_order_id is not null),
			'recaudado', coalesce(sum(o.precio - o.monto_reembolsado) filter (where o.estado in ('completada', 'reembolso_parcial')), 0),
			'otorgados_admin', (select count(*) from public.mp_auditoria a where a.tipo = 'pase_premium_otorgado_admin'),
			'premium_activos', (select count(*) from public.pase_progreso p where p.premium))
			from public.ordenes_paypal o where o.producto like 'pase_premium:%'),
		'eventos', (select coalesce(jsonb_agg(e order by e.fecha desc), '[]') from (
			select * from (
				select o.creado fecha, coalesce(o.completado, o.creado) fecha_pago, 'compra' tipo, o.estado,
					o.usuario, coalesce(pf.nombre, pf.discord_id, o.usuario::text) jugador,
					substring(o.producto from 14) temporada, o.precio, o.moneda, o.monto_reembolsado,
					o.paypal_capture_id, null::text motivo, null::text admin
				from public.ordenes_paypal o left join public.perfiles pf on pf.id = o.usuario
				where o.producto like 'pase_premium:%' and (o.estado <> 'creada' or o.paypal_order_id is not null)
				union all
				select a.creado, a.creado, case a.tipo when 'pase_premium_otorgado_admin' then 'otorgado' else 'quitado' end, a.datos ->> 'resultado',
					a.usuario, coalesce(pf.nombre, pf.discord_id, a.usuario::text),
					a.datos ->> 'temporada', null, null, null, null, a.datos ->> 'motivo',
					coalesce(pa.nombre, a.datos ->> 'admin')
				from public.mp_auditoria a left join public.perfiles pf on pf.id = a.usuario
					left join public.perfiles pa on pa.id::text = a.datos ->> 'admin'
				where a.tipo in ('pase_premium_otorgado_admin', 'pase_premium_quitado_admin')
			) x order by fecha desc limit greatest(1, least(coalesce(p_limite, 200), 1000))) e));
end $$;
revoke all on function public.admin_pase_registro(int) from public, anon;
grant execute on function public.admin_pase_registro(int) to authenticated;
