-- =============================================================================
-- 037 · Pase VIP por temporada + "Alimentar Servidor" (donaciones) (13/12/2026)
--
-- 1) Pase de Batalla Premium: el Premium ya se guarda por (temporada, usuario),
--    así que cada temporada nueva arranca sin Premium y hay que volver a comprarlo.
--    Se agregan dos protecciones: no se puede comprar el Premium de una temporada
--    que no está activa (terminó o no empezó) y el paquete de una temporada vencida
--    se desactiva solo (pg_cron, cada hora).
-- 2) Donaciones con PayPal: misma tubería que las Lunas (la orden se crea en el
--    servidor y se acredita SOLO cuando PayPal confirma la captura y el monto
--    coincide). No dan Lunas ni ventajas en el juego.
-- 3) Ranking público de donantes SIN montos (solo nombre, puesto y agradecimiento).
-- 4) Herramientas de rol para donantes, validadas en el servidor.
-- =============================================================================

-- ---------------------------------------------------------------- 1) Pase Premium
create or replace function public.ordenes_copiar_producto()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
	select producto into new.producto from public.paquetes_luna where id = new.paquete;
	if new.producto like 'pase_premium:%' then
		-- Solo se vende el Premium de la temporada que está en curso.
		if substring(new.producto from 14) is distinct from public.pase_temporada_activa() then
			raise exception 'Esa temporada del Pase de Batalla ya terminó: el Premium se compra de nuevo en cada temporada.';
		end if;
		-- Un jugador no puede comprar dos veces el Premium de la misma temporada.
		if exists (select 1 from public.pase_progreso
				where usuario = new.usuario and temporada = substring(new.producto from 14) and premium) then
			raise exception 'Ya tenés el Pase Premium de esta temporada.';
		end if;
	end if;
	return new;
end $$;

create or replace function public.pase_cerrar_paquetes_vencidos()
returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
	update public.paquetes_luna p set activo = false
		from public.pase_temporadas t
		where p.producto = 'pase_premium:' || t.id and p.activo and now() >= t.fin;
	get diagnostics n = row_count;
	if n > 0 then perform public.mp_auditar('pase_paquete_cerrado', null, null, jsonb_build_object('paquetes', n)); end if;
	return n;
end $$;
revoke all on function public.pase_cerrar_paquetes_vencidos() from public, anon, authenticated;

do $$ begin
	perform cron.unschedule('pase_cerrar_paquetes') where exists (select 1 from cron.job where jobname = 'pase_cerrar_paquetes');
	perform cron.schedule('pase_cerrar_paquetes', '7 * * * *', 'select public.pase_cerrar_paquetes_vencidos()');
end $$;

-- ---------------------------------------------------------------- 2) Donaciones
insert into public.paquetes_luna (id, lunas, precio, moneda, activo, orden, nombre, regalo, producto)
values ('donacion', 0, null, 'USD', false, 999, 'Donación al servidor', 0, 'donacion')
on conflict (id) do update set producto = 'donacion', activo = false, lunas = 0;

create table if not exists public.donaciones (
	id bigserial primary key,
	usuario uuid not null references public.perfiles (id) on delete cascade,
	orden uuid not null unique references public.ordenes_paypal (id),
	monto numeric(10, 2) not null check (monto > 0),
	moneda text not null default 'USD',
	reembolsado numeric(10, 2) not null default 0,
	creada timestamptz not null default now()
);
alter table public.donaciones enable row level security;   -- sin políticas: nadie lee montos desde el cliente
revoke all on public.donaciones from anon, authenticated;
create index if not exists donaciones_usuario_idx on public.donaciones (usuario);

create table if not exists public.donantes_pref (
	usuario uuid primary key references public.perfiles (id) on delete cascade,
	visible boolean not null default true,
	actualizado timestamptz not null default now()
);
alter table public.donantes_pref enable row level security;
revoke all on public.donantes_pref from anon, authenticated;

create or replace function public.acreditar_orden_paypal(p_paypal_order_id text, p_capture_id text, p_monto numeric, p_moneda text)
returns text
language plpgsql security definer set search_path = public as $$
declare
	v_orden public.ordenes_paypal%rowtype;
	v_regalo integer;
	v_detalle text;
begin
	select * into v_orden
	from public.ordenes_paypal
	where paypal_order_id = p_paypal_order_id
	for update;

	if not found then
		return 'orden_desconocida';
	end if;
	if v_orden.estado <> 'creada' then
		return 'ya_acreditada';
	end if;
	if p_monto is distinct from v_orden.precio or upper(p_moneda) <> upper(v_orden.moneda) then
		update public.ordenes_paypal set estado = 'fallida' where id = v_orden.id;
		return 'monto_invalido';
	end if;

	update public.ordenes_paypal
	set estado = 'completada', paypal_capture_id = p_capture_id, completado = now()
	where id = v_orden.id;

	-- Donación al servidor: no da Lunas ni ventajas; queda registrada para el ranking.
	if v_orden.producto = 'donacion' then
		insert into public.donaciones (usuario, orden, monto, moneda) values (v_orden.usuario, v_orden.id, v_orden.precio, v_orden.moneda)
			on conflict (orden) do nothing;
		perform public.mp_auditar('donacion', v_orden.usuario, v_orden.id, jsonb_build_object('moneda', v_orden.moneda));
		return 'acreditada';
	end if;

	-- Productos (Pase de Batalla Premium): no dan Lunas.
	if v_orden.producto like 'pase_premium:%' then
		perform public.pase_activar_premium(v_orden.usuario, substring(v_orden.producto from 14), v_orden.id);
		return 'acreditada';
	end if;

	select regalo into v_regalo from public.paquetes_luna where id = v_orden.paquete;
	if coalesce(v_regalo, 0) > 0 and v_regalo < v_orden.lunas then
		v_detalle := format('Compra de %s Lunas (%s + %s de regalo) · %s %s',
			v_orden.lunas, v_orden.lunas - v_regalo, v_regalo, v_orden.precio, v_orden.moneda);
	else
		v_detalle := format('Compra de %s Lunas (%s %s)', v_orden.lunas, v_orden.precio, v_orden.moneda);
	end if;

	perform public.aplicar_movimiento(
		v_orden.usuario, v_orden.lunas, 'compra_paypal', p_capture_id, v_detalle);

	return 'acreditada';
end;
$$;

create or replace function public.reembolsar_captura_paypal(p_capture_id text, p_reembolso_id text, p_monto numeric)
returns text
language plpgsql security definer set search_path = public as $$
declare
	v_orden public.ordenes_paypal%rowtype;
	v_lunas bigint;
	v_total numeric;
begin
	select * into v_orden
	from public.ordenes_paypal
	where paypal_capture_id = p_capture_id
	for update;

	if not found then
		return 'captura_desconocida';
	end if;
	if exists (select 1 from public.movimientos_luna
	           where tipo = 'reembolso_paypal' and referencia = p_reembolso_id) then
		return 'ya_procesado';
	end if;

	v_total := least(v_orden.precio, v_orden.monto_reembolsado + p_monto);
	v_lunas := ceil(v_orden.lunas * v_total / v_orden.precio)
	         - ceil(v_orden.lunas * v_orden.monto_reembolsado / v_orden.precio);

	update public.ordenes_paypal
	set monto_reembolsado = v_total,
	    estado = case when v_total >= precio then 'reembolsada' else 'reembolso_parcial' end
	where id = v_orden.id;

	-- Donación devuelta: deja de contar para el ranking y las herramientas.
	if v_orden.producto = 'donacion' then
		update public.donaciones set reembolsado = v_total where orden = v_orden.id;
		perform public.mp_auditar('donacion_reembolsada', v_orden.usuario, v_orden.id, jsonb_build_object('monto', p_monto));
		return 'reembolsado';
	end if;
	-- Reembolso del Pase Premium: se desactiva el Premium (los premios ya reclamados quedan registrados).
	if v_orden.producto like 'pase_premium:%' then
		update public.pase_progreso set premium = false, actualizado = now()
			where usuario = v_orden.usuario and temporada = substring(v_orden.producto from 14);
		perform public.mp_auditar('pase_premium_revocado', v_orden.usuario, v_orden.id, jsonb_build_object('monto', p_monto));
	end if;
	if v_lunas > 0 then
		perform public.aplicar_movimiento(
			v_orden.usuario, -v_lunas, 'reembolso_paypal', p_reembolso_id,
			format('Reembolso de PayPal (%s %s)', p_monto, v_orden.moneda),
			null, true);
	end if;

	return 'reembolsado';
end;
$$;

create or replace function public.es_donante(p_usuario uuid)
returns boolean
language sql stable security definer set search_path = public as $$
	select exists (select 1 from public.donaciones where usuario = p_usuario and monto > reembolsado)
$$;

-- ---------------------------------------------------------------- 3) Ranking sin montos
create or replace function public.donante_agradecimiento(p_usuario uuid, p_nombre text)
returns text
language sql immutable as $$
	select format((array[
		'%s mantiene encendida la hoguera de Maledicta. ¡Gracias por alimentar al servidor!',
		'Las crónicas recordarán a %s: gracias por sostener nuestras tierras.',
		'%s forjó un eslabón más en la cadena del Pacto. ¡Gracias de corazón!',
		'Gracias, %s: cada noche que el servidor sigue en pie también es tuya.',
		'%s alimentó el fuego del campamento. Que los dados te sean favorables.',
		'Los bardos cantan el nombre de %s junto al fuego. ¡Gracias por tu apoyo!',
		'%s ayudó a que el mundo siga girando. Maledicta te lo agradece.',
		'Gracias, %s: tu aporte mantiene vivas nuestras historias.',
		'%s dejó su ofrenda en el altar del servidor. ¡Que la fortuna te acompañe!',
		'Con mecenas como %s, Maledicta no se apaga. ¡Gracias!'
	])[1 + (abs(hashtext(p_usuario::text)) % 10)], p_nombre)
$$;

create or replace function public.donantes_ranking()
returns jsonb
language sql stable security definer set search_path = public as $$
	with t as (
		select d.usuario, sum(d.monto - d.reembolsado) total, min(d.creada) desde
		from public.donaciones d group by d.usuario having sum(d.monto - d.reembolsado) > 0),
	v as (
		select t.*, coalesce(nullif(pf.nombre_perfil, ''), nullif(pf.nombre, ''), 'Aventurero') nombre,
			coalesce(nullif(pf.avatar_perfil, ''), pf.avatar_url) avatar
		from t left join public.perfiles pf on pf.id = t.usuario
		left join public.donantes_pref p on p.usuario = t.usuario
		where coalesce(p.visible, true)),
	o as (select v.*, row_number() over (order by total desc, desde asc) pos from v)
	select coalesce(jsonb_agg(jsonb_build_object(
		'pos', pos, 'id', md5('donante:' || usuario::text), 'nombre', nombre, 'avatar', avatar,
		'desde', to_char(desde, 'MM/YYYY'), 'mecenas', pos <= 3,
		'gracias', public.donante_agradecimiento(usuario, nombre)) order by pos), '[]'::jsonb)
	from o where pos <= 50
$$;
grant execute on function public.donantes_ranking() to anon, authenticated;

create or replace function public.donante_estado()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_visible boolean; v_pos int;
begin
	if v_uid is null then return jsonb_build_object('sesion', false); end if;
	select coalesce((select visible from public.donantes_pref where usuario = v_uid), true) into v_visible;
	select (e ->> 'pos')::int into v_pos from jsonb_array_elements(public.donantes_ranking()) e
		where e ->> 'id' = md5('donante:' || v_uid::text);
	return jsonb_build_object('sesion', true, 'donante', public.es_donante(v_uid), 'visible', v_visible, 'posicion', v_pos,
		'donaciones', (select count(*) from public.donaciones where usuario = v_uid and monto > reembolsado));
end $$;
grant execute on function public.donante_estado() to authenticated;

create or replace function public.donante_visible(p_visible boolean)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	insert into public.donantes_pref (usuario, visible) values (v_uid, coalesce(p_visible, true))
		on conflict (usuario) do update set visible = excluded.visible, actualizado = now();
	return public.donante_estado();
end $$;
grant execute on function public.donante_visible(boolean) to authenticated;

-- ---------------------------------------------------------------- 4) Herramientas de rol
create table if not exists public.dados_tiradas (
	codigo text primary key,
	usuario uuid not null references public.perfiles (id) on delete cascade,
	nombre text not null,
	detalle jsonb not null,
	creada timestamptz not null default now()
);
alter table public.dados_tiradas enable row level security;
revoke all on public.dados_tiradas from anon, authenticated;
create index if not exists dados_tiradas_usuario_idx on public.dados_tiradas (usuario, creada desc);

create or replace function public.herramienta_exigir()
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
	if v_uid is null then raise exception 'Iniciá sesión con Discord para usar las herramientas.'; end if;
	if not public.es_donante(v_uid) then
		raise exception 'Estas herramientas se desbloquean al alimentar el servidor con una donación.';
	end if;
	return v_uid;
end $$;
revoke all on function public.herramienta_exigir() from public, anon, authenticated;

create or replace function public.al_azar(p text[]) returns text
language sql volatile as $$ select p[1 + floor(random() * array_length(p, 1))::int] $$;

-- Oráculo de dados (sistema de dados de Redux): d20 + modificador, ventaja/desventaja,
-- 20 natural = crítico, 1 natural = pifia. Cada tirada queda con un código verificable.
create or replace function public.herramienta_dados(p_tipo text, p_caracteristica text, p_mod int, p_modo text, p_cd int default null, p_nota text default '')
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.herramienta_exigir(); d1 int; d2 int; v_dado int; v_total int; v_codigo text;
	v_nombre text; v_res text; det jsonb;
begin
	if (select count(*) from public.dados_tiradas where usuario = v_uid and creada > now() - interval '1 minute') >= 20 then
		raise exception 'Muchas tiradas seguidas: esperá un momento.';
	end if;
	if p_tipo not in ('habilidad', 'ataque', 'salvacion') then raise exception 'Tipo de tirada inválido.'; end if;
	if p_caracteristica not in ('Fuerza', 'Destreza', 'Constitución', 'Inteligencia', 'Sabiduría', 'Carisma') then
		raise exception 'Característica inválida.';
	end if;
	if p_mod is null or p_mod < -10 or p_mod > 20 then raise exception 'El modificador va de −10 a +20.'; end if;
	if coalesce(p_modo, 'normal') not in ('normal', 'ventaja', 'desventaja') then raise exception 'Modo inválido.'; end if;
	if p_cd is not null and (p_cd < 1 or p_cd > 40) then raise exception 'La CD va de 1 a 40.'; end if;
	d1 := 1 + floor(random() * 20)::int;
	d2 := 1 + floor(random() * 20)::int;
	v_dado := case coalesce(p_modo, 'normal') when 'ventaja' then greatest(d1, d2) when 'desventaja' then least(d1, d2) else d1 end;
	v_total := v_dado + p_mod;
	v_res := case when v_dado = 20 then 'critico' when v_dado = 1 then 'pifia'
		when p_cd is null then 'sin_cd' when v_total >= p_cd then 'exito' else 'fallo' end;
	select coalesce(nullif(nombre_perfil, ''), nullif(nombre, ''), 'Aventurero') into v_nombre from public.perfiles where id = v_uid;
	loop
		v_codigo := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
		exit when not exists (select 1 from public.dados_tiradas where codigo = v_codigo);
	end loop;
	det := jsonb_build_object('tipo', p_tipo, 'caracteristica', p_caracteristica, 'mod', p_mod, 'modo', coalesce(p_modo, 'normal'),
		'dados', case when coalesce(p_modo, 'normal') = 'normal' then jsonb_build_array(d1) else jsonb_build_array(d1, d2) end,
		'dado', v_dado, 'total', v_total, 'cd', p_cd, 'resultado', v_res, 'nota', left(coalesce(p_nota, ''), 80));
	insert into public.dados_tiradas (codigo, usuario, nombre, detalle) values (v_codigo, v_uid, v_nombre, det);
	return det || jsonb_build_object('codigo', v_codigo, 'nombre', v_nombre, 'fecha', now());
end $$;
grant execute on function public.herramienta_dados(text, text, int, text, int, text) to authenticated;

-- Cualquiera puede comprobar una tirada con su código (no hace falta ser donante).
create or replace function public.dados_verificar(p_codigo text)
returns jsonb
language sql stable security definer set search_path = public as $$
	select coalesce((select detalle || jsonb_build_object('codigo', codigo, 'nombre', nombre, 'fecha', creada)
		from public.dados_tiradas where codigo = upper(trim(p_codigo))), jsonb_build_object('error', 'No existe una tirada con ese código.'))
$$;
grant execute on function public.dados_verificar(text) to anon, authenticated;

-- Forja de nombres por raza (las razas del servidor).
create or replace function public.herramienta_nombres(p_raza text, p_sexo text default 'cualquiera')
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.herramienta_exigir(); a text[]; b text[]; f text[]; m text[]; out jsonb := '[]'::jsonb; i int; n text;
begin
	case p_raza
		when 'Humanos' then a := array['Al','Bre','Cor','Dar','El','Gar','Hel','Ian','Lor','Mar','Ner','Os','Ra','Ser','Tor','Vel'];
			b := array['ric','dan','wen','ias','mund','vin','thar','ela','ion','ena','ard','ita'];
		when 'Enanos' then a := array['Bal','Dur','Grim','Thor','Kaz','Bru','Dol','Har','Mor','Rur','Gund','Brok'];
			b := array['in','grim','dak','rik','dun','mar','bek','gar','li','dra','hild','na'];
		when 'Elfos' then a := array['Ae','Ela','Lir','Syl','Tha','Fae','Ilu','Nae','Cae','Eri','Ara','Vae'];
			b := array['lith','wyn','driel','thas','riel','lian','nor','sael','vanya','dhel','rion','ith'];
		when 'Dracónidos' then a := array['Vyr','Kra','Thaz','Rhog','Sar','Zor','Drak','Ixa','Ghor','Valk','Mor','Tyr'];
			b := array['rax','thar','gon','zash','vek','dros','kesh','uun','rith','mag','zar','yx'];
		when 'Cambiapieles / Yokai' then a := array['Ka','Shi','Ri','Ten','Yu','Ko','Mi','Ha','Ken','Tsu','Ai','Ren'];
			b := array['ko','maru','ra','gen','zuki','hime','ne','tora','kami','yo','mi','to'];
		when 'Celestiales' then a := array['Ser','Ura','Cel','Ari','Lum','Sol','Ama','Eli','Ori','Zeph','Ana','Bel'];
			b := array['aphiel','iel','estia','ion','ara','enne','uel','ithra','ael','ora','ius','ine'];
		when 'Elementales' then a := array['Py','Aqu','Ter','Ven','Ign','Ner','Bor','Cal','Ash','Zep','Mag','Sel'];
			b := array['ros','ara','rak','tus','is','eia','das','yra','ven','ith','ma','on'];
		when 'Semi-Gigantes' then a := array['Gor','Thrum','Bor','Ulf','Hrod','Mag','Skar','Tor','Brann','Grum','Hal','Ruk'];
			b := array['dahl','mund','gar','rok','stan','hild','ulf','dra','beorn','ra','vik','tha'];
		when 'Serpentinos' then a := array['Ssa','Zhi','Ses','Ish','Vas','Nas','Sik','Oss','Xhe','Saa','Ith','Zas'];
			b := array['ssith','rah','ssa','thiss','sha','zir','sel','ssar','lis','sk','iss','ra'];
		when 'Cirrus' then a := array['Aer','Nim','Cir','Zef','Bri','Lio','Sky','Vae','Tem','Ola','Eo','Hal'];
			b := array['ra','bus','is','yr','ée','lan','ven','ira','us','wyn','an','ell'];
		when 'Vampiros' then a := array['Vlad','Sev','Mor','Lucr','Cas','Drav','Ves','Ise','Bat','Cor','Ana','Mal'];
			b := array['imir','erine','gana','ecia','imir','en','peria','ult','hory','vin','stasia','ach'];
		when 'Licántropos' then a := array['Fen','Lyk','Ulv','Var','Grey','Rag','Ska','Wol','Hro','Ase','Bjo','Kael'];
			b := array['rir','an','ric','ga','mane','nar','ld','fang','lf','dis','rn','ow'];
		else raise exception 'Elegí una raza del servidor.';
	end case;
	f := array['a','ia','ena','ira','eth','ya','is','wen'];
	m := array['','or','an','us','ek','im','ar','orn'];
	for i in 1..8 loop
		n := public.al_azar(a) || public.al_azar(b);
		if p_sexo = 'femenino' then n := n || public.al_azar(f);
		elsif p_sexo = 'masculino' then n := n || public.al_azar(m);
		end if;
		out := out || to_jsonb(initcap(n));
	end loop;
	return jsonb_build_object('raza', p_raza, 'nombres', out);
end $$;
grant execute on function public.herramienta_nombres(text, text) to authenticated;

-- Semilla de historia: ganchos para la biografía de un personaje, con el lore del servidor.
create or replace function public.herramienta_historia(p_raza text default '')
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.herramienta_exigir();
begin
	return jsonb_build_object(
		'origen', public.al_azar(array[
			'Sobreviviste al Cataclismo escondido en las ruinas de una ciudad que ya nadie nombra.',
			'Naciste en una caravana de comerciantes que cruzaba las tierras malditas.',
			'Te criaron en la Casa de la Forja, entre yunques y cantos de piedra.',
			'Despertaste sin memoria a orillas de un río, con una marca que no sabés leer.',
			'Fuiste aprendiz de un escriba que guardaba los registros del Pacto de las Seis Esencias.',
			'Tu familia sirvió como guardia de una casa noble que cayó en desgracia.',
			'Creciste en un poblado fronterizo que vivía con miedo a las noches de luna llena.',
			'Fuiste vendido como esclavo y escapaste durante una tormenta de arena.']),
		'motivacion', public.al_azar(array[
			'Querés encontrar al responsable de la caída de tu hogar.',
			'Buscás un pacto que te dé el poder de proteger a los tuyos.',
			'Necesitás pagar una deuda de sangre antes de que se cobre sola.',
			'Perseguís un rumor sobre una reliquia anterior al Cataclismo.',
			'Juraste llevar un mensaje que todavía no te animás a entregar.',
			'Querés que tu nombre quede escrito en las crónicas de Maledicta.',
			'Buscás una cura para una maldición que avanza en tu sangre.',
			'Huís de un pasado que te sigue más rápido de lo que caminás.']),
		'secreto', public.al_azar(array[
			'Firmaste un pacto que nadie conoce, y el precio todavía no se cobró.',
			'Llevás en tu equipaje algo que robaste a alguien muy poderoso.',
			'Una parte de vos recuerda una vida que no es la tuya.',
			'Sabés dónde está enterrado alguien que todos creen vivo.',
			'Tu verdadero nombre está en una lista de buscados.',
			'Escuchás una voz en sueños que conoce tu futuro.',
			'Fuiste vos quien abrió la puerta la noche del ataque.',
			'Tenés sangre de un linaje maldito y lo ocultás.']),
		'vinculo', public.al_azar(array[
			'Un viejo mentor que te salvó la vida y desapareció sin explicación.',
			'Un hermano o hermana que eligió el bando contrario.',
			'Una deuda con un mercader que siempre sabe dónde encontrarte.',
			'Un amor perdido en las tierras del norte.',
			'Un rival que te venció una vez y no lo olvidás.',
			'Una criatura que te sigue de lejos y nunca ataca.',
			'Una orden que te expulsó y todavía te vigila.',
			'Un niño que juraste proteger.']),
		'presagio', public.al_azar(array[
			'Los cuervos se callan cuando pasás.',
			'Tus heridas cicatrizan con forma de runas.',
			'Las velas se apagan cuando mentís.',
			'Soñás con un faro que se enciende en medio del desierto.',
			'Los perros te siguen como si fueras su amo.',
			'El agua refleja una figura que no sos vos.',
			'Cada luna nueva escuchás tu nombre en el viento.',
			'Una estrella fugaz cruza el cielo cada vez que sobrevivís a la muerte.']),
		'raza', p_raza);
end $$;
grant execute on function public.herramienta_historia(text) to authenticated;

-- Encuentro del Narrador: lugar + suceso + complicación para armar una escena de rol.
create or replace function public.herramienta_encuentro()
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.herramienta_exigir();
begin
	return jsonb_build_object(
		'lugar', public.al_azar(array[
			'Un puesto de comercio en ruinas al borde del río', 'Un templo hundido en la arena', 'Una taberna llena de forasteros',
			'Un paso de montaña cubierto de niebla', 'Un campamento abandonado con el fuego todavía tibio',
			'Las afueras de una aldea en plena cosecha', 'Una cueva con inscripciones del Pacto', 'Un puente colgante sobre un abismo']),
		'suceso', public.al_azar(array[
			'Un mensajero herido llega pidiendo ayuda.', 'Alguien acusa a uno de los presentes de robo.',
			'Una tormenta obliga a todos a refugiarse juntos.', 'Aparece un mapa con el sello de una casa caída.',
			'Un grupo de exiliados ofrece un trato demasiado bueno.', 'Se escuchan tambores de guerra a lo lejos.',
			'Un animal sagrado se detiene frente a uno de los personajes.', 'Un juglar canta una canción sobre uno de ustedes.']),
		'complicacion', public.al_azar(array[
			'Nadie es quien dice ser.', 'El tiempo se acaba antes del anochecer.', 'Un aliado tiene motivos ocultos.',
			'La recompensa está maldita.', 'Hay un testigo que no debería estar ahí.', 'El camino de vuelta quedó bloqueado.',
			'Alguien del grupo es reconocido por un enemigo.', 'La luna llena despierta algo en la zona.']),
		'cd_sugerida', (array[10, 12, 13, 15, 15, 17, 18, 20])[1 + floor(random() * 8)::int]);
end $$;
grant execute on function public.herramienta_encuentro() to authenticated;

revoke execute on function public.herramienta_dados(text, text, int, text, int, text) from anon;
revoke execute on function public.herramienta_nombres(text, text) from anon;
revoke execute on function public.herramienta_historia(text) from anon;
revoke execute on function public.herramienta_encuentro() from anon;
