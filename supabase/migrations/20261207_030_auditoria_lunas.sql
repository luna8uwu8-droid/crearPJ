-- =============================================================================
-- Maledicta TCG · Auditoría de Monedas Luna (07/12/2026)
-- El panel GESTIÓN MONEDA LUNA sumaba los saldos en el navegador. Ahora el
-- servidor arma el balance completo y comprueba que cuadre:
--   * Lunas en circulación = suma de todos los saldos.
--   * Cada saldo tiene que ser igual a la suma de sus movimientos.
--   * Entradas (PayPal, premios del pase, ajustes +) − salidas (gastos,
--     reembolsos, ajustes −) = circulación. Los intercambios suman 0.
--   * Las Lunas de las compras PayPal tienen que coincidir con las órdenes pagadas.
-- Solo la cuenta administradora.
-- =============================================================================
create or replace function public.admin_lunas_resumen() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
	if not public.es_admin() then raise exception 'Solo la cuenta administradora puede hacer esto.'; end if;
	with saldos as (
		select usuario, saldo from public.saldos_luna
	), movs as (
		select usuario, sum(cantidad) suma, count(*) n from public.movimientos_luna group by usuario
	), cruce as (
		select coalesce(s.usuario, m.usuario) usuario, coalesce(s.saldo, 0) saldo, coalesce(m.suma, 0) suma
		from saldos s full join movs m on m.usuario = s.usuario
	)
	select jsonb_build_object(
		'circulacion', (select coalesce(sum(saldo), 0) from saldos),
		'cuentas', (select count(*) from saldos),
		'con_saldo', (select count(*) from saldos where saldo > 0),
		'suma_movimientos', (select coalesce(sum(cantidad), 0) from public.movimientos_luna),
		'por_tipo', coalesce((select jsonb_object_agg(tipo, jsonb_build_object(
				'entradas', entradas, 'salidas', salidas, 'neto', entradas + salidas, 'cantidad', n))
			from (select tipo,
					coalesce(sum(cantidad) filter (where cantidad > 0), 0) entradas,
					coalesce(sum(cantidad) filter (where cantidad < 0), 0) salidas,
					count(*) n
				from public.movimientos_luna group by tipo) t), '{}'::jsonb),
		'paypal_ordenes_lunas', (select coalesce(sum(lunas), 0) from public.ordenes_paypal
			where estado in ('completada', 'reembolsada', 'reembolso_parcial')),
		'paypal_ordenes', (select count(*) from public.ordenes_paypal
			where estado in ('completada', 'reembolsada', 'reembolso_parcial')),
		'descuadres', coalesce((select jsonb_agg(jsonb_build_object(
				'usuario', c.usuario, 'jugador', coalesce(p.nombre, p.discord_id, c.usuario::text),
				'saldo', c.saldo, 'suma_movimientos', c.suma) order by abs(c.saldo - c.suma) desc)
			from cruce c left join public.perfiles p on p.id = c.usuario
			where c.saldo <> c.suma), '[]'::jsonb),
		'saldos_negativos', (select count(*) from saldos where saldo < 0)
	) into v;
	return v;
end $$;
revoke all on function public.admin_lunas_resumen() from public, anon;
grant execute on function public.admin_lunas_resumen() to authenticated;
