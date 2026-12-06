-- =============================================================================
-- Maledicta TCG · Perfil público (nombre y foto elegidos en el juego)
--
-- - perfiles.nombre / avatar_url siguen siendo los de Discord.
-- - perfiles.nombre_perfil / avatar_perfil son los que el jugador configura en
--   PERFIL. Si existen, son los que ven todos (lobby, chat, combates).
-- - El nombre de perfil es ÚNICO en todo el juego (sin distinguir mayúsculas ni
--   espacios repetidos). Tampoco puede coincidir con el nombre que otro jugador
--   muestra hoy (su nombre de Discord si no eligió uno).
-- - La foto se sube al almacenamiento "avatares" (lectura pública); cada jugador
--   solo puede escribir su propio archivo <id>.png.
-- =============================================================================

alter table public.perfiles add column if not exists nombre_perfil text;
alter table public.perfiles add column if not exists avatar_perfil text;
alter table public.perfiles add column if not exists perfil_actualizado timestamptz;

-- Clave de comparación de nombres: minúsculas, sin espacios al borde ni repetidos.
create or replace function public.mp_clave_nombre(p text) returns text
language sql immutable as $$
	select lower(regexp_replace(trim(coalesce(p, '')), '\s+', ' ', 'g'))
$$;

create unique index if not exists perfiles_nombre_perfil_unico
	on public.perfiles (public.mp_clave_nombre(nombre_perfil)) where nombre_perfil is not null;

insert into public.mp_config (clave, valor) values
	('almacenamiento_publico', to_jsonb('https://yfbsvhkykqcntlfzpbvn.supabase.co/storage/v1/object/public/'::text))
	on conflict (clave) do nothing;

-- Nombre y foto que ve todo el mundo.
create or replace function public.mp_nombre(p_usuario uuid) returns text
language sql stable security definer set search_path = public as $$
	select coalesce((select coalesce(nullif(trim(nombre_perfil), ''), nullif(left(trim(nombre), 24), ''))
		from public.perfiles where id = p_usuario), 'Jugador')
$$;

create or replace function public.mp_avatar(p_usuario uuid) returns text
language sql stable security definer set search_path = public as $$
	select coalesce(nullif(avatar_perfil, ''), avatar_url) from public.perfiles where id = p_usuario
$$;

-- La presencia del lobby siempre muestra el nombre y la foto vigentes.
create or replace function public.mp_presencia_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
	new.nombre := public.mp_nombre(new.usuario);
	new.avatar_url := public.mp_avatar(new.usuario);
	return new;
end $$;

drop trigger if exists presencia_perfil on public.presencia;
create trigger presencia_perfil before insert or update on public.presencia
	for each row execute function public.mp_presencia_perfil();

-- Valida el formato. Devuelve el nombre limpio o lanza el error para el jugador.
create or replace function public.mp_validar_nombre(p_nombre text) returns text
language plpgsql immutable as $$
declare v text := regexp_replace(trim(coalesce(p_nombre, '')), '\s+', ' ', 'g');
begin
	if char_length(v) < 3 then raise exception 'El nombre tiene que tener al menos 3 caracteres.'; end if;
	if char_length(v) > 20 then raise exception 'El nombre puede tener hasta 20 caracteres.'; end if;
	if v !~ '^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ _.\-]+$' then
		raise exception 'Usá solo letras, números, espacios, punto, guion o guion bajo.';
	end if;
	return v;
end $$;

-- ¿Lo usa otro jugador (como nombre de perfil, o como el nombre que muestra hoy)?
create or replace function public.mp_nombre_ocupado(p_nombre text, p_excepto uuid) returns boolean
language sql stable security definer set search_path = public as $$
	select exists (
		select 1 from public.perfiles p
		where p.id is distinct from p_excepto
		and (public.mp_clave_nombre(p.nombre_perfil) = public.mp_clave_nombre(p_nombre)
			or (p.nombre_perfil is null and public.mp_clave_nombre(p.nombre) = public.mp_clave_nombre(p_nombre))))
$$;

-- Consulta rápida para la pantalla de perfil (mientras se escribe).
create or replace function public.perfil_nombre_disponible(p_nombre text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v text;
begin
	if auth.uid() is null then raise exception 'Tenés que iniciar sesión.'; end if;
	begin
		v := public.mp_validar_nombre(p_nombre);
	exception when others then
		return jsonb_build_object('disponible', false, 'motivo', sqlerrm);
	end;
	if public.mp_nombre_ocupado(v, auth.uid()) then
		return jsonb_build_object('disponible', false, 'motivo', 'Ese nombre ya lo usa otro jugador.');
	end if;
	return jsonb_build_object('disponible', true, 'nombre', v);
end $$;

-- Guarda el perfil. p_avatar: 'subido' (ya se subió <id>.png), 'quitar' o null (no tocar).
-- El chequeo de nombre repetido es obligatorio y además lo garantiza el índice único.
create or replace function public.perfil_guardar(p_nombre text, p_avatar text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v text; v_url text;
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	perform pg_advisory_xact_lock(hashtextextended('mp_perfil_nombre', 0));
	v := public.mp_validar_nombre(p_nombre);
	if public.mp_nombre_ocupado(v, v_uid) then raise exception 'Ese nombre ya lo usa otro jugador.'; end if;
	if p_avatar = 'subido' then
		if not exists (select 1 from storage.objects where bucket_id = 'avatares' and name = v_uid::text || '.png') then
			raise exception 'No se encontró la imagen subida.';
		end if;
		v_url := (select valor #>> '{}' from public.mp_config where clave = 'almacenamiento_publico')
			|| 'avatares/' || v_uid::text || '.png?v=' || floor(extract(epoch from clock_timestamp()))::bigint;
	end if;
	begin
		update public.perfiles set nombre_perfil = v,
			avatar_perfil = case when p_avatar = 'subido' then v_url when p_avatar = 'quitar' then null else avatar_perfil end,
			perfil_actualizado = now()
			where id = v_uid;
	exception when unique_violation then
		raise exception 'Ese nombre ya lo usa otro jugador.';
	end;
	if not found then raise exception 'No se encontró tu perfil.'; end if;
	-- Refresca el lobby enseguida (el disparador pone nombre y foto).
	update public.presencia set latido = latido where usuario = v_uid;
	perform public.mp_auditar('perfil', v_uid, null, jsonb_build_object('nombre', v, 'avatar', p_avatar));
	return (select jsonb_build_object('nombre', nombre_perfil, 'avatar', avatar_perfil) from public.perfiles where id = v_uid);
end $$;

-- Perfil propio (para sincronizar al iniciar sesión).
create or replace function public.perfil_mio() returns jsonb
language sql stable security definer set search_path = public as $$
	select jsonb_build_object('nombre', nombre_perfil, 'avatar', avatar_perfil, 'nombre_discord', nombre)
	from public.perfiles where id = auth.uid()
$$;

revoke all on function public.mp_clave_nombre(text), public.mp_avatar(uuid), public.mp_presencia_perfil(),
	public.mp_validar_nombre(text), public.mp_nombre_ocupado(text, uuid) from public, anon, authenticated;
grant execute on function public.mp_clave_nombre(text) to authenticated;
grant execute on function public.perfil_nombre_disponible(text), public.perfil_guardar(text, text), public.perfil_mio()
	to authenticated;
revoke execute on function public.perfil_nombre_disponible(text), public.perfil_guardar(text, text), public.perfil_mio()
	from public, anon;

-- Almacenamiento de fotos: lectura pública, cada uno escribe solo <su id>.png (PNG, hasta 300 KB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
	values ('avatares', 'avatares', true, 307200, array['image/png'])
	on conflict (id) do update set public = true, file_size_limit = 307200, allowed_mime_types = array['image/png'];

drop policy if exists avatares_subir on storage.objects;
create policy avatares_subir on storage.objects for insert to authenticated
	with check (bucket_id = 'avatares' and name = auth.uid()::text || '.png');
drop policy if exists avatares_cambiar on storage.objects;
create policy avatares_cambiar on storage.objects for update to authenticated
	using (bucket_id = 'avatares' and name = auth.uid()::text || '.png')
	with check (bucket_id = 'avatares' and name = auth.uid()::text || '.png');
drop policy if exists avatares_leer_propio on storage.objects;
create policy avatares_leer_propio on storage.objects for select to authenticated
	using (bucket_id = 'avatares' and name = auth.uid()::text || '.png');
drop policy if exists avatares_borrar on storage.objects;
create policy avatares_borrar on storage.objects for delete to authenticated
	using (bucket_id = 'avatares' and name = auth.uid()::text || '.png');

-- Nombre y foto públicos de cualquier jugador (para mostrar al rival aunque se
-- haya desconectado del lobby). Solo datos públicos: nada de Discord ni correo.
create or replace function public.perfil_publico(p_usuario uuid) returns jsonb
language sql stable security definer set search_path = public as $$
	select case when auth.uid() is null then null else
		jsonb_build_object('nombre', public.mp_nombre(p_usuario), 'avatar', public.mp_avatar(p_usuario)) end
$$;
revoke execute on function public.perfil_publico(uuid) from public, anon;
grant execute on function public.perfil_publico(uuid) to authenticated;
