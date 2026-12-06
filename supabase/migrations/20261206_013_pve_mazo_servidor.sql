-- Combate contra bots: la lista de cartas que conoce el motor de combate vive en
-- la base (no la manda el juego), así nadie puede elegir con qué cartas arma el
-- mazo el bot. Actualizarla si se agregan cartas al motor (datos.ts).
create table if not exists public.pve_cartas_motor (id text primary key);
alter table public.pve_cartas_motor enable row level security;
revoke all on public.pve_cartas_motor from anon, authenticated;
insert into public.pve_cartas_motor (id) select unnest(string_to_array('arco_curvo,arenas_devoradoras,avalancha_del_norte,boveda_de_granito,caden,cadenas_subterraneas,cenizas_del_cataclismo,cristales_explosivos,cristalizacion_terrenal,daga_de_guerra,descomposicion_del_suelo,deshielo_primordial,dominio_de_las_dunas,dominio_elemental,el_samurai_viajero,emboscada_del_norte,erupcion_del_abismo,espada_dentada,espada_serrada,espejo_de_escarcha,espinas_del_exilio,espinas_del_pantano,fango_corrosivo,fosa_pantanosa,fragmentos_de_hielo,furia_de_las_profundidades,garrote_con_clavos,grieta_ardiente,hacha_de_doble_filo,hermana_sofia,hielo_quebradizo,hoz_de_guerra,hua,idril,inubriel,kara_vorn,la_boca_de_la_tierra,ladera_traicionera,lago_le_garde,lanza_de_guerra,laurel,llama_subterranea,llamado_del_geiser,lluvia_torrencial,losa_desprendida,lucce,lucce_prime,lucien_valtor,maldicion_del_permafrost,mandibulas_del_cazador,mangual,manto_de_nieve,marea_congelante,martillo_de_guerra,mayne_asceor,maza_de_puas,morgana_lacroix,niebla_venenosa,nina,pantano_de_los_condenados,placa_de_congelacion,pozo_de_estacas,prision_de_escarcha,querubin,raices_del_viejo_mundo,raices_traicioneras,roca_pendular,runa_de_combustion,sello_del_destierro,sepulcro_de_hielo,sepultura_de_arena,tefi,terremoto_colosal,tierra_maldita,tormenta_de_arena,tridente,velo_de_escarcha,vespera_noctis,veyra_voss,vidar,vidar_lycan,vientos_del_desierto,vortice_de_arena,vyke,yukiro,zhaerys', ',')) on conflict do nothing;

drop function if exists public.pve_crear(int, int, text[]);
create or replace function public.pve_crear(p_mazo int, p_dificultad int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_prueba boolean := not public.pve_es_publico(); b public.pve_bots; v_mazo jsonb;
	v_cant int; v_id uuid; v_nombre text; v_validas text[];
begin
	if v_uid is null then raise exception 'Tenés que iniciar sesión.'; end if;
	if not public.pve_puede(v_uid) then raise exception 'El combate contra bots todavía no está disponible.'; end if;
	perform public.pve_cerrar_vencidas(v_uid);
	if exists (select 1 from public.pve_partidas where usuario = v_uid and estado in ('creada', 'iniciada')) then
		raise exception 'Ya tenés una partida contra un bot en curso: continuala o rendite.';
	end if;
	select jsonb_agg(carta_id order by obtenida, id), count(*) into v_mazo, v_cant
		from public.cartas_online where dueno = v_uid and mazo = p_mazo;
	if coalesce(v_cant, 0) = 0 then raise exception 'Ese mazo está vacío.'; end if;
	if v_cant > 80 then raise exception 'Ese mazo tiene más de 80 cartas.'; end if;
	select * into b from public.pve_bots where activo
		and (p_dificultad is null or p_dificultad = 0 or dificultad = p_dificultad) order by random() limit 1;
	if not found then raise exception 'No hay bots de esa dificultad.'; end if;
	select array_agg(id) into v_validas from public.pve_cartas_motor;
	select coalesce(nullif(nombre, ''), 'Jugador') into v_nombre from public.perfiles where id = v_uid;
	insert into public.pve_partidas (usuario, bot, nombre_bot, dificultad, estilo, prueba, nombre_jugador,
			mazo_jugador, mazo_bot, semilla)
		values (v_uid, b.id, b.nombre, b.dificultad, b.estilo, v_prueba, coalesce(v_nombre, 'Jugador'),
			v_mazo, public.pve_generar_mazo(v_validas), (floor(random() * 2147483646) + 1)::int)
		returning id into v_id;
	perform public.mp_auditar('pve_crear', v_uid, v_id, jsonb_build_object('bot', b.id, 'prueba', v_prueba));
	return jsonb_build_object('partida', v_id, 'nombre_bot', b.nombre, 'dificultad', b.dificultad, 'prueba', v_prueba);
end $$;
revoke all on function public.pve_crear(int, int) from public, anon;
grant execute on function public.pve_crear(int, int) to authenticated;
