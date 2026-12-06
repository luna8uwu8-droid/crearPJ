-- =============================================================================
-- Maledicta TCG · Shiny única (autor, 06/12/2026)
-- Regla: de cada carta puede existir UNA sola versión Shiny en todo el juego.
-- Cuando una carta sale Shiny por primera vez queda registrada para siempre
-- (aunque después se venda): ya no puede volver a salir Shiny para nadie.
-- Los intercambios la pasan de dueño sin crear otra.
-- =============================================================================

create table if not exists public.shinys_registro (
	carta_id text primary key references public.catalogo_cartas (id),
	primer_dueno uuid references auth.users (id) on delete set null,
	origen text,
	salio timestamptz not null default now()
);
alter table public.shinys_registro enable row level security;
revoke all on public.shinys_registro from anon, authenticated;

-- Las Shiny que ya existen (son todas distintas al aplicar esta regla).
insert into public.shinys_registro (carta_id, primer_dueno, origen, salio)
	select distinct on (carta_id) carta_id, dueno, origen, obtenida
	from public.cartas_online where shiny order by carta_id, obtenida
	on conflict do nothing;

-- Toda carta que entra (o pasa a ser) Shiny se registra; si esa Shiny ya salió
-- antes, la carta entra como normal. Cubre sobres, traspaso del navegador y
-- cualquier otro camino futuro.
create or replace function public.mp_shiny_unica() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	if new.shiny and (tg_op = 'INSERT' or not old.shiny) then
		insert into public.shinys_registro (carta_id, primer_dueno, origen)
			values (new.carta_id, new.dueno, new.origen)
			on conflict (carta_id) do nothing;
		if not found then
			new.shiny := false;
		end if;
	end if;
	return new;
end $$;
revoke all on function public.mp_shiny_unica() from public, anon, authenticated;

drop trigger if exists cartas_shiny_unica on public.cartas_online;
create trigger cartas_shiny_unica before insert or update of shiny on public.cartas_online
	for each row execute function public.mp_shiny_unica();

-- Garantía extra: nunca dos copias Shiny de la misma carta a la vez.
create unique index if not exists cartas_online_shiny_unica on public.cartas_online (carta_id) where shiny;

-- Control para la cuenta administradora: todas las cartas, cuáles ya salieron
-- Shiny (quién la tiene hoy) y cuáles faltan.
create or replace function public.admin_shinys() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
	if not public.es_admin() then raise exception 'Solo para la cuenta administradora.'; end if;
	return (select jsonb_agg(jsonb_build_object(
		'carta', k.id, 'nombre', k.nombre, 'rareza', k.rareza, 'tipo', k.tipo,
		'salio', r.salio is not null, 'fecha', r.salio, 'origen', r.origen,
		'primer_dueno', (select public.mp_nombre(r.primer_dueno)),
		'dueno_actual', (select public.mp_nombre(c.dueno) from public.cartas_online c where c.carta_id = k.id and c.shiny limit 1))
		order by (r.salio is null), r.salio, k.rareza desc, k.nombre)
		from public.catalogo_cartas k left join public.shinys_registro r on r.carta_id = k.id
		where k.activa and k.shiny_posible);
end $$;
revoke all on function public.admin_shinys() from public, anon;
grant execute on function public.admin_shinys() to authenticated;

-- Al abrir un sobre, el resultado que ve el jugador es el que quedó guardado
-- (si la Shiny ya había salido, la carta sale normal).
do $$
declare d text;
begin
	d := pg_get_functiondef('public.mp_abrir_sobre_online(text)'::regprocedure);
	if position('returning id into v_id;' in d) > 0 then
		d := replace(d, 'returning id into v_id;', 'returning id, shiny into v_id, v_shiny;');
		execute d;
	end if;
end $$;
