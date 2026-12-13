-- =============================================================================
-- Maledicta TCG · 046: donaciones por Mercado Pago a través de Cafecito (Argentina).
--  · El donante elige un monto en USD; el servidor lo convierte a pesos con el dólar
--    blue del momento (DolarAPI) y a cafecitos con el precio real del perfil de Cafecito.
--  · El servidor le da un código único (ej. MLD-7K3QX) que el donante escribe en el
--    mensaje del cafecito. La donación se acredita SOLO cuando el servidor encuentra ese
--    código en el historial de cafecitos recibidos (Cafecito lo publica recién cuando
--    el pago se completó). El navegador nunca confirma nada.
--  · El usuario de Cafecito vive solo en el servidor (config_privada, sin acceso del cliente).
--  · La donación confirmada suma al Muro de Mecenas, a la hoguera y desbloquea las
--    herramientas igual que PayPal (misma tabla donaciones, monto en USD equivalente).
-- =============================================================================

-- Configuración privada (mp_config es de lectura pública: esto va aparte, sin acceso del cliente).
create table if not exists public.config_privada (clave text primary key, valor jsonb not null, descripcion text);
alter table public.config_privada enable row level security;
revoke all on public.config_privada from anon, authenticated;
insert into public.config_privada (clave, valor, descripcion) values
	('cafecito', '{"usuario": "soyluna88", "activo": true}'::jsonb, 'Cuenta de Cafecito para donaciones con Mercado Pago (solo servidor)')
on conflict (clave) do nothing;
delete from public.mp_config where clave = 'cafecito';

create table if not exists public.ordenes_cafecito (
	id uuid primary key default gen_random_uuid(),
	usuario uuid not null references public.perfiles (id) on delete cascade,
	codigo text not null unique,
	monto_usd numeric(10, 2) not null check (monto_usd > 0),
	cotizacion numeric(12, 2) not null check (cotizacion > 0),      -- pesos por dólar (blue, venta)
	precio_cafecito numeric(12, 2) not null check (precio_cafecito > 0),
	cafecitos int not null check (cafecitos > 0),                    -- sugeridos
	monto_ars numeric(14, 2) not null,
	estado text not null default 'pendiente' check (estado in ('pendiente', 'confirmada', 'vencida')),
	actividad text unique,                                           -- id del cafecito en Cafecito (se usa una sola vez)
	cafecitos_recibidos int,
	terminos_version text not null,
	creada timestamptz not null default now(),
	vence timestamptz not null default now() + interval '48 hours',
	confirmada timestamptz
);
create index if not exists ordenes_cafecito_usuario_idx on public.ordenes_cafecito (usuario, creada desc);
create index if not exists ordenes_cafecito_pend_idx on public.ordenes_cafecito (estado) where estado = 'pendiente';
alter table public.ordenes_cafecito enable row level security;
revoke all on public.ordenes_cafecito from anon, authenticated;

-- donaciones: ahora puede venir de PayPal (orden) o de Cafecito (orden_cafecito).
alter table public.donaciones alter column orden drop not null;
alter table public.donaciones add column if not exists orden_cafecito uuid unique references public.ordenes_cafecito (id);
alter table public.donaciones drop constraint if exists donaciones_origen_check;
alter table public.donaciones add constraint donaciones_origen_check check (num_nonnulls(orden, orden_cafecito) = 1);

-- Confirma una orden (la llama el servidor cuando encontró el código en Cafecito).
create or replace function public.cafecito_confirmar(p_orden uuid, p_actividad text, p_cafecitos int) returns text
language plpgsql security definer set search_path = public as $$
declare o public.ordenes_cafecito; v_usd numeric(10, 2);
begin
	select * into o from public.ordenes_cafecito where id = p_orden for update;
	if not found then return 'orden_desconocida'; end if;
	if o.estado = 'confirmada' then return 'ya_confirmada'; end if;
	if coalesce(p_cafecitos, 0) < 1 or coalesce(p_actividad, '') = '' then return 'invalida'; end if;
	if exists (select 1 from public.ordenes_cafecito where actividad = p_actividad) then return 'actividad_usada'; end if;
	-- Monto real recibido (cafecitos × precio) pasado a USD con la cotización de la orden.
	v_usd := greatest(0.01, round(p_cafecitos * o.precio_cafecito / o.cotizacion, 2));
	update public.ordenes_cafecito set estado = 'confirmada', actividad = p_actividad, cafecitos_recibidos = p_cafecitos,
		confirmada = now() where id = o.id;
	insert into public.donaciones (usuario, orden_cafecito, monto, moneda) values (o.usuario, o.id, v_usd, 'USD');
	perform public.mp_auditar('donacion', o.usuario, o.id, jsonb_build_object('medio', 'cafecito', 'cafecitos', p_cafecitos));
	return 'confirmada';
end $$;
revoke all on function public.cafecito_confirmar(uuid, text, int) from public, anon, authenticated;
grant execute on function public.cafecito_confirmar(uuid, text, int) to service_role;

-- Permisos explícitos para la función de servidor (este proyecto no da grants por defecto a service_role)
grant select on public.config_privada to service_role;
grant select, insert, update on public.ordenes_cafecito to service_role;
