-- 038 · La Hoguera de Maledicta (pestaña "Alimentar Servidor")
-- La hoguera tiene combustible medido en horas y se consume a 1 hora por hora real.
-- Cada donación confirmada por PayPal (fila en public.donaciones) suma un leño FIJO de 48 h,
-- sea cual sea el monto: así la hoguera nunca deja adivinar cuánto donó alguien.
-- El tope es 14 días (336 h). Un reembolso total quita el leño de esa donación.
-- El cliente solo puede LEER el estado; únicamente los triggers de donaciones lo modifican.

create table if not exists public.hoguera (
	id int primary key default 1 check (id = 1),
	combustible numeric(10, 3) not null default 0,       -- horas que quedaban en "actualizado"
	actualizado timestamptz not null default now(),
	encendida timestamptz not null default now()
);
alter table public.hoguera enable row level security;
revoke all on public.hoguera from anon, authenticated;

alter table public.donaciones add column if not exists hoguera_horas numeric(6, 2) not null default 0;

-- Fuego inicial encendido por el Staff al abrir la pestaña: 72 h (3 días),
-- más un leño de 48 h por cada donación que ya existía (sin pasar el tope de 336 h).
insert into public.hoguera (id, combustible, actualizado)
values (1, least(336, 72 + 48 * (select count(*) from public.donaciones where monto > reembolsado)), now())
on conflict (id) do nothing;
update public.donaciones set hoguera_horas = 48 where monto > reembolsado and hoguera_horas = 0;

create or replace function public.hoguera_const(p text) returns numeric
language sql immutable as $$
	select case p when 'leno' then 48::numeric when 'max' then 336::numeric end
$$;

-- Combustible restante ahora mismo (sin escribir nada).
create or replace function public.hoguera_restante() returns numeric
language sql stable security definer set search_path = public as $$
	select greatest(0, h.combustible - extract(epoch from (now() - h.actualizado)) / 3600.0)
	from public.hoguera h where h.id = 1
$$;

-- Suma (o resta) horas consolidando primero lo ya consumido. Interna: sin grant a clientes.
create or replace function public.hoguera_sumar(p_horas numeric) returns numeric
language plpgsql security definer set search_path = public as $$
declare v numeric; r numeric;
begin
	perform 1 from public.hoguera where id = 1 for update;
	r := public.hoguera_restante();
	v := least(public.hoguera_const('max'), greatest(0, r + p_horas));
	update public.hoguera set combustible = v, actualizado = now(),
		encendida = case when r <= 0 and p_horas > 0 then now() else encendida end
	where id = 1;
	return v;
end $$;
revoke all on function public.hoguera_sumar(numeric) from public, anon, authenticated;

create or replace function public.hoguera_donacion_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	if tg_op = 'INSERT' then
		if new.monto > new.reembolsado then
			update public.donaciones set hoguera_horas = public.hoguera_const('leno') where id = new.id;
			perform public.hoguera_sumar(public.hoguera_const('leno'));
		end if;
	elsif tg_op = 'UPDATE' then
		-- reembolso total: se retira el leño de esa donación (lo que ya ardió no vuelve, pero el resto sí se va)
		if new.monto <= new.reembolsado and old.monto > old.reembolsado and old.hoguera_horas > 0 then
			update public.donaciones set hoguera_horas = 0 where id = new.id;
			perform public.hoguera_sumar(-old.hoguera_horas);
		end if;
	end if;
	return null;
end $$;

drop trigger if exists hoguera_donacion_ins on public.donaciones;
create trigger hoguera_donacion_ins after insert on public.donaciones
	for each row execute function public.hoguera_donacion_trg();
drop trigger if exists hoguera_donacion_upd on public.donaciones;
create trigger hoguera_donacion_upd after update of reembolsado on public.donaciones
	for each row execute function public.hoguera_donacion_trg();

-- Estado público (anon): nivel, horas restantes, leños y los últimos donantes SIN montos.
create or replace function public.hoguera_estado() returns jsonb
language sql stable security definer set search_path = public as $$
	with r as (select public.hoguera_restante() h),
	u as (
		select d.id, d.creada,
			case when coalesce(p.visible, true)
				then coalesce(nullif(pf.nombre_perfil, ''), nullif(pf.nombre, ''), 'Aventurero') end nombre
		from public.donaciones d
		left join public.perfiles pf on pf.id = d.usuario
		left join public.donantes_pref p on p.usuario = d.usuario
		where d.monto > d.reembolsado
		order by d.creada desc limit 6)
	select jsonb_build_object(
		'horas', round(r.h, 3),
		'max', public.hoguera_const('max'),
		'leno', public.hoguera_const('leno'),
		'nivel', round(r.h / public.hoguera_const('max'), 4),
		'estado', case when r.h <= 0 then 'apagada' when r.h < 24 then 'brasas' when r.h < 72 then 'debil'
			when r.h < 192 then 'viva' else 'furiosa' end,
		'lenos', (select count(*) from public.donaciones where monto > reembolsado),
		'ahora', now(),
		'ultimos', coalesce((select jsonb_agg(jsonb_build_object(
			'id', md5('leno:' || u.id::text), 'nombre', u.nombre, 'creada', u.creada) order by u.creada desc) from u), '[]'::jsonb))
	from r
$$;
grant execute on function public.hoguera_estado() to anon, authenticated;
