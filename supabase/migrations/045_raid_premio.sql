-- =============================================================================
-- Maledicta TCG · 045: premio de la incursión de Kaiser (pedido del autor 13/12/2026).
--  · Cada jugador que vence al Liche (estuvo en la batalla y no la abandonó) recibe:
--      2 Sobres Inauguración, 1 Sobre Nuevo Ejército, 310 de oro y 1 Moneda Luna.
--  · Tirada de D20 personal hecha en el servidor: con 10 o más, 1 Sobre Nuevo Ejército extra.
--  · Se entrega dentro de raid_finalizar (una sola vez por incursión: el cierre ya está
--    protegido) y como mucho una vez cada cooldown_horas por jugador (así los probadores,
--    que no tienen cooldown, no pueden repetir el premio).
--  · El cliente solo LEE su propio resultado con raid_mi_premio (nunca lo decide).
-- =============================================================================

alter table public.movimientos_luna drop constraint if exists movimientos_luna_tipo_check;
alter table public.movimientos_luna add constraint movimientos_luna_tipo_check check (tipo = any (array[
	'compra_paypal', 'reembolso_paypal', 'ajuste_admin', 'gasto', 'premio_pase', 'intercambio', 'premio_raid']));

create table if not exists public.raid_premios (
	incursion uuid not null references public.raid_incursiones (id) on delete cascade,
	usuario uuid not null references public.perfiles (id) on delete cascade,
	d20 smallint not null check (d20 between 1 and 20),
	bonus boolean not null default false,
	entregado boolean not null default false,     -- false: ya había recibido el premio dentro del cooldown
	premio jsonb not null default '{}'::jsonb,
	creado timestamptz not null default now(),
	primary key (incursion, usuario)
);
create index if not exists raid_premios_usuario_idx on public.raid_premios (usuario, creado desc);
alter table public.raid_premios enable row level security;
revoke all on public.raid_premios from anon, authenticated;

-- Entrega el premio a todos los vencedores de una incursión (lo llama raid_finalizar).
create or replace function public.raid_entregar_premios(p_incursion uuid) returns int
language plpgsql security definer set search_path = public as $$
declare r record; v_d20 int; v_bonus boolean; v_ne int; v_dar boolean; n int := 0;
begin
	for r in select usuario from public.raid_participantes
		where incursion = p_incursion and jugo and salio is null order by puesto loop
		if exists (select 1 from public.raid_premios where incursion = p_incursion and usuario = r.usuario) then
			continue;
		end if;
		v_d20 := floor(random() * 20)::int + 1;
		v_bonus := v_d20 >= 10;
		v_dar := not exists (select 1 from public.raid_premios where usuario = r.usuario and entregado
			and creado > now() - make_interval(hours => public.raid_regla('cooldown_horas')));
		v_ne := case when v_bonus then 2 else 1 end;
		if v_dar then
			begin
			insert into public.sobres_online (usuario, sobre, cantidad) values (r.usuario, 'booster_inauguracion', 2)
				on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
			insert into public.sobres_online (usuario, sobre, cantidad) values (r.usuario, 'sobre_nuevo_ejercito', v_ne)
				on conflict (usuario, sobre) do update set cantidad = public.sobres_online.cantidad + excluded.cantidad;
			perform public.oro_mover(r.usuario, 310, 'raid', 'Incursión: Kaiser el Liche derrotado', 'raid:' || p_incursion);
			perform public.aplicar_movimiento(r.usuario, 1, 'premio_raid', format('raid:%s:%s', p_incursion, r.usuario),
				'Incursión: Kaiser el Liche derrotado');
			exception when others then
				-- Si algo falla, la incursión igual se cierra; queda registrado para revisarlo y entregarlo a mano.
				v_dar := false;
				insert into public.raid_premios (incursion, usuario, d20, bonus, entregado, premio)
					values (p_incursion, r.usuario, v_d20, v_bonus, false, jsonb_build_object('error', sqlerrm))
					on conflict do nothing;
				continue;
			end;
		end if;
		insert into public.raid_premios (incursion, usuario, d20, bonus, entregado, premio)
			values (p_incursion, r.usuario, v_d20, v_bonus, v_dar, case when v_dar then jsonb_build_object(
				'sobres', jsonb_build_array(
					jsonb_build_object('sobre', 'booster_inauguracion', 'nombre', 'Sobre Inauguración', 'cantidad', 2),
					jsonb_build_object('sobre', 'sobre_nuevo_ejercito', 'nombre', 'Sobre Nuevo Ejército', 'cantidad', v_ne)),
				'oro', 310, 'lunas', 1) else '{}'::jsonb end);
		n := n + 1;
	end loop;
	return n;
end $$;
revoke all on function public.raid_entregar_premios(uuid) from public, anon, authenticated;

-- raid_finalizar: igual que en 040, más la entrega del premio al ganar.
create or replace function public.raid_finalizar(p_incursion uuid, p_estado text, p_motivo text, p_cooldown boolean) returns void
language plpgsql security definer set search_path = public as $$
declare i public.raid_incursiones;
begin
	select * into i from public.raid_incursiones where id = p_incursion for update;
	if not found or i.estado not in ('lobby', 'en_curso') then return; end if;     -- ya cerrada: no se registra dos veces
	update public.raid_incursiones set estado = p_estado, motivo = p_motivo, finalizada = now(), version = version + 1, actualizado = now()
		where id = p_incursion;
	if p_cooldown then
		insert into public.raid_cooldowns (usuario, ultima, incursion)
			select usuario, now(), p_incursion from public.raid_participantes where incursion = p_incursion and jugo
			on conflict (usuario) do update set ultima = excluded.ultima, incursion = excluded.incursion;
	end if;
	update public.raid_participantes set activo = false where incursion = p_incursion;
	delete from public.mp_ocupacion where tipo = 'raid' and ref = p_incursion;
	if p_estado in ('victoria', 'derrota') then
		insert into public.raid_eventos (tipo, incursion, datos)
		select case when p_estado = 'victoria' then 'kaiser_derrotado' else 'incursion_fallida' end, p_incursion,
			jsonb_build_object('motivo', p_motivo, 'jugadores', i.jugadores, 'dificultad', i.dificultad ->> 'nombre',
				'ronda', (select ronda from public.raid_incursiones where id = p_incursion),
				'fase_max', (select fase_max from public.raid_incursiones where id = p_incursion),
				'participantes', (select jsonb_agg(jsonb_build_object('usuario', usuario, 'dano', dano, 'cayo', cayo, 'abandono', salio is not null) order by dano desc)
					from public.raid_participantes where incursion = p_incursion and jugo))
		on conflict (incursion) do nothing;
	end if;
	if p_estado = 'victoria' then
		perform public.raid_entregar_premios(p_incursion);
		update public.raid_eventos set procesado = now() where incursion = p_incursion;
	end if;
end $$;
revoke all on function public.raid_finalizar(uuid, text, text, boolean) from public, anon, authenticated;

-- El jugador lee SOLO su propio resultado (tirada y premio) de una incursión ganada.
create or replace function public.raid_mi_premio(p_incursion uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select case when p.usuario is null then null else jsonb_build_object(
		'd20', p.d20, 'bonus', p.bonus, 'entregado', p.entregado, 'premio', p.premio) end
	from (select 1) x left join public.raid_premios p on p.incursion = p_incursion and p.usuario = auth.uid()
$$;
revoke all on function public.raid_mi_premio(uuid) from public, anon;
grant execute on function public.raid_mi_premio(uuid) to authenticated;
