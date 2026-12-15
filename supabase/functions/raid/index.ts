// Maledicta TCG · Edge Function "raid" — Kaiser el Liche (archivo único generado: datos + motor 7×7 + incursión + servidor).
// Generado por raid/build_raid.py: no editar a mano.
import { createClient } from "npm:@supabase/supabase-js@2";
// Generado desde el proyecto de Godot (resources/cards, data/keywords, data/grimorio, data/configuration).
// No editar a mano: regenerar con tools/generar_datos_servidor.py
export const DATOS = {"cartas":{"aethelon":{"n":"Aethelon","t":0,"r":0,"c":2,"a":190,"h":470,"d":35,"k":["represalia"],"v":0,"tt":1},"dalia_drake":{"n":"Dalia Drake","t":0,"r":1,"c":3,"a":260,"h":550,"d":55,"k":["drenaje"],"v":0,"tt":1},"hoar":{"n":"Hoar","t":0,"r":2,"c":4,"a":315,"h":680,"d":75,"k":["sangrado","guardia_real"],"v":0,"tt":1},"khazareth":{"n":"Khazareth","t":0,"r":0,"c":1,"a":135,"h":350,"d":30,"k":["represalia"],"v":0,"tt":1},"lyra_de_aelthiriel":{"n":"Lyra de Aelthiriel","t":0,"r":3,"c":5,"a":405,"h":840,"d":85,"k":["drenaje","aturdimiento","proteccion"],"v":0,"tt":1},"noire":{"n":"Noire","t":0,"r":3,"c":4,"a":340,"h":740,"d":80,"k":["furia","absorcion","perdida_de_mana"],"v":0,"tt":1},"obita_malverna_grimmbook":{"n":"Óbita Malverna Grimmbook","t":0,"r":0,"c":1,"a":130,"h":330,"d":25,"k":["bloqueo"],"v":0,"tt":1},"seth_darkheart":{"n":"Seth Darkheart","t":0,"r":3,"c":5,"a":380,"h":840,"d":95,"k":["drenaje","sangrado","generacion_de_mana"],"v":0,"tt":1},"yukki":{"n":"Yukki","t":0,"r":0,"c":1,"a":150,"h":370,"d":35,"k":["ejecucion"],"v":0,"tt":1},"arco_curvo":{"n":"Arco Curvo","t":3,"r":1,"c":1,"a":80,"h":30,"d":5,"k":["absorcion"],"v":0,"tt":1},"arenas_devoradoras":{"n":"Arenas Devoradoras","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"avalancha_del_norte":{"n":"Avalancha del Norte","t":4,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"boveda_de_granito":{"n":"Bóveda de Granito","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"caden":{"n":"Caden","t":0,"r":0,"c":2,"a":180,"h":460,"d":40,"k":["proteccion"],"v":0,"tt":1},"cadenas_subterraneas":{"n":"Cadenas Subterráneas","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"cenizas_del_cataclismo":{"n":"Cenizas del Cataclismo","t":4,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"cristales_explosivos":{"n":"Cristales Explosivos","t":5,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"cristalizacion_terrenal":{"n":"Cristalización Terrenal","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"daga_de_guerra":{"n":"Daga de Guerra","t":3,"r":1,"c":1,"a":80,"h":0,"d":15,"k":["represalia"],"v":0,"tt":1},"descomposicion_del_suelo":{"n":"Descomposición del Suelo","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"deshielo_primordial":{"n":"Deshielo Primordial","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"dominio_de_las_dunas":{"n":"Dominio de las Dunas","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"dominio_elemental":{"n":"Dominio Elemental","t":4,"r":3,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"el_samurai_viajero":{"n":"El Samurai Viajero","t":0,"r":2,"c":4,"a":310,"h":670,"d":75,"k":["resistencia","bloqueo"],"v":0,"tt":1},"emboscada_del_norte":{"n":"Emboscada del Norte","t":5,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"erupcion_del_abismo":{"n":"Erupción del Abismo","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"espada_dentada":{"n":"Espada Dentada","t":3,"r":0,"c":1,"a":35,"h":10,"d":15,"k":["ejecucion"],"v":0,"tt":1},"espada_serrada":{"n":"Espada Serrada","t":3,"r":3,"c":1,"a":120,"h":120,"d":25,"k":["congelacion","escudo"],"v":0,"tt":1},"espejo_de_escarcha":{"n":"Espejo de Escarcha","t":5,"r":3,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"espinas_del_exilio":{"n":"Espinas del Exilio","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"espinas_del_pantano":{"n":"Espinas del Pantano","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"fango_corrosivo":{"n":"Fango Corrosivo","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"fosa_pantanosa":{"n":"Fosa Pantanosa","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"fragmentos_de_hielo":{"n":"Fragmentos de Hielo","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"furia_de_las_profundidades":{"n":"Furia de las Profundidades","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"garrote_con_clavos":{"n":"Garrote con Clavos","t":3,"r":0,"c":1,"a":50,"h":10,"d":5,"k":["represalia"],"v":0,"tt":1},"grieta_ardiente":{"n":"Grieta Ardiente","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"hacha_de_doble_filo":{"n":"Hacha de Doble Filo","t":3,"r":2,"c":1,"a":100,"h":70,"d":10,"k":["congelacion"],"v":0,"tt":1},"hermana_sofia":{"n":"Hermana Sofía","t":0,"r":3,"c":4,"a":355,"h":810,"d":50,"k":["represalia","bloqueo","ejecucion"],"v":0,"tt":1},"hielo_quebradizo":{"n":"Hielo Quebradizo","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"hoz_de_guerra":{"n":"Hoz de Guerra","t":3,"r":0,"c":1,"a":40,"h":60,"d":0,"k":["quemadura"],"v":0,"tt":1},"hua":{"n":"Hua","t":0,"r":0,"c":2,"a":180,"h":420,"d":30,"k":["invulnerabilidad"],"v":0,"tt":1},"idril":{"n":"Idril","t":0,"r":0,"c":1,"a":135,"h":340,"d":20,"k":["drenaje_arcano"],"v":0,"tt":1},"inubriel":{"n":"Inubriel","t":0,"r":0,"c":1,"a":125,"h":310,"d":25,"k":["invulnerabilidad"],"v":0,"tt":1},"kara_vorn":{"n":"Kara Vorn","t":0,"r":1,"c":3,"a":260,"h":550,"d":60,"k":["perdida_de_mana"],"v":0,"tt":1},"la_boca_de_la_tierra":{"n":"La Boca de la Tierra","t":5,"r":3,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"ladera_traicionera":{"n":"Ladera Traicionera","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"lago_le_garde":{"n":"Lago Le'Garde","t":0,"r":0,"c":1,"a":150,"h":370,"d":25,"k":["venganza"],"v":0,"tt":1},"lanza_de_guerra":{"n":"Lanza de Guerra","t":3,"r":2,"c":1,"a":85,"h":0,"d":35,"k":["represalia"],"v":0,"tt":1},"laurel":{"n":"Laurel","t":0,"r":2,"c":3,"a":265,"h":570,"d":60,"k":["fanatismo","proteccion"],"v":0,"tt":1},"llama_subterranea":{"n":"Llama Subterránea","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"llamado_del_geiser":{"n":"Llamado del Géiser","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"lluvia_torrencial":{"n":"Lluvia Torrencial","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"losa_desprendida":{"n":"Losa Desprendida","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"lucce":{"n":"Lucce","t":0,"r":2,"c":3,"a":255,"h":580,"d":55,"k":["formacion","guardia_real"],"v":0,"tt":1},"lucce_prime":{"n":"Lucce Prime","t":0,"r":3,"c":4,"a":340,"h":710,"d":65,"k":["inmunidad","perdida_de_mana","formacion"],"v":0,"tt":1},"lucien_valtor":{"n":"Lucien Valtor","t":0,"r":3,"c":4,"a":335,"h":720,"d":75,"k":["interes","ultimo_aliento","formacion"],"v":0,"tt":1},"maldicion_del_permafrost":{"n":"Maldición del Permafrost","t":4,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"mandibulas_del_cazador":{"n":"Mandíbulas del Cazador","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"mangual":{"n":"Mangual","t":3,"r":0,"c":1,"a":30,"h":20,"d":15,"k":["quemadura"],"v":0,"tt":1},"manto_de_nieve":{"n":"Manto de Nieve","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"marea_congelante":{"n":"Marea Congelante","t":4,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"martillo_de_guerra":{"n":"Martillo de Guerra","t":3,"r":1,"c":1,"a":65,"h":50,"d":10,"k":["resistencia"],"v":0,"tt":1},"mayne_asceor":{"n":"Mayne Asceor","t":0,"r":0,"c":1,"a":145,"h":320,"d":30,"k":["inmunidad"],"v":0,"tt":1},"maza_de_puas":{"n":"Maza de Púas","t":3,"r":0,"c":1,"a":35,"h":0,"d":15,"k":["drenaje_arcano"],"v":0,"tt":1},"morgana_lacroix":{"n":"Morgana LaCroix","t":0,"r":1,"c":2,"a":210,"h":480,"d":40,"k":["ejecucion"],"v":0,"tt":1},"niebla_venenosa":{"n":"Niebla Venenosa","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"nina":{"n":"Nina","t":0,"r":0,"c":2,"a":185,"h":460,"d":30,"k":["furia"],"v":0,"tt":1},"pantano_de_los_condenados":{"n":"Pantano de los Condenados","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"placa_de_congelacion":{"n":"Placa de Congelación","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"pozo_de_estacas":{"n":"Pozo de Estacas","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"prision_de_escarcha":{"n":"Prisión de Escarcha","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"querubin":{"n":"Toby el Querubín","t":0,"r":0,"c":0,"a":100,"h":250,"d":50,"k":["bloqueo"],"v":0,"tt":1},"raices_del_viejo_mundo":{"n":"Raíces del Viejo Mundo","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"raices_traicioneras":{"n":"Raíces Traicioneras","t":5,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"roca_pendular":{"n":"Roca Pendular","t":5,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"runa_de_combustion":{"n":"Runa de Combustión","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"sello_del_destierro":{"n":"Sello del Destierro","t":5,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"sepulcro_de_hielo":{"n":"Sepulcro de Hielo","t":5,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"sepultura_de_arena":{"n":"Sepultura de Arena","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"tefi":{"n":"Tefi","t":0,"r":0,"c":2,"a":200,"h":470,"d":40,"k":["guardia_real"],"v":0,"tt":1},"terremoto_colosal":{"n":"Terremoto Colosal","t":4,"r":3,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"tierra_maldita":{"n":"Tierra Maldita","t":5,"r":2,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"tormenta_de_arena":{"n":"Tormenta de Arena","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"tridente":{"n":"Tridente","t":3,"r":1,"c":1,"a":75,"h":50,"d":5,"k":["quemadura"],"v":0,"tt":1},"velo_de_escarcha":{"n":"Velo de Escarcha","t":4,"r":0,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"vespera_noctis":{"n":"Vespera Noctis","t":0,"r":1,"c":2,"a":210,"h":470,"d":35,"k":["bloqueo"],"v":0,"tt":1},"veyra_voss":{"n":"Veyra Voss","t":0,"r":1,"c":2,"a":210,"h":440,"d":50,"k":["escudo"],"v":0,"tt":1},"vidar":{"n":"Vidar","t":0,"r":1,"c":2,"a":215,"h":470,"d":35,"k":["formacion"],"v":0,"tt":1},"vidar_lycan":{"n":"Vidar Lycan","t":0,"r":2,"c":4,"a":310,"h":670,"d":60,"k":["guardia_real","inmunidad"],"v":0,"tt":1,"ev":"vidar"},"vientos_del_desierto":{"n":"Vientos del Desierto","t":4,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"vortice_de_arena":{"n":"Vórtice de Arena","t":5,"r":1,"c":0,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1},"vyke":{"n":"Vyke","t":0,"r":0,"c":2,"a":190,"h":430,"d":40,"k":["veneno"],"v":0,"tt":1},"yukiro":{"n":"Yukiro","t":0,"r":1,"c":2,"a":215,"h":470,"d":35,"k":["ejecucion"],"v":0,"tt":1},"zhaerys":{"n":"Zhaerys","t":0,"r":1,"c":2,"a":200,"h":470,"d":40,"k":["saciedad"],"v":0,"tt":1},"artorias_di_caliban":{"n":"Artorias Di Caliban","t":0,"r":0,"c":2,"a":180,"h":440,"d":40,"k":["furia"],"v":0,"tt":1},"ashley_ravenfall":{"n":"Ashley Ravenfall","t":0,"r":0,"c":1,"a":120,"h":380,"d":25,"k":["drenaje_arcano"],"v":0,"tt":1},"credo_y_ossric":{"n":"Credo y Ossric","t":0,"r":1,"c":2,"a":185,"h":430,"d":35,"k":["veneno"],"v":0,"tt":1},"ermitano_erudicion_impermanente":{"n":"Ermitaño Erudición Impermanente","t":0,"r":0,"c":2,"a":205,"h":400,"d":45,"k":["inmunidad"],"v":0,"tt":1},"fang_incontrolable":{"n":"Fang Incontrolable","t":0,"r":3,"c":5,"a":375,"h":810,"d":80,"k":["perdida_de_mana","quemadura","embestida"],"v":0,"tt":1},"fang_modo_lycan":{"n":"Fang Modo Lycan","t":0,"r":3,"c":5,"a":435,"h":940,"d":95,"k":["perdida_de_mana","quemadura","embestida"],"v":0,"tt":1,"ev":"fang_incontrolable"},"isabela":{"n":"Isabela","t":0,"r":2,"c":3,"a":270,"h":610,"d":60,"k":["resistencia","formacion"],"v":0,"tt":1},"lago_prime":{"n":"Lago Prime","t":0,"r":3,"c":5,"a":405,"h":820,"d":90,"k":["generacion_de_mana","guardia_real","furia"],"v":0,"tt":1},"lobsel":{"n":"Lobsel","t":0,"r":2,"c":3,"a":285,"h":570,"d":50,"k":["embestida","regeneracion"],"v":0,"tt":1},"naomi_prime":{"n":"Naomi Prime","t":0,"r":3,"c":4,"a":340,"h":760,"d":75,"k":["absorcion_de_mana","bloqueo","resistencia"],"v":0,"tt":1},"noire_gata_yokai":{"n":"Noire Gata Yokai","t":0,"r":3,"c":4,"a":375,"h":820,"d":90,"k":["furia","absorcion","perdida_de_mana"],"v":0,"tt":1,"ev":"noire"},"penitente_de_la_culpa_roja":{"n":"Penitente de la Culpa Roja","t":0,"r":1,"c":3,"a":255,"h":580,"d":60,"k":["robo"],"v":0,"tt":1},"saryel":{"n":"Saryel","t":0,"r":0,"c":2,"a":200,"h":440,"d":40,"k":["congelacion"],"v":0,"tt":1},"vespera_noctis_yokai":{"n":"Vespera Noctis Yokai","t":0,"r":2,"c":4,"a":330,"h":690,"d":75,"k":["desgarramiento","perforacion"],"v":0,"tt":1},"zhaerys_con_diaval":{"n":"Zhaerys con Diaval","t":1,"r":1,"c":3,"a":0,"h":0,"d":0,"k":[],"v":0,"tt":1,"ef":"mirar3"},"jirazherys":{"n":"Jirazherys","t":0,"r":0,"c":0,"a":100,"h":180,"d":0,"k":["guardia_real","formacion"],"v":0,"tt":1,"tk":1,"req":"zhaerys","cx":2},"aethelon_el_grunon_navideno":{"n":"Aethelon el Gruñón Navideño","t":0,"r":2,"c":4,"a":330,"h":680,"d":75,"k":["guardia_real","absorcion_de_mana"],"v":0,"tt":1},"lyra_copos_de_nieve":{"n":"Lyra Copos de Nieve","t":0,"r":2,"c":3,"a":265,"h":620,"d":65,"k":["ejecucion","perforacion"],"v":0,"tt":1},"noire_noche_de_galletas_y_leche":{"n":"Noire Noche de Galletas y Leche","t":0,"r":2,"c":3,"a":260,"h":620,"d":55,"k":["congelacion","resistencia"],"v":0,"tt":1},"santa_vidar":{"n":"Santa Vidar","t":0,"r":2,"c":3,"a":275,"h":620,"d":55,"k":["resistencia","drenaje_arcano"],"v":0,"tt":1},"elunara":{"n":"Elunara","t":0,"r":0,"c":2,"a":185,"h":470,"d":35,"k":["absorcion_de_mana"],"v":0,"tt":1},"himawari":{"n":"Himawari","t":0,"r":0,"c":2,"a":205,"h":400,"d":40,"k":["absorcion_de_mana"],"v":0,"tt":1},"lucia_halvarsson":{"n":"Lucia Halvarsson","t":0,"r":0,"c":1,"a":145,"h":360,"d":30,"k":["veneno"],"v":0,"tt":1},"seguidora_victoria":{"n":"Seguidora Victoria","t":0,"r":0,"c":2,"a":175,"h":410,"d":30,"k":["absorcion"],"v":0,"tt":1},"tomoe":{"n":"Tomoe","t":0,"r":0,"c":1,"a":150,"h":380,"d":30,"k":["drenaje"],"v":0,"tt":1},"hinata":{"n":"Hinata","t":0,"r":1,"c":3,"a":255,"h":590,"d":60,"k":["veneno"],"v":0,"tt":1},"sayori":{"n":"Sayori","t":0,"r":1,"c":3,"a":235,"h":550,"d":60,"k":["proteccion"],"v":0,"tt":1},"luna_arco_largo":{"n":"Luna Arco Largo","t":0,"r":2,"c":3,"a":255,"h":620,"d":60,"k":["inmunidad","venganza"],"v":0,"tt":1},"vladimir":{"n":"Vladimir","t":0,"r":2,"c":3,"a":290,"h":590,"d":65,"k":["veneno","perforacion"],"v":0,"tt":1},"luna_grimorio_secreto":{"n":"Luna Grimorio Secreto","t":0,"r":3,"c":4,"a":335,"h":710,"d":65,"k":["generacion_de_mana","inmunidad","venganza"],"v":0,"tt":1},"ophelia":{"n":"Ophelia","t":0,"r":3,"c":5,"a":385,"h":820,"d":90,"k":["ultimo_aliento","desgarramiento","perforacion"],"v":0,"tt":1},"sol":{"n":"Sol","t":0,"r":3,"c":5,"a":380,"h":870,"d":85,"k":["congelacion","absorcion_de_mana","ejecucion"],"v":0,"tt":1},"vajra":{"n":"Vajra","t":0,"r":3,"c":4,"a":340,"h":720,"d":70,"k":["formacion","proteccion","interes"],"v":0,"tt":1},"tefi_yokai":{"n":"Tefi Yokai","t":0,"r":3,"c":4,"a":330,"h":740,"d":75,"k":["sigilo","invulnerabilidad","escudo"],"v":0,"tt":1},"delfi_hokku":{"n":"Delfi Hokku","t":0,"r":3,"c":5,"a":390,"h":850,"d":90,"k":["ejecucion","veneno","recompensa"],"v":0,"tt":1},"garra":{"n":"Garra","t":0,"r":3,"c":5,"a":375,"h":820,"d":80,"k":["quemadura","aturdimiento","perdida_de_mana"],"v":0,"tt":1},"seth_buenas_intenciones":{"n":"Seth Buenas Intenciones","t":0,"r":2,"c":4,"a":305,"h":660,"d":60,"k":["furia","recompensa"],"v":0,"tt":1}},"kw_valor":{"embestida":0,"vinculo":0,"regeneracion":50,"veneno":40,"sangrado":40,"maldicion":0,"proteccion":30,"escudo":100,"resistencia":0,"inmunidad":0,"aturdimiento":0,"congelacion":0,"quemadura":50,"sacrificio":0,"resurreccion":0,"invocacion":0,"destierro":0,"robo":1,"descarte":0,"exploracion":0,"perforacion":0,"drenaje":0,"represalia":50,"contraataque":0,"furia":80,"sigilo":0,"acecho":0,"dominacion":0,"transformacion":0,"evolucion":0,"absorcion":20,"eco":0,"replica":0,"division":0,"descomposicion":0,"purificacion":0,"corrupcion":0,"posesion":0,"saciedad":60,"invulnerabilidad":0,"despertar":0,"ultimo_aliento":80,"herencia":0,"venganza":40,"acumulacion":0,"canalizacion":0,"ritual":0,"desgarramiento":20,"anulacion":0,"apocalipsis":0,"absorcion_de_mana":1,"generacion_de_mana":1,"perdida_de_mana":1,"conversion":0,"sobrecarga":0,"ahorro":0,"tributo":0,"reserva_arcana":0,"drenaje_arcano":1,"interes":1,"despliegue_adyacente":0,"invocacion_celestial":0,"portal":0,"reubicacion":0,"intercambio":0,"atraccion":0,"repulsion":0,"teletransporte":0,"formacion":30,"flanqueo":0,"guardia_real":30,"intercepcion":0,"enlace_espacial":0,"territorio":0,"ocultamiento":0,"emboscada":0,"vigilancia":0,"preparacion":0,"aceleracion":0,"reaccion":0,"persistencia":0,"adaptacion":0,"replicacion":0,"resonancia":0,"afinidad":0,"devocion":0,"fanatismo":60,"profanacion":0,"bendicion":0,"revelacion":0,"premonicion":0,"presagio":0,"contagio":0,"desvio":0,"bloqueo":0,"desarme":0,"silenciamiento":0,"ejecucion":25,"recompensa":1,"ascension":0},"kw_nombre":{"embestida":"Embestida","vinculo":"Vínculo","regeneracion":"Regeneración","veneno":"Veneno","sangrado":"Sangrado","maldicion":"Maldición","proteccion":"Protección","escudo":"Escudo","resistencia":"Resistencia","inmunidad":"Inmunidad","aturdimiento":"Aturdimiento","congelacion":"Congelación","quemadura":"Quemadura","sacrificio":"Sacrificio","resurreccion":"Resurrección","invocacion":"Invocación","destierro":"Destierro","robo":"Robo","descarte":"Descarte","exploracion":"Exploración","perforacion":"Perforación","drenaje":"Drenaje","represalia":"Represalia","contraataque":"Contraataque","furia":"Furia","sigilo":"Sigilo","acecho":"Acecho","dominacion":"Dominación","transformacion":"Transformación","evolucion":"Evolución","absorcion":"Absorción","eco":"Eco","replica":"Réplica","division":"División","descomposicion":"Descomposición","purificacion":"Purificación","corrupcion":"Corrupción","posesion":"Posesión","saciedad":"Saciedad","invulnerabilidad":"Invulnerabilidad","despertar":"Despertar","ultimo_aliento":"Último Aliento","herencia":"Herencia","venganza":"Venganza","acumulacion":"Acumulación","canalizacion":"Canalización","ritual":"Ritual","desgarramiento":"Desgarramiento","anulacion":"Anulación","apocalipsis":"Apocalipsis","absorcion_de_mana":"Absorción de Maná","generacion_de_mana":"Generación de Maná","perdida_de_mana":"Pérdida de Maná","conversion":"Conversión","sobrecarga":"Sobrecarga","ahorro":"Ahorro","tributo":"Tributo","reserva_arcana":"Reserva Arcana","drenaje_arcano":"Drenaje Arcano","interes":"Interés","despliegue_adyacente":"Despliegue Adyacente","invocacion_celestial":"Invocación Celestial","portal":"Portal","reubicacion":"Reubicación","intercambio":"Intercambio","atraccion":"Atracción","repulsion":"Repulsión","teletransporte":"Teletransporte","formacion":"Formación","flanqueo":"Flanqueo","guardia_real":"Guardia Real","intercepcion":"Intercepción","enlace_espacial":"Enlace Espacial","territorio":"Territorio","ocultamiento":"Ocultamiento","emboscada":"Emboscada","vigilancia":"Vigilancia","preparacion":"Preparación","aceleracion":"Aceleración","reaccion":"Reacción","persistencia":"Persistencia","adaptacion":"Adaptación","replicacion":"Replicación","resonancia":"Resonancia","afinidad":"Afinidad","devocion":"Devoción","fanatismo":"Fanatismo","profanacion":"Profanación","bendicion":"Bendición","revelacion":"Revelación","premonicion":"Premonición","presagio":"Presagio","contagio":"Contagio","desvio":"Desvío","bloqueo":"Bloqueo","desarme":"Desarme","silenciamiento":"Silenciamiento","ejecucion":"Ejecución","recompensa":"Recompensa","ascension":"Ascensión"},"grimorio":{"erupcion_del_abismo":{"logica":"erupcion","terrenos":["tierra","arena","nieve"],"alcance":"casilla","duracion":0,"valores":{"dano":100,"escudo":120,"reflejo":40}},"prision_de_escarcha":{"logica":"prision_escarcha","terrenos":["tierra","fango","hielo"],"alcance":"casilla","duracion":0,"valores":{"turnos":1}},"pantano_de_los_condenados":{"logica":"pantano","terrenos":["tierra","fango"],"alcance":"casilla","duracion":0,"valores":{"porcentaje":25,"defensa":30}},"dominio_de_las_dunas":{"logica":"dunas","terrenos":["tierra","nieve","arena"],"alcance":"casilla","duracion":0,"valores":{}},"raices_del_viejo_mundo":{"logica":"raices","terrenos":["tierra"],"alcance":"casilla","duracion":2,"valores":{"defensa":40}},"deshielo_primordial":{"logica":"deshielo","terrenos":["tierra","fango","hielo","nieve","arena","volcanico"],"alcance":"casilla","duracion":0,"valores":{}},"terremoto_colosal":{"logica":"terremoto","terrenos":["tierra","arena","hielo"],"alcance":"cruz","duracion":0,"valores":{"dano":80,"turnos":1,"defensa":30}},"avalancha_del_norte":{"logica":"avalancha","terrenos":["nieve"],"alcance":"columna","duracion":0,"valores":{"dano":60,"dano_choque":40}},"tormenta_de_arena":{"logica":"tormenta","terrenos":["tierra","arena","nieve"],"alcance":"3x3","duracion":2,"valores":{"porcentaje":30}},"lluvia_torrencial":{"logica":"lluvia","terrenos":["tierra","arena"],"alcance":"cruz","duracion":0,"valores":{"defensa":20}},"maldicion_del_permafrost":{"logica":"permafrost","terrenos":["tierra","fango"],"alcance":"cruz","duracion":2,"valores":{"turnos":2}},"llamado_del_geiser":{"logica":"geiser","terrenos":["tierra","nieve"],"alcance":"casilla","duracion":0,"valores":{"dano":80}},"manto_de_nieve":{"logica":"manto_nieve","terrenos":["tierra","arena"],"alcance":"3x3","duracion":2,"valores":{}},"furia_de_las_profundidades":{"logica":"pozo","terrenos":["fango"],"alcance":"casilla","duracion":0,"valores":{"turnos":1,"dano":30}},"cristalizacion_terrenal":{"logica":"cristal","terrenos":["tierra"],"alcance":"casilla","duracion":2,"valores":{"escudo":150,"reflejo":50}},"vientos_del_desierto":{"logica":"vientos","terrenos":["arena"],"alcance":"cruz","duracion":0,"valores":{}},"llama_subterranea":{"logica":"llama","terrenos":["tierra","volcanico"],"alcance":"casilla","duracion":2,"valores":{"dano":50}},"marea_congelante":{"logica":"marea","terrenos":["fango"],"alcance":"cruz","duracion":0,"valores":{"turnos":1}},"espinas_del_exilio":{"logica":"espinas","terrenos":["tierra","fango"],"alcance":"casilla","duracion":2,"valores":{"dano":60}},"sepultura_de_arena":{"logica":"sepultura","terrenos":["tierra","arena","nieve","fango"],"alcance":"casilla","duracion":2,"valores":{"turnos":1}},"boveda_de_granito":{"logica":"muralla","terrenos":["tierra"],"alcance":"casilla","duracion":3,"valores":{"reduccion":25}},"velo_de_escarcha":{"logica":"velo","terrenos":["tierra","fango","nieve","arena","hielo"],"alcance":"fila3","duracion":2,"valores":{}},"descomposicion_del_suelo":{"logica":"descomposicion","terrenos":["tierra"],"alcance":"casilla","duracion":0,"valores":{"dano":50,"turnos":3}},"cenizas_del_cataclismo":{"logica":"cenizas","terrenos":["tierra","volcanico","arena","nieve","fango","hielo"],"alcance":"3x3","duracion":2,"valores":{"porcentaje":30}},"dominio_elemental":{"logica":"dominio","terrenos":["tierra","fango","nieve","arena","hielo","volcanico"],"alcance":"fila3","duracion":0,"valores":{}},"mandibulas_del_cazador":{"logica":"mandibulas","terrenos":["tierra","nieve","arena"],"alcance":"casilla","duracion":0,"valores":{"dano":80,"turnos":2}},"hielo_quebradizo":{"logica":"hielo_quebradizo","terrenos":["hielo","nieve"],"alcance":"casilla","duracion":0,"valores":{"dano":60,"turnos":2}},"fosa_pantanosa":{"logica":"fosa","terrenos":["fango"],"alcance":"casilla","duracion":0,"valores":{"turnos":1,"ataque":40}},"runa_de_combustion":{"logica":"runa","terrenos":["tierra","arena"],"alcance":"casilla","duracion":0,"valores":{"dano":100}},"emboscada_del_norte":{"logica":"emboscada","terrenos":["nieve"],"alcance":"casilla","duracion":0,"valores":{"dano":60}},"arenas_devoradoras":{"logica":"arenas","terrenos":["arena"],"alcance":"casilla","duracion":0,"valores":{"dano":60,"turnos":1}},"raices_traicioneras":{"logica":"raices_trampa","terrenos":["tierra"],"alcance":"casilla","duracion":0,"valores":{"turnos":2}},"losa_desprendida":{"logica":"losa","terrenos":["tierra"],"alcance":"casilla","duracion":2,"valores":{"dano":80}},"espinas_del_pantano":{"logica":"espinas_pantano","terrenos":["fango"],"alcance":"casilla","duracion":0,"valores":{"dano":80,"defensa":20}},"cristales_explosivos":{"logica":"cristales","terrenos":["tierra","nieve"],"alcance":"casilla","duracion":0,"valores":{"dano":90}},"placa_de_congelacion":{"logica":"placa","terrenos":["tierra","fango"],"alcance":"casilla","duracion":0,"valores":{"dano":40,"turnos":1}},"grieta_ardiente":{"logica":"grieta","terrenos":["tierra"],"alcance":"casilla","duracion":0,"valores":{"dano":120}},"pozo_de_estacas":{"logica":"estacas","terrenos":["tierra","arena"],"alcance":"casilla","duracion":2,"valores":{"dano":150}},"niebla_venenosa":{"logica":"niebla","terrenos":["fango","tierra"],"alcance":"casilla","duracion":0,"valores":{"turnos":3,"porcentaje":20}},"sello_del_destierro":{"logica":"destierro","terrenos":["tierra","fango","hielo","nieve","arena","volcanico"],"alcance":"casilla","duracion":0,"valores":{}},"ladera_traicionera":{"logica":"ladera","terrenos":["nieve","arena"],"alcance":"casilla","duracion":0,"valores":{"dano":40}},"cadenas_subterraneas":{"logica":"cadenas","terrenos":["tierra","fango"],"alcance":"casilla","duracion":0,"valores":{"turnos":2}},"fragmentos_de_hielo":{"logica":"fragmentos","terrenos":["hielo","nieve"],"alcance":"casilla","duracion":0,"valores":{"dano":70,"porcentaje":30}},"fango_corrosivo":{"logica":"corrosivo","terrenos":["fango"],"alcance":"casilla","duracion":0,"valores":{"defensa":25}},"roca_pendular":{"logica":"roca","terrenos":["tierra"],"alcance":"casilla","duracion":0,"valores":{"dano":100}},"vortice_de_arena":{"logica":"vortice","terrenos":["arena"],"alcance":"casilla","duracion":0,"valores":{}},"espejo_de_escarcha":{"logica":"espejo","terrenos":["hielo"],"alcance":"casilla","duracion":0,"valores":{"dano":80}},"tierra_maldita":{"logica":"maldita","terrenos":["tierra"],"alcance":"casilla","duracion":0,"valores":{"ataque":30}},"sepulcro_de_hielo":{"logica":"sepulcro","terrenos":["nieve","hielo"],"alcance":"casilla","duracion":0,"valores":{"turnos":2}},"la_boca_de_la_tierra":{"logica":"boca","terrenos":["tierra","fango","arena"],"alcance":"casilla","duracion":0,"valores":{"turnos":2}}},"grimorio_config":{"max_trampas_por_jugador":4},"terrenos":{"tierra":["Tierra",0],"fango":["Fango",0],"hielo":["Hielo",0],"nieve":["Nieve",0],"arena":["Arena",0],"volcanico":["Volcánico",8]},"config":{"starting_life":1000,"starting_mana":0,"mana_per_turn":2,"mana_per_sold_card":2,"max_sells_per_turn":3,"mana_per_kill":1,"equipment_cost":1,"starting_hand":5,"draw_per_turn":1,"draw_on_first_turn":true,"magic_zone_slots":5,"draw_for_mana_cost":2,"turn_time_seconds":180}} as const;

// =============================================================================
// Maledicta TCG · Motor de combate del SERVIDOR (PvP online)
//
// Traducción fiel de scripts/combat/maledicta_rules.gd y grimoire_effects.gd
// (reglas del autor). El servidor es la ÚNICA autoridad de las partidas online:
// valida cada jugada, baraja, roba y decide el resultado.
//
// Lados: 0 = jugador A (filas 0-2), 1 = jugador B (filas 3-5).
// El estado es JSON puro para guardarlo en la base de datos entre jugadas.
// =============================================================================

export const ROWS = 7;   // incursión: 1 fila más (el trono de Kaiser)
export const COLS = 7;   // incursión: 2 columnas más
const FIELD_ROWS = 3;
const MAX_EQUIPMENT_PER_UNIT = 1;
const MAX_CHAIN = 3;
const BLOCKING = ["muralla", "agujero"];
/** Condición de activación de cada trampa (reforma 13/12/2026). */
const TRAMPA_CONDICION: Record<string, string> = {
  losa: "pisar", fosa: "pisar", hielo_quebradizo: "pisar", sepulcro: "pisar", fragmentos: "pisar",
  mandibulas: "pisar", arenas: "pisar", vortice: "pisar", estacas: "pisar",
  corrosivo: "cerca", placa: "cerca", cristales: "cerca", runa: "cerca",
  espinas_pantano: "salir", ladera: "avance", cadenas: "avance", roca: "fila",
  raices_trampa: "defensa", maldita: "defensa", destierro: "defensa", boca: "directo",
  grieta: "invasion", emboscada: "invasion", espejo: "magia", niebla: "baja",
};
/** Objetivo de cada magia: aliada, enemiga, criatura (cualquiera), casilla o zona. */
const MAGIA_OBJETIVO: Record<string, string> = {
  erupcion: "criatura", raices: "aliada", terremoto: "zona", cristal: "aliada", muralla: "muro",
  pantano: "enemiga", lluvia: "zona", pozo: "enemiga", espinas: "aliada", descomposicion: "enemiga", llama: "zona",
  prision_escarcha: "enemiga", deshielo: "criatura", permafrost: "zona", marea: "zona",
  avalancha: "zona", manto_nieve: "zona", velo: "aliada", geiser: "aliada", cenizas: "zona",
  dunas: "criatura", tormenta: "zona", vientos: "zona", sepultura: "enemiga", dominio: "zona",
};
const DIRECCIONES = ["adelante", "atras", "izquierda", "derecha"];
const FX_NEGATIVOS = ["atkmenos", "defmenos", "maldicion", "corrosion", "corrupcion", "hundido", "sepultado"];
const FX_POSITIVOS = ["escudo", "esquirlas", "magma", "def", "anclada", "raiz", "espinas", "esquiva", "oculta"];
const CHOOSABLE_TERRAINS = ["tierra", "fango", "hielo", "nieve", "arena"];
const FEATURE_NAMES: Record<string, string> = {
  raices: "Raíces", pozo: "Pozo", arena_movediza: "Arena movediza", lodazal: "Lodazal",
  nieve_profunda: "Nieve profunda", lento: "Barro lento", espinas: "Espinas", fuego: "Fuego",
  fango_corrupto: "Fango corrupto", corrosivo: "Fango corrosivo", maldita: "Tierra maldita",
  cristal: "Cristal", tormenta: "Tormenta de arena", cenizas: "Cenizas", resbaladizo: "Hielo resbaladizo",
  muralla: "Muralla", agujero: "Agujero", sellado: "Hielo sellado", camuflaje: "Camuflaje",
};
const CARD = { CHARACTER: 0, QUICK_SPELL: 1, TIMED_SPELL: 2, EQUIPMENT: 3, MAGIC: 4, TRAP: 5 };

export type Card = { n: string; t: number; r: number; c: number; a: number; h: number; d: number; k: readonly string[]; v: number; tt: number;
  /** Evolución de (id base) · token · carta que invoca al token · copias en el mazo extra · efecto propio. */
  ev?: string; tk?: number; req?: string; cx?: number; ef?: string };
export type Unit = {
  id: number; card: string; side: number; row: number; col: number; health: number; max_health: number;
  placed_turn: number; attacked_this_turn: boolean; moved_this_turn: boolean; equipment: string[];
  bonus_attack: number; bonus_defense: number; shield: number; defense_penalty: number; stunned_turn: number;
  frozen_turn: number; poison_turns: number; burn_turns: number; bleed_turns: number; has_attacked: boolean;
  rooted_until: number; trapped_until: number; attack_penalty: number; last_move_dir: [number, number];
  /** Estados temporales de magias y trampas (reforma 13/12/2026): k = tipo, v = valor, until = último turno activo. */
  fx?: Fx[];
};
export type Fx = { k: string; v: number; until: number };
export type Player = {
  side: number; life: number; mana: number; deck: string[]; hand: string[]; graveyard: string[];
  magic_zone: (string | null)[]; timed: { card: string; trigger: number }[]; sells_this_turn: number;
  turns_taken: number; played_card_this_turn: boolean; mulligan_this_turn: boolean;
  /** Límites por turno de la reforma: 1 magia y 1 trampa (independientes). */
  magia_turno?: boolean; trampa_turno?: boolean;
  /** Mazo extra (tokens) y cartas mostradas por "mirar3" que esperan la elección. */
  extra?: string[]; eleccion?: string[];
};
export type Feature = { kind: string; side: number; until: number; value: number };
export type Trap = { card: string; side: number; revealed: boolean; stepped?: boolean;
  /** Turno en que se colocó: se habilita desde el turno siguiente. */
  puesta?: number; activada?: boolean };
export type Estado = {
  players: Player[]; current_side: number; turn_number: number; winner: number;
  terrains: string[][]; units: (Unit | null)[][]; features: Feature[][][]; traps: (Trap | null)[][];
  terrain_revert: ({ terrain: string; until: number } | null)[][];
  terrain_owner?: (number | null)[][];
  banished: { unit: Unit; side: number; row: number; col: number; return_turns: number }[];
  next_unit_id: number; rng: number; names: string[]; turn_started: number; log: string[];
  historial: { v: number; events: Ev[]; logs: string[] }[];
};
export type Ev = { kind: string; data: Record<string, unknown> };

const cfg = DATOS.config;
// Cartas evolucionadas (sistema de Dupes): "carta@rareza" = la misma carta con la
// rareza que alcanzó esa copia del jugador (1 Rara, 2 Épica, 3 Legendaria, 4 Mítica).
// Estadísticas con la fórmula existente del TCG (tools/assign_card_values.py):
// personajes: poder = coste + bonus de rareza; ataque 50×, vida 100×, defensa 12×poder.
// Equipamientos: presupuesto de la rareza (70/110/160/230, Mítica 310), en proporción.
const EVO_PODER = [0, 0.3, 0.6, 1.0, 1.4];
const EVO_PRESUPUESTO = [70, 110, 160, 230, 310];
const EVO_CACHE: Record<string, Card> = {};
const redondear = (x: number, paso: number) => Math.round(x / paso) * paso;
function cartaEvolucionada(id: string): Card | undefined {
  if (EVO_CACHE[id]) return EVO_CACHE[id];
  const [base, r] = id.split("@");
  const c = (DATOS.cartas as Record<string, Card>)[base];
  const rareza = Math.trunc(Number(r));
  if (!c || !(rareza >= 1 && rareza <= 4) || rareza <= c.r || (c.t !== 0 && c.t !== 3)) return c;
  let { a, h, d } = c;
  if (c.t === 0) {
    const extra = EVO_PODER[rareza] - EVO_PODER[c.r];
    a = c.a + redondear(50 * extra, 5);
    h = c.h + redondear(100 * extra, 10);
    d = c.d + redondear(12 * extra, 5);
  } else {
    const f = EVO_PRESUPUESTO[rareza] / EVO_PRESUPUESTO[c.r];
    a = redondear(c.a * f, 5);
    h = redondear(c.h * f, 5);
    d = redondear(c.d * f, 5);
  }
  return (EVO_CACHE[id] = { ...c, r: rareza, a, h, d });
}
const cardOf = (id: string): Card => (id.includes("@") ? cartaEvolucionada(id) : (DATOS.cartas as Record<string, Card>)[id]) as Card;
export const existeCarta = (id: string) => !!cardOf(id);
/** Id sin la rareza de Dupes ("vidar@2" -> "vidar"). */
export const baseId = (id: string) => id.split("@")[0];
/** Mazo extra que da un mazo: cada token suma sus copias si el mazo tiene la carta que lo invoca. */
export function extraDe(mazo: string[]): string[] {
  const bases = new Set(mazo.map(baseId));
  const out: string[] = [];
  for (const [id, c] of Object.entries(DATOS.cartas as Record<string, Card>)) {
    if (c.tk && c.req && bases.has(c.req)) for (let i = 0; i < (c.cx ?? 0); i++) out.push(id);
  }
  return out;
}
const kwValue = (k: string) => (DATOS.kw_valor as Record<string, number>)[k] ?? 0;
const kwName = (k: string) => (DATOS.kw_nombre as Record<string, string>)[k] ?? k;
type GEntry = { logica: string; terrenos: readonly string[]; alcance: string; duracion: number; valores: Record<string, number> };
const gEntry = (id: string): GEntry | undefined => (DATOS.grimorio as Record<string, GEntry>)[id];
const gLogic = (id: string) => gEntry(id)?.logica ?? "";
const gTerrains = (id: string): readonly string[] => gEntry(id)?.terrenos ?? [];
const gArea = (id: string) => gEntry(id)?.alcance ?? "casilla";
const gDuration = (id: string) => gEntry(id)?.duracion ?? 0;
const gValue = (id: string, key: string, def = 0) => {
  const v = gEntry(id)?.valores?.[key];
  return v === undefined || v === null ? def : Math.trunc(Number(v));
};
const terrainName = (id: string) => (DATOS.terrenos as Record<string, readonly [string, number]>)[id]?.[0] ?? id;
const terrainBurn = (id: string) => (DATOS.terrenos as Record<string, readonly [string, number]>)[id]?.[1] ?? 0;
const terrainListText = (id: string) => gTerrains(id).map(terrainName).join(", ");
const gdRound = (x: number) => (x < 0 ? -Math.round(-x) : Math.round(x));
const sign = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);

export const opponentOf = (side: number) => 1 - side;
export const ownRow = (side: number) => (side === 0 ? FIELD_ROWS - 1 : FIELD_ROWS);
export const isOwnField = (side: number, row: number) => (side === 0 ? row < FIELD_ROWS : row >= FIELD_ROWS);
export const forward = (side: number) => (side === 0 ? 1 : -1);
export const inBounds = (row: number, col: number) => row >= 0 && row < ROWS && col >= 0 && col < COLS;
const enemyBackRow = (side: number) => (side === 0 ? ROWS - 1 : 0);

const isCharacter = (c: Card) => c.t === CARD.CHARACTER;
const isSpell = (c: Card) => c.t === CARD.QUICK_SPELL || c.t === CARD.TIMED_SPELL;
const isEquipment = (c: Card) => c.t === CARD.EQUIPMENT;
const isFieldMagic = (c: Card) => c.t === CARD.MAGIC;
const isTrap = (c: Card) => c.t === CARD.TRAP;
const hasKeyword = (c: Card, k: string) => c.k.includes(k);

// Generador aleatorio con estado guardable (mulberry32).
function nextRandom(state: Estado): number {
  let t = (state.rng = (state.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export class Motor {
  s: Estado;
  events: Ev[] = [];
  logs: string[] = [];

  /** Lado cuya magia/trampa se está resolviendo (-1: ninguno). */
  _dueno = -1;
  constructor(state: Estado) {
    this.s = state;
  }

  // ===========================================================================
  // Preparación
  // ===========================================================================
  static crear(mazoA: string[], mazoB: string[], nombres: string[], semilla: number): Motor {
    const grid = <T>(f: () => T) => Array.from({ length: ROWS }, () => Array.from({ length: COLS }, f));
    const state: Estado = {
      players: [], current_side: 0, turn_number: 0, winner: -1,
      terrains: grid(() => "tierra"), units: grid(() => null), features: grid(() => [] as Feature[]),
      traps: grid(() => null), terrain_revert: grid(() => null), banished: [], next_unit_id: 1,
      rng: semilla | 0, names: nombres, turn_started: Date.now(), log: [], historial: [],
    };
    const m = new Motor(state);
    for (const [side, mazo] of [[0, mazoA], [1, mazoB]] as [number, string[]][]) {
      const deck = mazo.filter((id) => existeCarta(id) && !cardOf(id).tk);   // los tokens nunca van en el mazo
      m.shuffle(deck);
      state.players.push({
        side, life: cfg.starting_life, mana: cfg.starting_mana, deck, hand: [], graveyard: [], extra: extraDe(deck), eleccion: [],
        magic_zone: Array(cfg.magic_zone_slots).fill(null), timed: [], sells_this_turn: 0, turns_taken: 0,
        played_card_this_turn: false, mulligan_this_turn: false, magia_turno: false, trampa_turno: false,
      });
    }
    for (const p of state.players) m.draw(p.side, cfg.starting_hand, false);
    // Quién empieza se sortea (en el modo historia empieza siempre el jugador).
    state.current_side = m.randomInt(0, 1);
    m.log(`Comienza el combate: ${nombres[0]} contra ${nombres[1]}. Empieza ${nombres[state.current_side]}.`);
    m.beginTurn(true);
    return m;
  }

  shuffle(list: unknown[]) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i);
      [list[i], list[j]] = [list[j], list[i]];
    }
  }

  randomInt(from: number, to: number) {
    return from + Math.floor(nextRandom(this.s) * (to - from + 1));
  }

  name(side: number) {
    return this.s.names[side] ?? `Jugador ${side + 1}`;
  }

  // ===========================================================================
  // Consultas
  // ===========================================================================
  player(side: number) {
    return this.s.players[side];
  }
  getUnit(row: number, col: number): Unit | null {
    return inBounds(row, col) ? this.s.units[row][col] : null;
  }
  getUnitById(id: number): Unit | null {
    for (const u of this.getUnits()) if (u.id === id) return u;
    return null;
  }
  getUnits(side = -1): Unit[] {
    const list: Unit[] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const u = this.s.units[r][c];
      if (u && (side < 0 || u.side === side)) list.push(u);
    }
    return list;
  }
  terrain(row: number, col: number) {
    return inBounds(row, col) ? this.s.terrains[row][col] : "";
  }
  card(u: Unit) {
    return cardOf(u.card);
  }

  effectiveAttack(u: Unit) {
    const percent = this.featureAttackPercent(u) + this.fxVal(u, "atkpct");
    const base = this.card(u).a + u.bonus_attack + this.keywordAttackBonus(u) - u.attack_penalty
      - this.fxVal(u, "atkmenos") - this.fxVal(u, "maldicion");
    return Math.max(0, Math.trunc(gdRound((base * (100 + percent)) / 100)));
  }
  effectiveDefense(u: Unit) {
    let base = Math.max(0, this.card(u).d + u.bonus_defense - u.defense_penalty);
    base += this.featureDefenseBonus(u) + this.fxVal(u, "def") - this.fxVal(u, "defmenos") - this.fxVal(u, "corrosion");
    return Math.max(0, Math.trunc(gdRound(base)));
  }

  // ----- Estados temporales (reforma 13/12/2026) -----
  fx(u: Unit, k: string): Fx | null {
    const f = (u.fx ?? []).find((x) => x.k === k);
    return f && f.until >= this.s.turn_number ? f : null;
  }
  fxVal(u: Unit, k: string) {
    return this.fx(u, k)?.v ?? 0;
  }
  addFx(u: Unit, k: string, v: number, until: number) {
    if (!u.fx) u.fx = [];
    u.fx = u.fx.filter((x) => x.k !== k);
    u.fx.push({ k, v, until });
  }
  removeFx(u: Unit, k: string) {
    if (u.fx) u.fx = u.fx.filter((x) => x.k !== k);
  }
  expireFx(u: Unit) {
    if (u.fx && u.fx.length) u.fx = u.fx.filter((x) => x.until >= this.s.turn_number);
  }
  /** Hasta el final del próximo turno del rival de `side`. */
  untilRivalTurn(side: number) {
    return this.s.turn_number + (this.s.current_side === side ? 1 : 2);
  }
  /** Protecciones de `side` que cubren los próximos `n` turnos del rival (terminan al empezar el turno propio siguiente). */
  rivalTurns(side: number, n: number) {
    return this.s.turn_number + (this.s.current_side === side ? 2 * n - 1 : 2 * n);
  }
  /** No puede curarse (Descomposición del Suelo). */
  canHeal(u: Unit) {
    return !this.fx(u, "corrupcion");
  }

  ownerTurnLimit(side: number, n: number) {
    return this.s.turn_number + (this.s.current_side === side ? 2 * n : 2 * n - 1);
  }
  roundLimit(n: number) {
    return this.s.turn_number + 2 * n;
  }
  features(row: number, col: number): Feature[] {
    return inBounds(row, col) ? this.s.features[row][col] : [];
  }
  getTrap(row: number, col: number): Trap | null {
    return inBounds(row, col) ? this.s.traps[row][col] : null;
  }
  removeTrap(row: number, col: number) {
    if (inBounds(row, col)) this.s.traps[row][col] = null;
  }
  countTraps(side: number) {
    let n = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (this.s.traps[r][c]?.side === side) n++;
    return n;
  }
  replaceTerrain(row: number, col: number, terrainId: string, rounds = 0) {
    const previous = this.s.terrains[row][col];
    this.s.terrains[row][col] = terrainId;
    if (!this.s.terrain_owner) this.s.terrain_owner = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
    this.s.terrain_owner[row][col] = this._dueno >= 0 ? this._dueno : null;
    if (rounds > 0) {
      const revert = this.s.terrain_revert[row][col];
      const original = revert ? revert.terrain : previous;
      this.s.terrain_revert[row][col] = { terrain: original, until: this.roundLimit(rounds) };
    } else this.s.terrain_revert[row][col] = null;
    this.log(`La casilla (${col + 1}, ${row + 1}) se vuelve ${terrainName(terrainId)}.`);
  }
  moveUnitRaw(u: Unit, row: number, col: number) {
    this.s.units[u.row][u.col] = null;
    u.row = row;
    u.col = col;
    this.s.units[row][col] = u;
  }
  banishUnit(u: Unit, turns: number) {
    if (this.getUnit(u.row, u.col) !== u) return;
    this.s.units[u.row][u.col] = null;
    this.s.banished.push({ unit: u, side: u.side, row: u.row, col: u.col,
      return_turns: this.player(u.side).turns_taken + turns + (this.s.current_side === u.side ? 1 : 0) });
    this.log(`${this.card(u).n} es engullida por la tierra: vuelve en ${turns} turno(s).`);
    this.emit("destroy", { side: u.side, row: u.row, col: u.col, banished: true });
  }
  returnBanished(side: number) {
    const still: Estado["banished"] = [];
    for (const entry of this.s.banished) {
      const u = entry.unit;
      if (entry.side !== side || this.player(side).turns_taken < entry.return_turns) { still.push(entry); continue; }
      let cell: [number, number] = [entry.col, entry.row];
      if (!this.isFree(cell[1], cell[0])) {
        cell = [-1, -1];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
          if (cell[0] < 0 && isOwnField(side, r) && this.isFree(r, c)) cell = [c, r];
      }
      if (cell[0] < 0) { still.push(entry); continue; }
      u.row = cell[1];
      u.col = cell[0];
      u.moved_this_turn = false;
      u.attacked_this_turn = false;
      this.s.units[cell[1]][cell[0]] = u;
      this.log(`${this.card(u).n} vuelve al campo.`);
      this.emit("place", { side, row: cell[1], col: cell[0] });
    }
    this.s.banished = still;
  }
  expireGrimoire() {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      this.expireFeatures(r, c);
      const revert = this.s.terrain_revert[r][c];
      if (revert && this.s.turn_number > revert.until) {
        this.s.terrain_revert[r][c] = null;
        this.s.terrains[r][c] = revert.terrain;
        if (this.s.terrain_owner) this.s.terrain_owner[r][c] = null;
        this.log(`El suelo de (${c + 1}, ${r + 1}) vuelve a ser ${terrainName(revert.terrain)}.`);
        this.emit("terrain", { row: r, col: c, terrain: revert.terrain });
        this.checkTrapCompatibility(r, c);
      }
    }
  }
  effectDamage(u: Unit, amount: number, source: string, killerSide = -1) {
    if (amount <= 0 || this.getUnit(u.row, u.col) !== u) return;
    this.statusDamage(u, amount, source, killerSide);
  }
  isRooted(u: Unit) {
    return u.rooted_until >= this.s.turn_number || u.trapped_until >= this.s.turn_number;
  }
  isTrapped(u: Unit) {
    return u.trapped_until >= this.s.turn_number;
  }

  // ----- Magias del Grimorio -----
  getMagicProblem(side: number, hi: number, row: number, col: number, choice = ""): string {
    const p = this.turnProblem(side);
    if (p) return p;
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en tu mano.";
    const id = pl.hand[hi];
    const c = cardOf(id);
    if (!isFieldMagic(c)) return "Esa carta no es una Magia del Grimorio.";
    if (pl.magia_turno) return "Ya usaste una magia este turno (máximo 1 por turno).";
    return this.magicTargetProblem(id, row, col, choice, side);
  }
  castFieldMagic(side: number, hi: number, row: number, col: number, choice = ""): string {
    const p = this.getMagicProblem(side, hi, row, col, choice);
    if (p) return p;
    const pl = this.player(side);
    const id = pl.hand.splice(hi, 1)[0];
    const c = cardOf(id);
    pl.magia_turno = true;
    pl.played_card_this_turn = true;
    this.log(`${this.name(side)} lanza ${c.n}.`);
    this.emit("spell", { side, name: c.n, row, col });
    this.resolveMagic(side, id, row, col, choice);
    pl.graveyard.push(id);
    this.checkWinner();
    return "";
  }
  getTrapProblem(side: number, hi: number, row: number, col: number): string {
    const p = this.turnProblem(side);
    if (p) return p;
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en tu mano.";
    const id = pl.hand[hi];
    const c = cardOf(id);
    if (!isTrap(c)) return "Esa carta no es una Trampa.";
    if (pl.trampa_turno) return "Ya colocaste una trampa este turno (máximo 1 por turno).";
    const limit = Number((DATOS.grimorio_config as Record<string, number>).max_trampas_por_jugador ?? 4);
    if (this.countTraps(side) >= limit) return `Ya tenés ${limit} trampas escondidas (máximo ${limit}).`;
    return this.trapTargetProblem(side, id, row, col);
  }
  setTrap(side: number, hi: number, row: number, col: number): string {
    const p = this.getTrapProblem(side, hi, row, col);
    if (p) return p;
    const pl = this.player(side);
    const id = pl.hand.splice(hi, 1)[0];
    pl.trampa_turno = true;
    pl.played_card_this_turn = true;
    this.s.traps[row][col] = { card: id, side, revealed: false, puesta: this.s.turn_number, activada: false };
    this.log(`${this.name(side)} esconde una trampa en su campo.`);
    this.emit("set_trap", { side, row, col });
    return "";
  }

  // ----- Palabras clave -----
  hasKw(u: Unit, k: string) {
    if (hasKeyword(this.card(u), k)) return true;
    for (const item of u.equipment) if (hasKeyword(cardOf(item), k)) return true;
    return false;
  }
  keywordAttackBonus(u: Unit) {
    let bonus = 0;
    if (this.hasKw(u, "furia") && u.health < u.max_health) bonus += kwValue("furia");
    if (this.hasKw(u, "formacion")) bonus += kwValue("formacion") * Math.min(3, this.adjacentUnits(u, true).length);
    if (this.hasKw(u, "fanatismo") && this.s.players.length === 2 &&
        this.player(u.side).life < this.player(opponentOf(u.side)).life) bonus += kwValue("fanatismo");
    return bonus;
  }
  adjacentUnits(u: Unit, allies: boolean): Unit[] {
    const found: Unit[] = [];
    for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1]) {
      if (dr === 0 && dc === 0) continue;
      const o = this.getUnit(u.row + dr, u.col + dc);
      if (o && (o.side === u.side) === allies) found.push(o);
    }
    return found;
  }
  isInvulnerable(u: Unit) {
    return this.hasKw(u, "invulnerabilidad") && this.s.turn_number <= u.placed_turn + 1;
  }
  isHidden(u: Unit) {
    return (this.hasKw(u, "sigilo") && !u.has_attacked) || !!this.fx(u, "oculta");
  }
  isReady(u: Unit) {
    return u.placed_turn < this.s.turn_number || this.hasKw(u, "embestida");
  }
  getAttackProblem(u: Unit): string {
    const t = this.s.turn_number;
    if (this.card(u).a <= 0) return "No tiene ataque.";
    if (u.attacked_this_turn) return "Ya atacó este turno.";
    if (!this.isReady(u)) return "Recién invocada: ataca el próximo turno.";
    if (u.frozen_turn >= t && this.s.current_side === u.side) return "Está congelada este turno.";
    if (u.stunned_turn >= t && this.s.current_side === u.side) return "Está aturdida este turno.";
    if (this.isTrapped(u)) return "Está atrapada: no puede atacar.";
    return "";
  }
  getAttackTargets(u: Unit): Unit[] {
    const targets: Unit[] = [];
    for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1]) {
      if (dr === 0 && dc === 0) continue;
      const o = this.getUnit(u.row + dr, u.col + dc);
      if (o && o.side !== u.side && !this.isHidden(o)) targets.push(o);
    }
    return targets;
  }
  canAttackPlayer(u: Unit) {
    return u.row === enemyBackRow(u.side);
  }
  getPlaceProblem(side: number, hi: number, row: number, col: number): string {
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en tu mano.";
    return this.placeProblemFor(side, pl.hand[hi], row, col, cardOf(pl.hand[hi]).c);
  }
  /** Si esa carta puede entrar en esa casilla pagando ese coste (mano, mazo extra o elección). */
  placeProblemFor(side: number, id: string, row: number, col: number, cost: number): string {
    const pl = this.player(side);
    const c = cardOf(id);
    if (!c || !isCharacter(c)) return "Solo los personajes se colocan en el campo.";
    if (c.h <= 0) return `${c.n} no tiene vida definida.`;
    if (c.ev) {
      const base = inBounds(row, col) ? this.getUnit(row, col) : null;
      if (!base || base.side !== side || baseId(base.card) !== c.ev) {
        return `${c.n} solo entra evolucionando: soltala sobre tu ${cardOf(c.ev)?.n ?? c.ev} del campo.`;
      }
      if (pl.mana < cost) return `Te falta maná (${pl.mana} de ${cost}).`;
      return "";
    }
    if (!inBounds(row, col) || this.getUnit(row, col) !== null || this.isBlocked(row, col)) return "Esa casilla no está libre.";
    if (pl.mana < cost) return `Te falta maná (${pl.mana} de ${cost}).`;
    const sello = this.cellSealedFor(side, row, col);
    if (sello) return sello;
    if (isOwnField(side, row)) return "";
    // Regla del 12/12/2026: invocar no adelanta casilleros. En el campo enemigo solo
    // al costado o detrás de una carta propia que ya avanzó (nunca delante).
    const ahead = this.getUnit(row + forward(side), col);
    if (ahead && ahead.side === side) return "";
    for (const nc of [col - 1, col + 1]) {
      const n = this.getUnit(row, nc);
      if (n && n.side === side) return "";
    }
    return "En el campo enemigo solo podés invocar al costado o detrás de una carta tuya (nunca delante).";
  }
  placeTargetsFor(side: number, id: string, cost: number): [number, number][] {
    const out: [number, number][] = [];
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      if (!this.placeProblemFor(side, id, row, col, cost)) out.push([col, row]);
    }
    return out;
  }
  hasOnField(side: number, base: string) {
    return this.getUnits(side).some((u) => baseId(u.card) === base);
  }
  // --- Mazo extra (tokens) ------------------------------------------------------
  getExtraProblem(side: number, idx: number, row: number, col: number): string {
    const pl = this.player(side);
    const extra = pl.extra ?? [];
    if (idx < 0 || idx >= extra.length) return "Ese token no está en tu mazo extra.";
    const t = cardOf(extra[idx]);
    if (!t.req || !this.hasOnField(side, t.req)) return `Para invocar a ${t.n} necesitás a ${cardOf(t.req ?? "")?.n ?? t.req} en el campo.`;
    return this.placeProblemFor(side, extra[idx], row, col, t.c);
  }
  placeExtra(side: number, idx: number, row: number, col: number): string {
    let p = this.turnProblem(side);
    if (!p) p = this.getExtraProblem(side, idx, row, col);
    if (p) return p;
    const pl = this.player(side);
    const id = pl.extra!.splice(idx, 1)[0];
    pl.mana -= cardOf(id).c;
    pl.played_card_this_turn = true;
    this.spawnUnit(side, id, row, col, "invoca");
    return "";
  }
  // --- Zhaerys con Diaval: mirar 3 y colocar 1 gratis ----------------------------
  choiceHasOption(side: number) {
    return (this.player(side).eleccion ?? []).some((id) => this.placeTargetsFor(side, id, 0).length > 0);
  }
  chooseCard(side: number, idx: number, row: number, col: number): string {
    if (this.s.winner >= 0) return "El combate terminó.";
    const pl = this.player(side);
    const el = pl.eleccion ?? [];
    if (!el.length) return "No hay cartas para elegir.";
    if (idx < 0) { this.choiceToHand(side); return ""; }
    if (idx >= el.length) return "Esa carta no está entre las que miraste.";
    const id = el[idx];
    const p = this.placeProblemFor(side, id, row, col, 0);
    if (p) return p;
    el.splice(idx, 1);
    this.choiceToHand(side);
    if (cardOf(id).ev) this.evolve(this.getUnit(row, col)!, id);
    else this.spawnUnit(side, id, row, col, "coloca gratis");
    return "";
  }
  choiceToHand(side: number) {
    const pl = this.player(side);
    if (!pl.eleccion?.length) return;
    pl.hand.push(...pl.eleccion);
    this.log(`${this.name(side)} guarda en la mano: ${pl.eleccion.map((id) => cardOf(id).n).join(", ")}.`);
    pl.eleccion = [];
  }
  lookAndChoose(side: number, id: string, amount: number) {
    const pl = this.player(side);
    pl.graveyard.push(id);
    const vistas: string[] = [];
    for (let i = 0; i < amount && pl.deck.length; i++) vistas.push(pl.deck.pop()!);
    pl.eleccion = vistas;
    this.emit("spell", { side, name: cardOf(id).n });
    if (this.choiceHasOption(side)) {
      this.log(`${this.name(side)} activa ${cardOf(id).n}: mira ${vistas.length} cartas de su mazo y elige un personaje para colocar gratis.`);
      this.emit("eleccion", { side });
    } else {
      this.log(`${this.name(side)} activa ${cardOf(id).n}: no hay personajes para colocar.`);
      this.choiceToHand(side);
    }
  }
  getMoveTargets(u: Unit): [number, number][] {
    const cells: [number, number][] = [];
    if (u.placed_turn === this.s.turn_number || u.moved_this_turn || u.frozen_turn >= this.s.turn_number || this.isRooted(u)) return cells;
    for (const e of this.adjacentUnits(u, false)) if (this.hasKw(e, "bloqueo")) return cells;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const col = u.col + dx, row = u.row + dy;
      if (inBounds(row, col) && this.getUnit(row, col) === null && !this.isBlocked(row, col)) cells.push([col, row]);
    }
    return cells;
  }
  canSell(side: number) {
    return this.player(side).sells_this_turn < cfg.max_sells_per_turn;
  }
  freeMagicSlot(side: number) {
    return this.player(side).magic_zone.findIndex((x) => x === null);
  }

  // ===========================================================================
  // Acciones ("" = bien, o el motivo del error)
  // ===========================================================================
  applyAction(side: number, a: Record<string, unknown>): string {
    const n = (k: string) => (a[k] === undefined || a[k] === null ? -1 : Math.trunc(Number(a[k])));
    const tipo = String(a.type ?? "");
    if (this.player(side).eleccion?.length && tipo !== "elegir" && tipo !== "end_turn") {
      return "Primero elegí una de las cartas que miraste (o guardalas en la mano).";
    }
    switch (tipo) {
      case "sell": return this.sellCard(side, n("hand_index"));
      case "mulligan": return this.mulligan(side);
      case "place": return this.placeCharacter(side, n("hand_index"), n("row"), n("col"));
      case "cast": return this.castSpell(side, n("hand_index"));
      case "set_spell": return this.setSpell(side, n("hand_index"));
      case "activate": return this.activateSpell(side, n("slot"));
      case "move": return this.moveUnit(side, n("unit_id"), n("row"), n("col"));
      case "attack": return this.attack(side, n("unit_id"), n("target_id"));
      case "equip": return this.equip(side, n("hand_index"), n("unit_id"));
      case "cast_field": return this.castFieldMagic(side, n("hand_index"), n("row"), n("col"), String(a.choice ?? ""));
      case "set_trap": return this.setTrap(side, n("hand_index"), n("row"), n("col"));
      case "draw": return this.drawForMana(side);
      case "place_extra": return this.placeExtra(side, n("index"), n("row"), n("col"));
      case "elegir": return this.chooseCard(side, n("index"), n("row"), n("col"));
      case "end_turn": return this.endTurn(side);
    }
    return "Acción desconocida.";
  }
  turnProblem(side: number) {
    if (this.s.winner >= 0) return "El combate terminó.";
    if (side !== this.s.current_side) return "No es tu turno.";
    return "";
  }
  spellTimingProblem(side: number, c: Card) {
    if (this.s.winner >= 0) return "El combate terminó.";
    if (c.ef === "mirar3" && side !== this.s.current_side) return `${c.n} solo se lanza en tu turno.`;
    if (side === this.s.current_side || c.t === CARD.QUICK_SPELL) return "";
    return "Las magias de reloj solo se activan en tu turno.";
  }
  sellCard(side: number, hi: number): string {
    const p = this.turnProblem(side);
    if (p) return p;
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en tu mano.";
    if (!this.canSell(side)) return `Ya vendiste ${cfg.max_sells_per_turn} cartas este turno.`;
    const id = pl.hand.splice(hi, 1)[0];
    pl.graveyard.push(id);
    pl.mana += cfg.mana_per_sold_card;
    pl.sells_this_turn += 1;
    pl.played_card_this_turn = true;
    this.log(`${this.name(side)} vende ${cardOf(id).n} (+${cfg.mana_per_sold_card} de maná).`);
    this.emit("sell", { side, amount: cfg.mana_per_sold_card });
    return "";
  }
  getDrawProblem(side: number) {
    const p = this.turnProblem(side);
    if (p) return p;
    const cost = cfg.draw_for_mana_cost;
    if (this.player(side).deck.length === 0) return "Tu mazo no tiene más cartas.";
    if (this.player(side).mana < cost) return `Robar una carta cuesta ${cost} de maná (tenés ${this.player(side).mana}).`;
    return "";
  }
  drawForMana(side: number): string {
    const p = this.getDrawProblem(side);
    if (p) return p;
    const cost = cfg.draw_for_mana_cost;
    this.player(side).mana -= cost;
    this.draw(side, 1, true);
    this.log(`${this.name(side)} roba una carta (-${cost} de maná).`);
    this.emit("draw", { side, amount: 1, cost });
    return "";
  }
  getMulliganProblem(side: number) {
    const p = this.turnProblem(side);
    if (p) return p;
    const pl = this.player(side);
    if (pl.mulligan_this_turn) return "Ya hiciste un Mulligan este turno (uno por turno).";
    if (pl.played_card_this_turn) return "El Mulligan solo se hace al comienzo del turno, antes de colocar o vender cartas.";
    if (pl.hand.length === 0) return "No tenés cartas en la mano.";
    return "";
  }
  mulligan(side: number): string {
    const p = this.getMulliganProblem(side);
    if (p) return p;
    const pl = this.player(side);
    const discarded = pl.hand.length;
    pl.graveyard.push(...pl.hand);
    pl.hand = [];
    this.draw(side, discarded, false);
    pl.mulligan_this_turn = true;
    this.log(`${this.name(side)} hace Mulligan: ${discarded} cartas al cementerio, ${pl.hand.length} nuevas.`);
    return "";
  }
  placeCharacter(side: number, hi: number, row: number, col: number): string {
    let p = this.turnProblem(side);
    if (!p) p = this.getPlaceProblem(side, hi, row, col);
    if (p) return p;
    const pl = this.player(side);
    const id = pl.hand.splice(hi, 1)[0];
    const c = cardOf(id);
    pl.mana -= c.c;
    pl.played_card_this_turn = true;
    if (c.ev) { this.evolve(this.getUnit(row, col)!, id); return ""; }
    this.spawnUnit(side, id, row, col, "coloca");
    return "";
  }
  /** Evolución: la carta nueva reemplaza a la base con sus valores completos (conserva lugar, equipo y lo hecho en el turno). */
  evolve(u: Unit, id: string) {
    const anterior = u.card;
    const c = cardOf(id);
    const vidaEquipo = u.equipment.reduce((t, e) => t + cardOf(e).h, 0);
    u.card = id;
    u.max_health = c.h + vidaEquipo;
    u.health = u.max_health;
    this.player(u.side).graveyard.push(anterior);
    this.log(`${this.name(u.side)}: ${cardOf(anterior).n} evoluciona a ${c.n}.`);
    this.emit("evolve", { side: u.side, row: u.row, col: u.col });
    this.onEnterKeywords(u);
    this.checkWinner();
  }
  spawnUnit(side: number, id: string, row: number, col: number, verbo: string): Unit {
    const c = cardOf(id);
    const u: Unit = {
      id: this.s.next_unit_id++, card: id, side, row, col, health: c.h, max_health: c.h,
      placed_turn: this.s.turn_number, attacked_this_turn: false, moved_this_turn: false, equipment: [],
      bonus_attack: 0, bonus_defense: 0, shield: 0, defense_penalty: 0, stunned_turn: -1, frozen_turn: -1,
      poison_turns: 0, burn_turns: 0, bleed_turns: 0, has_attacked: false, rooted_until: -1, trapped_until: -1,
      attack_penalty: 0, last_move_dir: [0, 0],
    };
    this.s.units[row][col] = u;
    const invasion = !isOwnField(side, row) ? " ¡invadiendo el campo enemigo!" : "";
    this.log(`${this.name(side)} ${verbo} ${c.n}${invasion}`);
    this.emit("place", { side, row, col });
    this.onEnterKeywords(u);
    this.onEnter(u);
    if (this.alive(u) && !isOwnField(side, row)) this.invasionTraps(u);
    this.checkWinner();
    return u;
  }
  onEnterKeywords(u: Unit) {
    const side = u.side;
    const rival = this.player(opponentOf(side));
    const nm = this.card(u).n;
    if (this.hasKw(u, "escudo")) {
      u.shield += kwValue("escudo");
      this.log(`${nm} levanta un escudo de ${kwValue("escudo")}.`);
    }
    if (this.hasKw(u, "robo")) {
      this.draw(side, kwValue("robo"), true);
      this.log(`${nm}: Robo, ${this.name(side)} toma ${kwValue("robo")} carta/s.`);
    }
    if (this.hasKw(u, "generacion_de_mana")) this.gainMana(side, kwValue("generacion_de_mana"), `${nm}: Generación de maná`);
    if (this.hasKw(u, "perdida_de_mana")) {
      const lost = Math.min(kwValue("perdida_de_mana"), rival.mana);
      rival.mana -= lost;
      this.log(`${nm}: Pérdida de maná, ${this.name(opponentOf(side))} pierde ${lost}.`);
    }
    if (this.hasKw(u, "absorcion_de_mana")) {
      const stolen = Math.min(kwValue("absorcion_de_mana"), rival.mana);
      rival.mana -= stolen;
      this.gainMana(side, stolen, `${nm}: Absorción de maná`);
    }
  }
  gainMana(side: number, amount: number, reason: string) {
    if (amount <= 0) return;
    this.player(side).mana += amount;
    this.log(`${reason} (+${amount} de maná).`);
    this.emit("mana", { side, amount });
  }
  getEquipProblem(side: number, hi: number, unitId: number): string {
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en la mano.";
    if (!isEquipment(cardOf(pl.hand[hi]))) return "Esa carta no es de equipamiento.";
    if (pl.mana < cfg.equipment_cost) return `Te falta maná (el equipamiento cuesta ${cfg.equipment_cost}).`;
    const u = this.getUnitById(unitId);
    if (!u || u.side !== side) return "El equipamiento se asigna a un personaje tuyo que esté en el campo.";
    if (u.equipment.length >= MAX_EQUIPMENT_PER_UNIT) return `${this.card(u).n} ya lleva un arma (máximo 1 por personaje).`;
    return "";
  }
  equip(side: number, hi: number, unitId: number): string {
    let p = this.turnProblem(side);
    if (!p) p = this.getEquipProblem(side, hi, unitId);
    if (p) return p;
    const pl = this.player(side);
    const itemId = pl.hand.splice(hi, 1)[0];
    const item = cardOf(itemId);
    const u = this.getUnitById(unitId)!;
    pl.mana -= cfg.equipment_cost;
    pl.played_card_this_turn = true;
    u.equipment.push(itemId);
    u.bonus_attack += item.a;
    u.bonus_defense += item.d;
    u.max_health += item.h;
    u.health += item.h;
    if (hasKeyword(item, "escudo")) u.shield += kwValue("escudo");
    const gains: string[] = [];
    const fmt = (x: number) => (x >= 0 ? `+${x}` : `${x}`);
    if (item.a !== 0) gains.push(`${fmt(item.a)} ataque`);
    if (item.h !== 0) gains.push(`${fmt(item.h)} vida`);
    if (item.d !== 0) gains.push(`${fmt(item.d)} defensa`);
    const detail = gains.length ? ": " + gains.join(", ") : " (sin valores cargados)";
    this.log(`${this.name(side)} equipa ${this.card(u).n} con ${item.n}${detail}.`);
    this.emit("equip", { side, row: u.row, col: u.col });
    return "";
  }
  castSpell(side: number, hi: number): string {
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en tu mano.";
    const id = pl.hand[hi];
    const c = cardOf(id);
    if (!isSpell(c)) return "Esa carta no es una magia.";
    const p = this.spellTimingProblem(side, c);
    if (p) return p;
    if (pl.mana < c.c) return `Te falta maná (${pl.mana} de ${c.c}).`;
    pl.hand.splice(hi, 1);
    if (side === this.s.current_side) pl.played_card_this_turn = true;
    pl.mana -= c.c;
    this.startSpell(side, id);
    return "";
  }
  setSpell(side: number, hi: number): string {
    const p = this.turnProblem(side);
    if (p) return p;
    const pl = this.player(side);
    if (hi < 0 || hi >= pl.hand.length) return "Esa carta no está en tu mano.";
    if (!isSpell(cardOf(pl.hand[hi]))) return "Solo las magias van al tablero de magias.";
    const slot = this.freeMagicSlot(side);
    if (slot < 0) return "El tablero de magias está lleno.";
    pl.magic_zone[slot] = pl.hand.splice(hi, 1)[0];
    pl.played_card_this_turn = true;
    this.log(`${this.name(side)} coloca una magia boca abajo.`);
    return "";
  }
  activateSpell(side: number, slot: number): string {
    const pl = this.player(side);
    if (slot < 0 || slot >= pl.magic_zone.length || pl.magic_zone[slot] === null) return "No hay una magia en ese espacio.";
    const id = pl.magic_zone[slot]!;
    const c = cardOf(id);
    const p = this.spellTimingProblem(side, c);
    if (p) return p;
    if (pl.mana < c.c) return `Te falta maná (${pl.mana} de ${c.c}).`;
    pl.magic_zone[slot] = null;
    pl.mana -= c.c;
    this.startSpell(side, id);
    return "";
  }
  moveUnit(side: number, unitId: number, row: number, col: number): string {
    const p = this.turnProblem(side);
    if (p) return p;
    const u = this.getUnitById(unitId);
    if (!u || u.side !== side) return "Esa carta no es tuya.";
    if (!this.getMoveTargets(u).some(([c, r]) => c === col && r === row)) {
      if (u.placed_turn === this.s.turn_number) return "Las cartas colocadas este turno no se mueven.";
      if (u.moved_this_turn) return "Esa carta ya se movió este turno.";
      return "No puede moverse a esa casilla.";
    }
    u.moved_this_turn = true;
    this.onLeave(u);
    if (this.getUnit(u.row, u.col) !== u) return "";
    u.last_move_dir = [col - u.col, row - u.row];
    this.s.units[u.row][u.col] = null;
    u.row = row;
    u.col = col;
    this.s.units[row][col] = u;
    this.log(`${this.name(side)} mueve ${this.card(u).n}.`);
    this.emit("move", { side, row, col });
    this.onEnter(u);
    this.bleed(u);
    this.checkWinner();
    return "";
  }
  attack(side: number, unitId: number, targetId = -1): string {
    let p = this.turnProblem(side);
    if (p) return p;
    const u = this.getUnitById(unitId);
    if (!u || u.side !== side) return "Esa carta no es tuya.";
    p = this.getAttackProblem(u);
    if (p) return p;
    let target: Unit | null = null;
    if (targetId >= 0) {
      target = this.getUnitById(targetId);
      if (!target || !this.getAttackTargets(u).includes(target))
        return "Solo podés atacar a una carta enemiga que esté al lado (también en diagonal).";
    } else if (!this.canAttackPlayer(u)) {
      return "Para atacar directo al rival, la carta tiene que estar en la última fila de su campo.";
    }
    u.attacked_this_turn = true;
    u.has_attacked = true;
    // Reforma 13/12/2026: trampas que responden a un ataque.
    const respuesta = this.attackTraps(u, target);
    if (respuesta.cancel || !this.alive(u)) {
      this.bleed(u);
      this.checkWinner();
      return "";
    }
    if (target && this.fx(target, "esquiva")) {
      this.removeFx(target, "esquiva");
      this.log(`${this.card(target).n} esquiva el ataque de ${this.card(u).n} (Velo de Escarcha).`);
      this.emit("attack_unit", { side, row: target.row, col: target.col, damage: 0, attacker_row: u.row, attacker_col: u.col, counter: 0, healed: 0, esquiva: true });
      this.bleed(u);
      return "";
    }
    let damage = this.effectiveAttack(u);
    if (respuesta.halve) damage = Math.ceil(damage / 2);
    const rival = this.player(opponentOf(side));
    this.arcaneDrain(u);
    if (!target) {
      rival.life = Math.max(0, rival.life - damage);
      this.log(`${this.card(u).n} ataca directo: ${damage} de daño (vida rival: ${rival.life}).`);
      this.emit("attack_player", { side, target_side: opponentOf(side), damage, row: u.row, col: u.col });
      this.bleed(u);
      this.checkWinner();
      return "";
    }
    const defense = this.hasKw(u, "perforacion") ? 0 : this.effectiveDefense(target);
    const teniaEscudo = !!this.fx(target, "escudo");
    const dealt = this.damage(target, Math.max(0, damage - defense), true);
    this.attackReactions(u, target, teniaEscudo);
    let text = `${this.card(u).n} ataca a ${this.card(target).n}: ${dealt} de daño`;
    let healed = 0;
    if (this.hasKw(u, "drenaje") && dealt > 0 && this.canHeal(u)) {
      healed = Math.min(u.max_health - u.health, dealt);
      u.health += healed;
      text += `, recupera ${healed}`;
    }
    let counter = 0;
    if (this.card(target).a > 0) {
      counter = this.damage(u, Math.max(0, this.effectiveAttack(target) - this.effectiveDefense(u)), true);
      text += `; recibe ${counter} de contraataque`;
    }
    if (this.hasKw(target, "represalia")) {
      const back = this.damage(u, kwValue("represalia"), false);
      counter += back;
      text += ` y ${back} de Represalia`;
    }
    this.log(text + ".");
    this.emit("attack_unit", { side, row: target.row, col: target.col, damage: dealt,
      attacker_row: u.row, attacker_col: u.col, counter, healed });
    if (target.health > 0) this.applyHitEffects(u, target, dealt);
    if (target.health <= 0) this.destroy(target, side, u);
    this.bleed(u);
    if (u.health <= 0) this.destroy(u, target.side, target.health > 0 ? target : null);
    return "";
  }
  damage(u: Unit, amount: number, fromAttack: boolean): number {
    if (amount <= 0 || this.isInvulnerable(u)) return 0;
    if (fromAttack) {
      if (this.hasKw(u, "proteccion")) amount -= kwValue("proteccion");
      for (const ally of this.adjacentUnits(u, true)) {
        if (this.hasKw(ally, "guardia_real")) {
          amount -= kwValue("guardia_real");
          break;
        }
      }
    } else if (this.hasKw(u, "resistencia")) amount = Math.ceil(amount / 2);
    if (fromAttack && amount > 0) {
      const red = this.attackReduction(u);
      if (red > 0) amount = Math.ceil((amount * (100 - red)) / 100);
    }
    amount = Math.max(0, amount);
    const temp = this.fx(u, "escudo");
    if (temp && temp.v > 0 && amount > 0) {
      const absorbed = Math.min(temp.v, amount);
      temp.v -= absorbed;
      amount -= absorbed;
      this.log(`El escudo de ${this.card(u).n} absorbe ${absorbed}${temp.v <= 0 ? " y se rompe" : ""}.`);
      if (temp.v <= 0) this.removeFx(u, "escudo");
    }
    if (u.shield > 0 && amount > 0) {
      const absorbed = Math.min(u.shield, amount);
      u.shield -= absorbed;
      amount -= absorbed;
      this.log(`El escudo de ${this.card(u).n} absorbe ${absorbed}.`);
    }
    u.health -= amount;
    return amount;
  }
  applyHitEffects(attacker: Unit, target: Unit, dealt: number) {
    const nm = this.card(target).n;
    if (this.hasKw(attacker, "ejecucion") && target.health * 100 <= target.max_health * kwValue("ejecucion")) {
      target.health = 0;
      this.log(`${this.card(attacker).n} ejecuta a ${nm}.`);
      return;
    }
    if (this.hasKw(target, "inmunidad")) return;
    if (this.hasKw(attacker, "veneno")) { target.poison_turns = 3; this.log(`${nm} queda envenenada.`); }
    if (this.hasKw(attacker, "quemadura")) { target.burn_turns = 2; this.log(`${nm} se prende fuego.`); }
    if (this.hasKw(attacker, "sangrado")) { target.bleed_turns = 3; this.log(`${nm} empieza a sangrar.`); }
    if (this.hasKw(attacker, "aturdimiento")) { target.stunned_turn = this.s.turn_number + 1; this.log(`${nm} queda aturdida.`); }
    if (this.hasKw(attacker, "congelacion")) { target.frozen_turn = this.s.turn_number + 1; this.log(`${nm} queda congelada.`); }
    if (this.hasKw(attacker, "desgarramiento") && dealt > 0) {
      target.defense_penalty += kwValue("desgarramiento");
      this.log(`${nm} pierde ${kwValue("desgarramiento")} de defensa.`);
    }
  }
  arcaneDrain(u: Unit) {
    if (!this.hasKw(u, "drenaje_arcano")) return;
    const rival = this.player(opponentOf(u.side));
    const lost = Math.min(kwValue("drenaje_arcano"), rival.mana);
    rival.mana -= lost;
    this.log(`${this.card(u).n}: Drenaje arcano, el rival pierde ${lost} de maná.`);
  }
  bleed(u: Unit) {
    if (u.bleed_turns <= 0 || this.getUnit(u.row, u.col) !== u) return;
    this.statusDamage(u, kwValue("sangrado"), "Sangrado");
  }
  statusDamage(u: Unit, amount: number, source: string, killerSide = -1) {
    const lost = this.damage(u, amount, false);
    this.log(`${this.card(u).n} pierde ${lost} de vida por ${source}.`);
    if (lost > 0) this.emit("terrain_damage", { side: u.side, row: u.row, col: u.col, damage: lost });
    if (u.health <= 0) this.destroy(u, killerSide);
  }
  endTurn(side: number): string {
    const p = this.turnProblem(side);
    if (p) return p;
    this.choiceToHand(side);
    for (const u of this.getUnits(side)) {
      this.onTurnEnd(u);
      if (this.getUnit(u.row, u.col) !== u) continue;
      const burn = this.s.terrain_owner?.[u.row]?.[u.col] === u.side ? 0 : terrainBurn(this.terrain(u.row, u.col));
      if (burn > 0) {
        const loss = Math.max(1, gdRound((u.max_health * burn) / 100));
        this.statusDamage(u, loss, terrainName(this.terrain(u.row, u.col)));
      }
      if (u.burn_turns > 0 && this.getUnit(u.row, u.col) === u) {
        u.burn_turns -= 1;
        this.statusDamage(u, kwValue("quemadura"), "Quemadura");
      }
      if (u.bleed_turns > 0) u.bleed_turns -= 1;
    }
    this.s.current_side = opponentOf(side);
    this.beginTurn(false);
    return "";
  }

  // ===========================================================================
  // Interno
  // ===========================================================================
  beginTurn(first: boolean) {
    this.s.turn_number += 1;
    this.s.turn_started = Date.now();
    const pl = this.player(this.s.current_side);
    pl.turns_taken += 1;
    pl.sells_this_turn = 0;
    pl.played_card_this_turn = false;
    pl.mulligan_this_turn = false;
    pl.magia_turno = false;
    pl.trampa_turno = false;
    const manaBefore = pl.mana;
    pl.mana += cfg.mana_per_turn;
    if (!first || cfg.draw_on_first_turn) this.draw(this.s.current_side, cfg.draw_per_turn, true);
    this.expireGrimoire();
    for (const u of this.getUnits()) this.expireFx(u);
    this.returnBanished(this.s.current_side);
    for (const u of this.getUnits(this.s.current_side)) {
      u.attacked_this_turn = false;
      u.moved_this_turn = false;
      this.turnStartKeywords(u, manaBefore);
      if (this.getUnit(u.row, u.col) === u) this.onTurnStart(u);
    }
    const still: Player["timed"] = [];
    for (const e of pl.timed) {
      if (e.trigger <= pl.turns_taken) this.resolveSpell(this.s.current_side, e.card);
      else still.push(e);
    }
    pl.timed = still;
    this.log(`— Turno ${this.s.turn_number}: ${this.name(this.s.current_side)} (+${cfg.mana_per_turn} de maná) —`);
    this.emit("turn", { side: this.s.current_side, turn: this.s.turn_number });
  }
  draw(side: number, amount: number, announce: boolean) {
    const pl = this.player(side);
    for (let i = 0; i < amount; i++) {
      if (pl.deck.length === 0) {
        if (announce) this.log(`${this.name(side)} no tiene más cartas en el mazo.`);
        break;
      }
      pl.hand.push(pl.deck.pop()!);
    }
  }
  startSpell(side: number, id: string) {
    const c = cardOf(id);
    if (c.t === CARD.TIMED_SPELL) {
      const pl = this.player(side);
      pl.timed.push({ card: id, trigger: pl.turns_taken + c.tt });
      this.log(`${this.name(side)} prepara ${c.n} (se activa en ${c.tt} turno/s).`);
    } else this.resolveSpell(side, id);
  }
  turnStartKeywords(u: Unit, manaBefore: number) {
    if (this.getUnit(u.row, u.col) !== u) return;
    if (this.fx(u, "sepultado")) return;   // Sepulcro de Hielo: sus habilidades al empezar el turno no actúan
    if (this.hasKw(u, "regeneracion") && u.health < u.max_health && this.canHeal(u)) {
      const heal = Math.min(kwValue("regeneracion"), u.max_health - u.health);
      u.health += heal;
      this.log(`${this.card(u).n} regenera ${heal} de vida.`);
      this.emit("terrain_heal", { side: u.side, row: u.row, col: u.col, amount: heal });
    }
    if (this.hasKw(u, "interes") && manaBefore >= 4) this.gainMana(u.side, kwValue("interes"), `${this.card(u).n}: Interés`);
    if (u.poison_turns > 0) {
      u.poison_turns -= 1;
      this.statusDamage(u, kwValue("veneno"), "Veneno");
    }
  }
  resolveSpell(side: number, id: string) {
    const c = cardOf(id);
    const pl = this.player(side);
    const rival = this.player(opponentOf(side));
    const value = c.v;
    const effects: string[] = [];
    if (c.ef === "mirar3") { this.lookAndChoose(side, id, 3); return; }
    for (const k of c.k) {
      switch (k) {
        case "robo": this.draw(side, value, true); effects.push(`roba ${value}`); break;
        case "generacion_de_mana": pl.mana += value; effects.push(`+${value} de maná`); break;
        case "perdida_de_mana": rival.mana = Math.max(0, rival.mana - value); effects.push(`el rival pierde ${value} de maná`); break;
        case "absorcion_de_mana": {
          const stolen = Math.min(value, rival.mana);
          rival.mana -= stolen;
          pl.mana += stolen;
          effects.push(`absorbe ${stolen} de maná`);
          break;
        }
        default: effects.push(`${kwName(k)} (efecto pendiente)`);
      }
    }
    pl.graveyard.push(id);
    const detail = effects.length ? ": " + effects.join(", ") : " (sin efectos)";
    this.log(`${this.name(side)} activa ${c.n}${detail}.`);
    this.emit("spell", { side, name: c.n });
  }
  destroy(u: Unit, killerSide: number, killer: Unit | null = null) {
    if (this.getUnit(u.row, u.col) !== u) return;
    const lastBreath = this.hasKw(u, "ultimo_aliento");
    const neighbors = this.adjacentUnits(u, false);
    this.s.units[u.row][u.col] = null;
    this.emit("destroy", { side: u.side, row: u.row, col: u.col });
    this.sendToGraveyard(u.card, u.side, killerSide);
    this.deathTraps(u);
    for (const item of u.equipment) this.sendToGraveyard(item, u.side, killerSide);
    u.equipment = [];
    for (const ally of this.getUnits(u.side)) {
      if (this.hasKw(ally, "venganza")) {
        ally.bonus_attack += kwValue("venganza");
        this.log(`${this.card(ally).n}: Venganza, +${kwValue("venganza")} de ataque.`);
      }
    }
    if (killer && this.getUnit(killer.row, killer.col) === killer && killer.side !== u.side) {
      if (this.hasKw(killer, "recompensa")) this.gainMana(killer.side, kwValue("recompensa"), `${this.card(killer).n}: Recompensa`);
      if (this.hasKw(killer, "saciedad") && killer.health < killer.max_health && this.canHeal(killer)) {
        const heal = Math.min(kwValue("saciedad"), killer.max_health - killer.health);
        killer.health += heal;
        this.log(`${this.card(killer).n}: Saciedad, recupera ${heal}.`);
      }
      if (this.hasKw(killer, "absorcion")) {
        killer.bonus_attack += kwValue("absorcion");
        this.log(`${this.card(killer).n}: Absorción, +${kwValue("absorcion")} de ataque.`);
      }
    }
    if (lastBreath) {
      this.log(`${this.card(u).n}: Último aliento.`);
      for (const e of neighbors) if (this.getUnit(e.row, e.col) === e) this.statusDamage(e, kwValue("ultimo_aliento"), "Último aliento", u.side);
    }
  }
  sendToGraveyard(id: string, owner: number, killerSide: number) {
    if (cardOf(id).tk) {
      this.log(`${cardOf(id).n} desaparece del campo.`);   // los tokens no van al cementerio
    } else {
      this.player(owner).graveyard.push(id);
      this.log(`${cardOf(id).n} es destruida.`);
    }
    if (killerSide >= 0 && killerSide !== owner) {
      this.player(killerSide).mana += cfg.mana_per_kill;
      this.log(`${this.name(killerSide)} gana ${cfg.mana_per_kill} de maná.`);
      this.emit("mana", { side: killerSide, amount: cfg.mana_per_kill });
    }
  }
  /** Sin cartas en el mazo y sin cartas suyas en el campo (personajes, trampas
   *  escondidas o personajes desterrados que van a volver). */
  sinCartas(side: number) {
    return this.player(side).deck.length === 0 && this.getUnits(side).length === 0
      && this.countTraps(side) === 0 && !this.s.banished.some((b) => b.side === side);
  }
  checkWinner() {
    if (this.s.winner >= 0) return;
    for (const p of this.s.players) {
      if (p.life <= 0) {
        this.s.winner = opponentOf(p.side);
        this.log(`¡${this.name(this.s.winner)} gana el combate!`);
        return;
      }
    }
    // Regla: sin mazo y sin cartas en el campo, pierde. Si les pasa a los dos a la
    // vez, pierde el jugador del turno actual.
    const orden = [this.s.current_side, opponentOf(this.s.current_side)];
    for (const side of orden) {
      if (this.sinCartas(side)) {
        this.s.winner = opponentOf(side);
        this.log(`${this.name(side)} se quedó sin cartas en el mazo y en el campo.`);
        this.log(`¡${this.name(this.s.winner)} gana el combate!`);
        return;
      }
    }
  }
  log(text: string) {
    this.logs.push(text);
    this.s.log.push(text);
    if (this.s.log.length > 200) this.s.log.splice(0, this.s.log.length - 200);
  }
  emit(kind: string, data: Record<string, unknown>) {
    this.events.push({ kind, data });
  }

  // ===========================================================================
  // GRIMORIO (grimoire_effects.gd)
  // ===========================================================================
  areaCells(area: string, row: number, col: number): [number, number][] {
    const cells: [number, number][] = [];
    switch (area) {
      case "cruz": for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([col + dx, row + dy]); break;
      case "3x3": for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1]) cells.push([col + dc, row + dr]); break;
      case "fila3": for (const dc of [-1, 0, 1]) cells.push([col + dc, row]); break;
      case "columna": for (let r = 0; r < ROWS; r++) cells.push([col, r]); break;
      default: cells.push([col, row]);
    }
    return cells.filter(([c, r]) => inBounds(r, c));
  }
  neighbors8(row: number, col: number): [number, number][] {
    const cells: [number, number][] = [];
    for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1])
      if ((dr !== 0 || dc !== 0) && inBounds(row + dr, col + dc)) cells.push([col + dc, row + dr]);
    return cells;
  }
  addFeature(row: number, col: number, kind: string, side: number, rounds: number, value = 0) {
    const list = this.features(row, col);
    for (let i = list.length - 1; i >= 0; i--) if (list[i].kind === kind) list.splice(i, 1);
    list.push({ kind, side, until: rounds > 0 ? this.roundLimit(rounds) : -1, value });
  }
  findFeature(row: number, col: number, kind: string): Feature | null {
    return this.features(row, col).find((f) => f.kind === kind) ?? null;
  }
  removeFeature(row: number, col: number, f: Feature) {
    const list = this.features(row, col);
    const i = list.indexOf(f);
    if (i >= 0) list.splice(i, 1);
  }
  isBlocked(row: number, col: number) {
    return this.features(row, col).some((f) => BLOCKING.includes(f.kind));
  }
  isFree(row: number, col: number) {
    return inBounds(row, col) && this.getUnit(row, col) === null && !this.isBlocked(row, col);
  }
  featureAttackPercent(u: Unit) {
    let percent = 0;
    for (const f of this.features(u.row, u.col)) {
      if (f.kind === "tormenta" && f.side !== u.side) percent -= f.value;
    }
    return percent;
  }
  /** % menos de daño de ataques: Cenizas del Cataclismo (zona) y Bóveda de Granito (muralla al lado). */
  attackReduction(u: Unit) {
    let red = 0;
    const ash = this.findFeature(u.row, u.col, "cenizas");
    if (ash && ash.side === u.side) red = Math.max(red, ash.value);
    for (const [c, r] of this.neighbors8(u.row, u.col)) {
      const wall = this.findFeature(r, c, "muralla");
      if (wall && wall.side === u.side && wall.value > 0) { red = Math.max(red, wall.value); break; }
    }
    return Math.min(red, 60);
  }
  /** Protegida de las magias del rival (Cenizas del Cataclismo). */
  magicShielded(u: Unit, caster: number) {
    const ash = this.findFeature(u.row, u.col, "cenizas");
    return !!ash && ash.side === u.side && u.side !== caster;
  }
  /** Llama Subterránea y Maldición del Permafrost: el rival no invoca ni esconde trampas ahí. */
  cellSealedFor(side: number, row: number, col: number): string {
    for (const f of this.features(row, col)) {
      if (f.side === side) continue;
      if (f.kind === "fuego") return "Esa casilla está en llamas: no podés usarla.";
      if (f.kind === "sellado") return "Esa casilla está sellada por el hielo: no podés usarla.";
    }
    return "";
  }
  featureDefenseBonus(u: Unit) {
    let bonus = 0;
    for (const f of this.features(u.row, u.col)) if (f.kind === "cristal" && f.side === u.side) bonus += f.value;
    return bonus;
  }
  expireFeatures(row: number, col: number) {
    const list = this.features(row, col);
    for (const f of [...list]) {
      if (f.until >= 0 && this.s.turn_number > f.until) {
        this.removeFeature(row, col, f);
        this.log(`${FEATURE_NAMES[f.kind] ?? f.kind} desaparece.`);
      }
    }
  }
  alive(u: Unit | null): u is Unit {
    return !!u && u.health > 0 && this.getUnit(u.row, u.col) === u;
  }
  onEnter(u: Unit, chain = 0) {
    if (!this.alive(u)) return;
    const row = u.row, col = u.col;
    for (const f of [...this.features(row, col)]) {
      if (!this.alive(u) || u.row !== row || u.col !== col) return;
      const enemy = f.side !== u.side;
      switch (f.kind) {
        case "raices":
          if (enemy) { this.removeFeature(row, col, f); this.root(u, f.value, "Raíces"); }
          break;
        case "pozo": case "arena_movediza":
          if (enemy) { this.removeFeature(row, col, f); this.trapUnit(u, f.value, FEATURE_NAMES[f.kind]); }
          break;
        case "lodazal": case "nieve_profunda":
          if (enemy) this.root(u, f.value, FEATURE_NAMES[f.kind]);
          break;
        case "espinas":
          if (enemy) this.effectDamage(u, f.value, "Espinas", f.side);
          break;
        case "resbaladizo":
          if (enemy && chain < MAX_CHAIN && (u.last_move_dir[0] !== 0 || u.last_move_dir[1] !== 0)) {
            const nc = col + u.last_move_dir[0], nr = row + u.last_move_dir[1];
            if (this.isFree(nr, nc)) {
              this.log(`${this.card(u).n} se desliza sobre el hielo.`);
              this.relocate(u, nr, nc, chain + 1);
              return;
            }
          }
          break;
      }
    }
    if (!this.alive(u) || u.row !== row || u.col !== col) return;
    this.stepTraps(u, chain);
  }
  onLeave(u: Unit) {
    const trap = this.getTrap(u.row, u.col);
    if (!trap || trap.side === u.side || !this.trapArmed(trap)) return;
    if (gLogic(trap.card) === "espinas_pantano" && trap.stepped) {
      this.removeFx(u, "defmenos");
      this.triggerTrap(u.row, u.col, u, 0);
    }
  }

  // ----- Disparadores de trampas (reforma 13/12/2026) -----
  trapArmed(t: Trap) {
    return !t.activada && (t.puesta === undefined || t.puesta < this.s.turn_number);
  }
  /** Trampas enemigas de `side` habilitadas que cumplen `cond`, en orden fijo. */
  armedTraps(enemyOf: number, cond: string): [number, number, Trap][] {
    const out: [number, number, Trap][] = [];
    const rows = [...Array(ROWS).keys()];
    if (enemyOf === 1) rows.reverse();   // de la fila más cercana al rival a la más lejana
    for (const r of rows) for (let c = 0; c < COLS; c++) {
      const t = this.s.traps[r][c];
      if (t && t.side !== enemyOf && this.trapArmed(t) && (TRAMPA_CONDICION[gLogic(t.card)] ?? "pisar") === cond) out.push([r, c, t]);
    }
    return out;
  }
  stepTraps(u: Unit, chain: number) {
    const row = u.row, col = u.col;
    const near = (r: number, c: number) => Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1;
    const forwardMove = u.last_move_dir[1] === forward(u.side) && u.last_move_dir[0] === 0;
    // Salir: Espinas del Pantano queda marcada al pisarla.
    const own = this.getTrap(row, col);
    if (own && own.side !== u.side && this.trapArmed(own) && gLogic(own.card) === "espinas_pantano" && !own.stepped) {
      own.stepped = true;
      this.addFx(u, "defmenos", gValue(own.card, "defensa", 20), this.s.turn_number + 40);
      this.log(`${this.card(u).n} pisa un suelo pantanoso: −${gValue(own.card, "defensa", 20)} de defensa.`);
    }
    const lista: [number, number, Trap][] = [
      ...this.armedTraps(u.side, "pisar").filter(([r, c]) => r === row && c === col),
      ...this.armedTraps(u.side, "cerca").filter(([r, c]) => near(r, c)),
      ...(forwardMove ? this.armedTraps(u.side, "avance").filter(([r, c]) => near(r, c)) : []),
      ...this.armedTraps(u.side, "fila").filter(([r]) => r === row),
    ];
    for (const [r, c, t] of lista) {
      if (!this.alive(u) || u.row !== row || u.col !== col) return;
      if (this.getTrap(r, c) !== t || !this.trapArmed(t)) continue;
      this.triggerTrap(r, c, u, chain);
    }
  }
  /** Defensa y ataque directo. Devuelve si el ataque se anula o hace la mitad de daño. */
  attackTraps(attacker: Unit, target: Unit | null): { cancel: boolean; halve: boolean } {
    const res = { cancel: false, halve: false };
    if (!target) {
      for (const [r, c, t] of this.armedTraps(attacker.side, "directo")) {
        if (!this.alive(attacker) || this.getTrap(r, c) !== t) continue;
        this.triggerTrap(r, c, attacker, 0);
        res.cancel = true;
        return res;
      }
      return res;
    }
    const near = (r: number, c: number) => Math.abs(r - target.row) <= 1 && Math.abs(c - target.col) <= 1;
    for (const [r, c, t] of this.armedTraps(attacker.side, "defensa").filter(([r, c]) => near(r, c))) {
      if (!this.alive(attacker) || !this.alive(target) || this.getTrap(r, c) !== t) continue;
      const logic = gLogic(t.card);
      this.triggerTrap(r, c, attacker, 0, target);
      if (logic === "destierro") { res.cancel = true; return res; }
      if (logic === "raices_trampa") res.halve = true;
    }
    return res;
  }
  /** Lo que hacen las magias defensivas de la criatura atacada. */
  attackReactions(attacker: Unit, target: Unit, teniaEscudo: boolean) {
    if (!this.alive(attacker)) return;
    const nm = this.card(target).n;
    const magma = this.fx(target, "magma");
    if (magma) this.statusDamage(attacker, magma.v, `la lava de ${nm}`, target.side);
    if (!this.alive(attacker)) return;
    const esp = this.fx(target, "espinas");
    if (esp) {
      this.statusDamage(attacker, esp.v, `las espinas de ${nm}`, target.side);
      if (this.alive(attacker) && !this.hasKw(attacker, "inmunidad")) attacker.bleed_turns = Math.max(attacker.bleed_turns, 1);
    }
    if (!this.alive(attacker)) return;
    const esq = this.fx(target, "esquirlas");
    if (esq && teniaEscudo && !this.fx(target, "escudo")) {
      this.removeFx(target, "esquirlas");
      this.statusDamage(attacker, esq.v, `las esquirlas del cristal de ${nm}`, target.side);
    }
    if (!this.alive(attacker)) return;
    if (this.fx(target, "raiz")) {
      this.removeFx(target, "raiz");
      this.root(attacker, 1, "Raíces del Viejo Mundo");
    }
  }
  /** Invasión: el rival invoca en tu campo. */
  invasionTraps(u: Unit) {
    const row = u.row, col = u.col;
    for (const [r, c, t] of this.armedTraps(u.side, "invasion")) {
      if (!this.alive(u)) return;
      if (this.getTrap(r, c) !== t) continue;
      const logic = gLogic(t.card);
      const ok = logic === "emboscada" ? c === col : Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1;
      if (ok) this.triggerTrap(r, c, u, 0);
    }
  }
  /** Baja: muere una criatura del dueño de la trampa en su zona 3x3. */
  deathTraps(u: Unit) {
    for (const [r, c, t] of this.armedTraps(opponentOf(u.side), "baja")) {
      if (t.side !== u.side || this.getTrap(r, c) !== t) continue;
      if (Math.abs(r - u.row) > 1 || Math.abs(c - u.col) > 1) continue;
      this.triggerTrap(r, c, u, 0);
    }
  }
  relocate(u: Unit, row: number, col: number, chain = 0): boolean {
    if (!this.alive(u) || !this.isFree(row, col)) return false;
    if (this.fx(u, "anclada") && this._dueno >= 0 && this._dueno !== u.side) {
      this.log(`${this.card(u).n} está anclada: no se mueve.`);
      return false;
    }
    this.onLeave(u);
    if (!this.alive(u)) return false;
    u.last_move_dir = [sign(col - u.col), sign(row - u.row)];
    this.moveUnitRaw(u, row, col);
    this.emit("move", { side: u.side, row, col });
    this.onEnter(u, chain);
    return true;
  }
  pushBack(u: Unit, chain = 0) {
    return this.relocate(u, u.row - forward(u.side), u.col, chain);
  }
  randomFreeCell(onlySide = -1): [number, number] {
    const options: [number, number][] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (onlySide >= 0 && !isOwnField(onlySide, r)) continue;
      if (this.isFree(r, c)) options.push([c, r]);
    }
    if (!options.length) return [-1, -1];
    return options[this.randomInt(0, options.length - 1)];
  }
  root(u: Unit, turns: number, source: string) {
    if (turns <= 0 || !this.alive(u)) return;
    u.rooted_until = Math.max(u.rooted_until, this.ownerTurnLimit(u.side, turns));
    this.log(`${this.card(u).n} queda inmovilizada (${source}).`);
  }
  trapUnit(u: Unit, turns: number, source: string) {
    if (turns <= 0 || !this.alive(u)) return;
    u.trapped_until = Math.max(u.trapped_until, this.ownerTurnLimit(u.side, turns));
    this.log(`${this.card(u).n} queda atrapada (${source}): no se mueve ni ataca.`);
  }
  freeze(u: Unit, turns: number, source: string) {
    if (turns <= 0 || !this.alive(u)) return;
    if (this.hasKw(u, "inmunidad")) { this.log(`${this.card(u).n} es inmune a la congelación.`); return; }
    u.frozen_turn = Math.max(u.frozen_turn, this.ownerTurnLimit(u.side, turns));
    u.rooted_until = Math.max(u.rooted_until, u.frozen_turn);
    this.log(`${this.card(u).n} queda congelada (${source}).`);
  }
  stun(u: Unit, turns: number, source: string) {
    if (turns <= 0 || !this.alive(u) || this.hasKw(u, "inmunidad")) return;
    u.stunned_turn = Math.max(u.stunned_turn, this.ownerTurnLimit(u.side, turns));
    this.log(`${this.card(u).n} queda aturdida (${source}).`);
  }
  onTurnStart(u: Unit) {
    for (const f of [...this.features(u.row, u.col)]) {
      if (!this.alive(u)) return;
      const enemy = f.side !== u.side;
      switch (f.kind) {
        case "lento":
          if (!enemy) break;
          u.rooted_until = Math.max(u.rooted_until, this.s.turn_number);
          this.log(`${this.card(u).n} está hundida en el barro: no puede moverse este turno.`);
          break;
        case "fango_corrupto":
          if (enemy) this.effectDamage(u, f.value, "Fango corrupto", f.side);
          break;
        case "corrosivo":
          if (enemy) { u.defense_penalty += f.value; this.log(`${this.card(u).n} pierde ${f.value} de defensa (Fango corrosivo).`); }
          break;
      }
    }
    if (!this.alive(u)) return;
    const mal = this.fx(u, "maldicion");
    if (mal && mal.v < 90) { mal.v = Math.min(90, mal.v + 30); this.log(`${this.card(u).n} sufre la maldición: −${mal.v} de ataque.`); }
    const cor = this.fx(u, "corrosion");
    if (cor && cor.v < 75) { cor.v = Math.min(75, cor.v + 25); this.log(`${this.card(u).n} se corroe: −${cor.v} de defensa.`); }
    const corr = this.fx(u, "corrupcion");
    if (corr) this.effectDamage(u, corr.v, "Descomposición del Suelo");
    if (!this.alive(u)) return;
    const hund = this.fx(u, "hundido");
    if (hund && this.terrain(u.row, u.col) === "fango") this.effectDamage(u, hund.v, "Furia de las Profundidades");
  }
  onTurnEnd(u: Unit) {
    const fire = this.findFeature(u.row, u.col, "fuego");
    if (fire && fire.side !== u.side && this.alive(u)) this.effectDamage(u, fire.value, "Fuego", fire.side);
  }
  setTerrain(row: number, col: number, terrainId: string, rounds = 0) {
    if (!inBounds(row, col) || this.terrain(row, col) === terrainId) return;
    if (!(DATOS.terrenos as Record<string, unknown>)[terrainId]) return;
    this.replaceTerrain(row, col, terrainId, rounds);
    this.emit("terrain", { row, col, terrain: terrainId });
    this.checkTrapCompatibility(row, col);
  }
  checkTrapCompatibility(row: number, col: number) {
    const trap = this.getTrap(row, col);
    if (!trap) return;
    if (gTerrains(trap.card).includes(this.terrain(row, col))) return;
    this.removeTrap(row, col);
    this.player(trap.side).graveyard.push(trap.card);
    this.log(`Una trampa de ${this.name(trap.side)} queda inutilizada por el cambio de suelo.`);
  }
  magicTargetProblem(id: string, row: number, col: number, choice = "", side = -1): string {
    if (!inBounds(row, col)) return "Elegí una casilla del campo.";
    const c = cardOf(id);
    const logic = gLogic(id);
    if (!logic) return `${c.n} no tiene efecto cargado en el Grimorio.`;
    if (!gTerrains(id).includes(this.terrain(row, col))) return `${c.n} se lanza sobre ${terrainListText(id)}.`;
    const u = this.getUnit(row, col);
    const caster = side >= 0 ? side : this.s.current_side;
    const objetivo = MAGIA_OBJETIVO[logic] ?? "zona";
    if (objetivo === "aliada" && (!u || u.side !== caster)) return `${c.n} se lanza sobre una criatura tuya.`;
    if (objetivo === "enemiga" && (!u || u.side === caster)) return `${c.n} se lanza sobre una criatura enemiga.`;
    if (objetivo === "criatura" && !u) return `${c.n} se lanza sobre una criatura.`;
    if (u && u.side !== caster && objetivo !== "zona" && this.magicShielded(u, caster))
      return `${this.card(u).n} está protegida por las Cenizas: tus magias no la alcanzan.`;
    switch (logic) {
      case "muralla": {
        if (u || this.getTrap(row, col) !== null || this.isBlocked(row, col)) return "La muralla se levanta en una casilla vacía.";
        if (!isOwnField(caster, row)) return "La muralla se levanta en tu campo.";
        if (!this.neighbors8(row, col).some(([cc, rr]) => this.getUnit(rr, cc)?.side === caster))
          return "La muralla tiene que quedar al lado de una criatura tuya.";
        break;
      }
      case "terremoto":
        if (this.getUnits(caster).length < 2) return "Terremoto Colosal requiere 2 o más criaturas tuyas en el campo.";
        break;
      case "pozo":
        if (this.terrain(row, col) !== "fango") return "Furia de las Profundidades se lanza sobre un enemigo que esté en Fango.";
        break;
      case "dunas": {
        if (!DIRECCIONES.includes(choice)) return "Elegí hacia dónde mover la criatura.";
        const [nr, nc] = this.dunesTarget(caster, row, col, choice);
        if (!this.isFree(nr, nc)) return "No hay lugar en esa dirección.";
        if (u && u.side !== caster && this.fx(u, "anclada")) return `${this.card(u).n} está anclada: no se puede mover.`;
        break;
      }
      case "geiser":
        if (!this.isFree(row - forward(caster), col)) return "Detrás de esa criatura no hay una casilla libre para el géiser.";
        break;
      case "dominio":
        if (choice && !CHOOSABLE_TERRAINS.includes(choice)) return "Elegí un suelo válido.";
        break;
    }
    return "";
  }
  /** Destino de Dominio de las Dunas según la dirección vista por quien la lanza. */
  dunesTarget(side: number, row: number, col: number, dir: string): [number, number] {
    const f = forward(side);
    switch (dir) {
      case "adelante": return [row + f, col];
      case "atras": return [row - f, col];
      case "izquierda": return [row, col - f];
      default: return [row, col + f];
    }
  }
  resolveMagic(side: number, id: string, row: number, col: number, choice = "") {
    const prev = this._dueno;
    this._dueno = side;
    try { this.resolveMagicInner(side, id, row, col, choice); } finally { this._dueno = prev; }
  }
  resolveMagicInner(side: number, id: string, row: number, col: number, choice = "") {
    const logic = gLogic(id);
    const cells = this.areaCells(gArea(id), row, col);
    const rounds = gDuration(id);
    const dmg = gValue(id, "dano");
    const turns = gValue(id, "turnos", 1);
    const terrains = gTerrains(id);
    const enCasilla = this.getUnit(row, col);
    const target = enCasilla && enCasilla.side !== side ? enCasilla : null;
    const ally = enCasilla && enCasilla.side === side ? enCasilla : null;
    const name = cardOf(id).n;
    const tid = (r: number, c: number) => this.terrain(r, c);
    const enemyIn = (r: number, c: number) => {
      const u = this.getUnit(r, c);
      return u && u.side !== side && !this.magicShielded(u, side) ? u : null;
    };
    const allyIn = (r: number, c: number) => {
      const u = this.getUnit(r, c);
      return u && u.side === side ? u : null;
    };
    const rr = (n: number) => this.roundLimit(n);
    // Espejo de Escarcha: anula la magia que alcance su casilla o a una criatura suya de al lado.
    const alcance: [number, number][] = [...cells];
    if (!alcance.some(([c, r]) => c === col && r === row)) alcance.push([col, row]);
    for (const [c, r] of alcance) {
      const candidatos: [number, number][] = [[c, r], ...this.neighbors8(r, c)];
      for (const [tc, tr] of candidatos) {
        const trap = this.getTrap(tr, tc);
        if (!trap || trap.side === side || !this.trapArmed(trap) || gLogic(trap.card) !== "espejo") continue;
        const propia = this.getUnit(r, c);
        if ((tc === c && tr === r) || (propia && propia.side === trap.side)) {
          this.reflect(side, id, [tc, tr], trap);
          return;
        }
      }
    }
    switch (logic) {
      // ---------------- TIERRA ----------------
      case "erupcion":
        this.setTerrain(row, col, "volcanico");
        if (target) this.spellDamage(side, target, dmg, name);
        else if (ally) {
          this.addFx(ally, "escudo", gValue(id, "escudo", 120), this.rivalTurns(side, 2));
          this.addFx(ally, "magma", gValue(id, "reflejo", 40), this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} se cubre de lava endurecida: escudo de ${gValue(id, "escudo", 120)}.`);
        }
        break;
      case "raices":
        if (ally) {
          this.addFx(ally, "def", gValue(id, "defensa", 40), this.rivalTurns(side, 2));
          this.addFx(ally, "anclada", 1, this.rivalTurns(side, 2));
          this.addFx(ally, "raiz", 1, this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} echa raíces: +${gValue(id, "defensa", 40)} de defensa y no puede ser desplazada.`);
        }
        break;
      case "terremoto":
        for (const [c, r] of cells) {
          const e = enemyIn(r, c);
          if (e) { this.spellDamage(side, e, dmg, name); if (this.alive(e)) this.stun(e, turns, name); }
          const a = allyIn(r, c);
          if (a) this.addFx(a, "def", gValue(id, "defensa", 30), this.untilRivalTurn(side));
          this.emit("terrain", { row: r, col: c, terrain: tid(r, c) });
        }
        break;
      case "cristal":
        if (ally) {
          this.addFx(ally, "escudo", gValue(id, "escudo", 150), this.rivalTurns(side, 2));
          this.addFx(ally, "esquirlas", gValue(id, "reflejo", 50), this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} queda envuelta en cristal: escudo de ${gValue(id, "escudo", 150)}.`);
        }
        break;
      case "muralla": this.addFeature(row, col, "muralla", side, rounds, gValue(id, "reduccion", 25)); break;
      // ---------------- FANGO ----------------
      case "pantano":
        if (target) {
          const yaFango = tid(row, col) === "fango";
          this.setTerrain(row, col, "fango");
          this.addFx(target, "atkmenos", Math.round(this.effectiveAttack(target) * gValue(id, "porcentaje", 25) / 100), this.ownerTurnLimit(target.side, 1));
          this.root(target, 1, name);
          if (yaFango) this.addFx(target, "defmenos", gValue(id, "defensa", 30), this.ownerTurnLimit(target.side, 2));
        }
        break;
      case "lluvia":
        for (const [c, r] of cells) {
          if (terrains.includes(tid(r, c))) this.setTerrain(r, c, "fango");
          const e = enemyIn(r, c);
          if (e) this.addFx(e, "defmenos", gValue(id, "defensa", 20), this.ownerTurnLimit(e.side, 2));
          this.addFeature(r, c, "camuflaje", side, 2);
        }
        break;
      case "pozo":
        if (target) {
          this.trapUnit(target, 1, name);
          this.addFx(target, "hundido", dmg || 30, this.ownerTurnLimit(target.side, 2));
        }
        break;
      case "espinas":
        if (ally) {
          this.addFx(ally, "espinas", dmg, this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} se cubre de espinas.`);
        }
        break;
      case "descomposicion":
        if (target) {
          this.addFx(target, "corrupcion", dmg, this.ownerTurnLimit(target.side, gValue(id, "turnos", 3)));
          this.log(`${this.card(target).n} empieza a descomponerse: no puede curarse.`);
        }
        break;
      case "llama":
        for (const [c, r] of cells) this.addFeature(r, c, "fuego", side, rounds, dmg);
        this.log("El suelo arde: el rival no puede invocar ni esconder trampas ahí.");
        break;
      // ---------------- HIELO ----------------
      case "prision_escarcha":
        if (target) this.freeze(target, tid(row, col) === "hielo" ? turns + 1 : turns, name);
        break;
      case "deshielo":
        if (enCasilla && enCasilla.side === side) {
          const u = enCasilla;
          u.frozen_turn = -1; u.rooted_until = -1; u.trapped_until = -1; u.stunned_turn = -1;
          u.poison_turns = 0; u.burn_turns = 0; u.bleed_turns = 0; u.attack_penalty = 0; u.defense_penalty = 0;
          for (const k of FX_NEGATIVOS) this.removeFx(u, k);
          this.log(`${this.card(u).n} queda libre de todo efecto negativo.`);
        } else if (target) {
          target.shield = 0;
          for (const k of FX_POSITIVOS) this.removeFx(target, k);
          this.log(`${this.card(target).n} pierde sus escudos y bonificaciones.`);
        }
        this.setTerrain(row, col, "fango");
        break;
      case "permafrost":
        for (const [c, r] of cells) {
          if (!terrains.includes(tid(r, c)) && tid(r, c) !== "hielo") continue;
          this.setTerrain(r, c, "hielo", rounds);
          this.addFeature(r, c, "sellado", side, rounds);
          const e = enemyIn(r, c);
          if (e) {
            e.rooted_until = Math.max(e.rooted_until, rr(rounds));
            this.log(`${this.card(e).n} queda atrapada en el permafrost.`);
          }
        }
        break;
      case "marea":
        for (const [c, r] of cells) {
          const e = enemyIn(r, c);
          const suelo = tid(r, c);
          if (suelo === "fango") this.setTerrain(r, c, "hielo");
          if (!e) continue;
          if (suelo === "fango" || suelo === "hielo") this.freeze(e, turns, name);
          else this.root(e, turns, name);
        }
        break;
      // ---------------- NIEVE ----------------
      case "avalancha":
        this.avalanche(side, col, dmg, gValue(id, "dano_choque"), name, true);
        for (let r = 0; r < ROWS; r++) {
          const a = allyIn(r, col);
          if (a) this.addFx(a, "oculta", 1, this.untilRivalTurn(side));
        }
        break;
      case "manto_nieve":
        for (const [c, r] of cells) {
          if (terrains.includes(tid(r, c))) this.setTerrain(r, c, "nieve");
          const a = allyIn(r, c);
          if (a) this.addFx(a, "oculta", 1, this.untilRivalTurn(side));
          this.addFeature(r, c, "camuflaje", side, rounds);
        }
        this.log("La nieve oculta a tus criaturas y tus trampas.");
        break;
      case "velo":
        if (ally) { this.addFx(ally, "esquiva", 1, this.rivalTurns(side, 2)); this.log(`${this.card(ally).n} se envuelve en escarcha: esquivará el próximo ataque.`); }
        break;
      case "geiser":
        if (ally) {
          const [oc, orow] = [col, row];
          this.relocate(ally, row - forward(side), col);
          for (const [c, r] of this.neighbors8(orow, oc)) {
            const e = enemyIn(r, c);
            if (e) this.spellDamage(side, e, dmg, name);
          }
        }
        break;
      case "cenizas":
        for (const [c, r] of cells) this.addFeature(r, c, "cenizas", side, rounds, gValue(id, "porcentaje", 30));
        this.log("Las cenizas cubren a tus criaturas: reciben menos daño y las magias enemigas no las alcanzan.");
        break;
      // ---------------- ARENA ----------------
      case "dunas":
        if (enCasilla) {
          const [nr, nc] = this.dunesTarget(side, row, col, choice);
          if (this.relocate(enCasilla, nr, nc)) {
            this.log(`${this.card(enCasilla).n} es arrastrada por la arena.`);
            this.setTerrain(row, col, "arena");
          }
        }
        break;
      case "tormenta":
        for (const [c, r] of cells) {
          if (["tierra", "nieve"].includes(tid(r, c))) this.setTerrain(r, c, "arena");
          this.addFeature(r, c, "tormenta", side, rounds, gValue(id, "porcentaje"));
          const trap = this.getTrap(r, c);
          if (trap && trap.side !== side && !trap.revealed) {
            trap.revealed = true;
            this.log(`La tormenta descubre ${cardOf(trap.card).n}.`);
            this.emit("trap_reveal", { row: r, col: c, name: cardOf(trap.card).n, side: trap.side });
          }
        }
        break;
      case "vientos":
        for (const [c, r] of cells) {
          if (tid(r, c) === "tierra") this.setTerrain(r, c, "arena");
          const trap = this.getTrap(r, c);
          if (!trap || trap.side === side) continue;
          const hidden = this.findFeature(r, c, "camuflaje") ?? this.findFeature(r, c, "nieve_profunda");
          if (hidden && hidden.side === trap.side) continue;
          this.removeTrap(r, c);
          this.player(trap.side).graveyard.push(trap.card);
          this.log(`El viento descubre y desarma ${cardOf(trap.card).n}.`);
          this.emit("trap", { row: r, col: c, name: cardOf(trap.card).n, side: trap.side, disarmed: true });
        }
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const e = enemyIn(row + dr, col + dc);
          if (e && this.relocate(e, row + 2 * dr, col + 2 * dc)) this.log(`El viento empuja a ${this.card(e).n}.`);
        }
        break;
      case "sepultura":
        if (target) {
          this.setTerrain(row, col, "arena");
          this.trapUnit(target, 1, name);
          this.addFeature(row, col, "arena_movediza", side, rounds || 2, 1);
        }
        break;
      case "dominio": {
        const t = CHOOSABLE_TERRAINS.includes(choice) ? choice : "tierra";
        for (const [c, r] of cells) {
          this.setTerrain(r, c, t);
          const a = allyIn(r, c);
          if (a && a.placed_turn !== this.s.turn_number) a.moved_this_turn = false;
        }
        this.log(`Dominio Elemental: ${cells.length} casillas se vuelven ${terrainName(t)} y tus criaturas ahí pueden volver a moverse.`);
        break;
      }
    }
  }
  spellDamage(caster: number, u: Unit, amount: number, source: string) {
    if (!this.alive(u) || amount <= 0 || u.side === caster || this.magicShielded(u, caster)) return;
    this.effectDamage(u, amount, source, caster);
  }
  reflect(caster: number, id: string, cell: [number, number], trap: Trap) {
    this.removeTrap(cell[1], cell[0]);
    this.player(trap.side).graveyard.push(trap.card);
    const damage = gValue(trap.card, "dano", 80);
    const pl = this.player(caster);
    pl.life = Math.max(0, pl.life - damage);
    this.log(`¡${cardOf(trap.card).n} refleja ${cardOf(id).n}! Se anula y su lanzador pierde ${damage} de vida.`);
    this.emit("trap", { row: cell[1], col: cell[0], name: cardOf(trap.card).n, side: trap.side });
    this.emit("attack_player", { side: trap.side, target_side: caster, damage, row: cell[1], col: cell[0], no_attacker: true });
    this.checkWinner();
  }
  avalanche(side: number, col: number, damage: number, crash: number, source: string, wholeColumn: boolean) {
    const victims: Unit[] = [];
    for (let r = 0; r < ROWS; r++) {
      const u = this.getUnit(r, col);
      if (u && u.side !== side && (wholeColumn || isOwnField(side, r))) victims.push(u);
    }
    victims.sort((a, b) => a.row * forward(a.side) - b.row * forward(b.side));
    for (const u of victims) {
      if (!this.alive(u)) continue;
      const pushed = this.pushBack(u);
      this.spellDamage(side, u, damage + (pushed ? 0 : crash), source);
    }
    this.emit("terrain", { row: 0, col, terrain: "nieve" });
  }
  trapTargetProblem(side: number, id: string, row: number, col: number): string {
    if (!inBounds(row, col)) return "Elegí una casilla del campo.";
    if (!isOwnField(side, row)) return "Las trampas se esconden en tu campo.";
    if (this.getUnit(row, col) !== null || this.isBlocked(row, col)) return "La trampa va en una casilla vacía.";
    if (this.getTrap(row, col) !== null) return "Ya hay una trampa en esa casilla.";
    if (!gTerrains(id).includes(this.terrain(row, col))) return `${cardOf(id).n} se coloca sobre ${terrainListText(id)}.`;
    const sello = this.cellSealedFor(side, row, col);
    if (sello) return sello;
    return "";
  }
  triggerTrap(row: number, col: number, u: Unit, chain = 0, defended: Unit | null = null) {
    const prev = this._dueno;
    this._dueno = this.getTrap(row, col)?.side ?? -1;
    try { this.triggerTrapInner(row, col, u, chain, defended); } finally { this._dueno = prev; }
  }
  triggerTrapInner(row: number, col: number, u: Unit, chain = 0, defended: Unit | null = null) {
    const trap = this.getTrap(row, col);
    if (!trap || trap.activada) return;
    if (!this.alive(u) && TRAMPA_CONDICION[gLogic(trap.card)] !== "baja") return;
    trap.activada = true;   // nunca dos veces
    const id = trap.card;
    const owner = trap.side;
    const logic = gLogic(id);
    const dmg = gValue(id, "dano");
    const turns = gValue(id, "turnos", 1);
    const rounds = gDuration(id);
    const name = cardOf(id).n;
    this.removeTrap(row, col);
    this.player(owner).graveyard.push(id);
    this.log(TRAMPA_CONDICION[logic] === "baja" ? `¡Trampa! ${name} se activa por la caída de ${this.card(u).n}.` : `¡Trampa! ${name} se activa contra ${this.card(u).n}.`);
    this.emit("trap", { row, col, name, side: owner });
    const pushAway = (o: Unit, fromR: number, fromC: number) => {
      const dr = sign(o.row - fromR), dc = sign(o.col - fromC);
      if (dr === 0 && dc === 0) return false;
      return this.relocate(o, o.row + dr, o.col + dc, chain + 1);
    };
    switch (logic) {
      // ---------------- TIERRA ----------------
      case "raices_trampa":
        this.root(u, turns, name);
        this.log(`Las raíces frenan el golpe: el ataque hace la mitad de daño.`);
        break;
      case "losa":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) { this.pushBack(u, chain + 1); this.stun(u, 1, name); }
        if (this.getUnit(row, col) === null) this.addFeature(row, col, "agujero", owner, Math.max(1, rounds));
        break;
      case "grieta":
        this.effectDamage(u, dmg, name, owner);
        if (this.getUnit(u.row, u.col) === u) this.setTerrain(u.row, u.col, "volcanico");
        break;
      case "roca":
        for (let ci = 0; ci < COLS; ci++) {
          const o = this.getUnit(row, ci);
          if (o && o.side !== owner) this.effectDamage(o, dmg, name, owner);
        }
        break;
      case "boca":
        this.log(`La tierra se traga el ataque de ${this.card(u).n}.`);
        this.banishUnit(u, turns);
        break;
      case "cadenas": this.trapUnit(u, turns, name); break;
      // ---------------- FANGO ----------------
      case "fosa":
        this.trapUnit(u, turns, name);
        if (this.alive(u)) this.addFx(u, "atkmenos", gValue(id, "ataque", 40), this.ownerTurnLimit(u.side, 2));
        break;
      case "espinas_pantano":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u) && !this.hasKw(u, "inmunidad")) u.bleed_turns = Math.max(u.bleed_turns, 2);
        break;
      case "corrosivo":
        this.addFx(u, "corrosion", gValue(id, "defensa", 25), this.ownerTurnLimit(u.side, 3));
        this.log(`${this.card(u).n} empieza a corroerse: −${gValue(id, "defensa", 25)} de defensa.`);
        break;
      case "niebla":
        for (const o of this.enemiesAround(row, col, owner)) {
          if (this.hasKw(o, "inmunidad")) continue;
          o.poison_turns = Math.max(o.poison_turns, turns);
          this.addFx(o, "atkpct", -gValue(id, "porcentaje", 20), this.ownerTurnLimit(o.side, 2));
          this.log(`${this.card(o).n} queda envenenada por la niebla.`);
        }
        break;
      case "maldita":
        this.addFx(u, "maldicion", gValue(id, "ataque", 30), this.ownerTurnLimit(u.side, 3));
        this.log(`${this.card(u).n} queda maldita: −${gValue(id, "ataque", 30)} de ataque, y empeora cada turno.`);
        break;
      // ---------------- HIELO ----------------
      case "hielo_quebradizo":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) {
          u.attacked_this_turn = true;
          if (!this.pushBack(u, chain + 1)) this.root(u, turns, name);
        }
        break;
      case "placa":
        this.effectDamage(u, dmg, name, owner);
        this.freeze(u, turns, name);
        break;
      case "sepulcro":
        this.setTerrain(u.row, u.col, "hielo");
        this.trapUnit(u, turns, name);
        if (this.alive(u)) this.addFx(u, "sepultado", 1, this.ownerTurnLimit(u.side, turns));
        break;
      case "fragmentos":
        for (const o of this.enemiesAround(u.row, u.col, owner)) {
          this.effectDamage(o, dmg, name, owner);
          if (this.alive(o)) this.addFx(o, "atkpct", -gValue(id, "porcentaje", 30), this.ownerTurnLimit(o.side, 1));
        }
        break;
      // ---------------- NIEVE ----------------
      case "emboscada": this.avalanche(owner, u.col, dmg, 0, name, false); break;
      case "cristales": {
        for (const o of this.enemiesAround(row, col, owner)) this.effectDamage(o, dmg, name, owner);
        for (const [c, r] of [[col, row] as [number, number], ...this.neighbors8(row, col)]) {
          const a = this.getUnit(r, c);
          if (a && a.side === owner) this.addFx(a, "oculta", 1, this.untilRivalTurn(owner));
        }
        break;
      }
      case "mandibulas":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) { this.root(u, turns, name); this.removeFx(u, "oculta"); u.has_attacked = true; }
        break;
      case "destierro":
        if (defended && this.alive(defended)) {
          this.log(`¡${name}! El ataque contra ${this.card(defended).n} falla.`);
          const back = -forward(owner);
          let moved = false;
          for (let step = 1; step < FIELD_ROWS && !moved; step++) {
            const nr = defended.row + back * step;
            if (!inBounds(nr, defended.col) || !isOwnField(owner, nr)) break;
            moved = this.relocate(defended, nr, defended.col, MAX_CHAIN);
          }
          if (!moved) {
            for (let r = 0; r < ROWS && !moved; r++) for (let c = 0; c < COLS && !moved; c++) {
              if (!isOwnField(owner, r) || Math.abs(r - ownRow(owner)) <= Math.abs(defended.row - ownRow(owner))) continue;
              moved = this.relocate(defended, r, c, MAX_CHAIN);
            }
          }
        }
        break;
      // ---------------- ARENA ----------------
      case "arenas": {
        const avanzo = u.moved_this_turn && u.last_move_dir[1] === forward(u.side);
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) {
          this.trapUnit(u, turns, name);
          if (avanzo) this.pushBack(u, chain + 1);
        }
        break;
      }
      case "vortice": {
        const fondo = enemyBackRow(opponentOf(u.side));
        const orden = [...Array(COLS).keys()].sort((a, b) => Math.abs(a - u.col) - Math.abs(b - u.col));
        for (const c of orden) {
          if (this.isFree(fondo, c)) {
            this.log(`${this.card(u).n} es tragada por el vórtice y vuelve al fondo de su campo.`);
            this.relocate(u, fondo, c, MAX_CHAIN);
            break;
          }
        }
        break;
      }
      case "estacas":
        this.effectDamage(u, dmg, name, owner);
        this.addFeature(row, col, "agujero", owner, Math.max(1, rounds || 2));
        break;
      case "runa": {
        const near = this.enemiesAround(row, col, owner);
        this.effectDamage(u, dmg, name, owner);
        for (const o of near) if (o !== u && this.alive(o)) pushAway(o, row, col);
        break;
      }
      case "ladera": {
        let falla = 0;
        for (let i = 0; i < 2; i++) {
          if (!this.alive(u)) break;
          if (!this.pushBack(u, chain + 1)) falla++;
        }
        this.log(`${this.card(u).n} resbala por la ladera.`);
        if (falla > 0 && this.alive(u)) this.effectDamage(u, dmg * falla, name, owner);
        break;
      }
      // Espejo de Escarcha se resuelve en reflect() al lanzar una magia.
    }
    this.checkWinner();
  }
  enemiesAround(row: number, col: number, owner: number): Unit[] {
    const found: Unit[] = [];
    for (const [c, r] of [[col, row] as [number, number], ...this.neighbors8(row, col)]) {
      const u = this.getUnit(r, c);
      if (u && u.side !== owner) found.push(u);
    }
    return found;
  }
}

// =============================================================================
// Vista para cada jugador: el que mira siempre es el lado 0 y ve su campo abajo
// (el tablero se gira 180° para el jugador B). Lo oculto del rival no se envía.
// =============================================================================
const flipRow = (r: number) => ROWS - 1 - r;
const flipCol = (c: number) => COLS - 1 - c;

export function transformarDatos(d: Record<string, unknown>, flip: boolean): Record<string, unknown> {
  if (!flip) return d;
  const o: Record<string, unknown> = { ...d };
  for (const k of ["row", "attacker_row"]) if (typeof o[k] === "number") o[k] = flipRow(o[k] as number);
  for (const k of ["col", "attacker_col"]) if (typeof o[k] === "number") o[k] = flipCol(o[k] as number);
  for (const k of ["side", "target_side"]) if (typeof o[k] === "number") o[k] = 1 - (o[k] as number);
  return o;
}

export function transformarAccion(a: Record<string, unknown>, side: number): Record<string, unknown> {
  if (side === 0) return a;
  const o: Record<string, unknown> = { ...a };
  if (typeof o.row === "number" && o.row >= 0) o.row = flipRow(o.row);
  if (typeof o.col === "number" && o.col >= 0) o.col = flipCol(o.col);
  return o;
}

function eventoVisible(ev: Ev, viewer: number): Ev | null {
  // Dónde esconde el rival una trampa no se muestra.
  if (ev.kind === "set_trap" && ev.data.side !== viewer) return { kind: "set_trap", data: { side: ev.data.side } };
  return ev;
}

export function vista(s: Estado, viewer: number, desdeVersion: number, versionActual: number) {
  const flip = viewer === 1;
  const fs = (side: number) => (flip ? 1 - side : side);
  const R = (r: number) => (flip ? flipRow(r) : r);
  const C = (c: number) => (flip ? flipCol(c) : c);
  const unidad = (u: Unit) => ({ ...u, side: fs(u.side), row: R(u.row), col: C(u.col),
    last_move_dir: flip ? [-u.last_move_dir[0], -u.last_move_dir[1]] : u.last_move_dir });
  const grid = <T, U>(g: T[][], f: (x: T) => U): U[][] => {
    const out: U[][] = Array.from({ length: ROWS }, () => Array(COLS));
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) out[R(r)][C(c)] = f(g[r][c]);
    return out;
  };
  const yo = s.players[viewer];
  const rival = s.players[1 - viewer];
  const jugador = (p: Player, mio: boolean) => ({
    life: p.life, mana: p.mana, deck_count: p.deck.length,
    hand: mio ? p.hand : null, hand_count: p.hand.length, graveyard: p.graveyard,
    magic_zone: p.magic_zone.map((x) => (x === null ? null : mio ? x : "?")),
    timed: p.timed, sells_this_turn: p.sells_this_turn, turns_taken: p.turns_taken,
    played_card_this_turn: p.played_card_this_turn, mulligan_this_turn: p.mulligan_this_turn,
    // Reforma 13/12/2026: límites por turno y cuántas trampas tiene escondidas (sin decir dónde ni cuáles).
    magia_turno: !!p.magia_turno, trampa_turno: !!p.trampa_turno,
    trampas: s.traps.flat().filter((t) => t && t.side === p.side && !t.revealed).length,
    // Mazo extra (tokens: públicos, como el cementerio) y la elección pendiente (solo el dueño ve las cartas).
    extra: p.extra ?? [], eleccion: mio ? (p.eleccion ?? []) : null, eleccion_count: (p.eleccion ?? []).length,
  });
  const historial = s.historial.filter((h) => h.v > desdeVersion).map((h) => ({
    v: h.v, logs: h.logs,
    events: h.events.map((e) => eventoVisible(e, viewer)).filter((e): e is Ev => !!e)
      .map((e) => ({ kind: e.kind, data: transformarDatos(e.data, flip) })),
  }));
  return {
    version: versionActual,
    yo: viewer,
    turn_number: s.turn_number,
    current_side: s.current_side < 0 ? -1 : fs(s.current_side),
    winner: s.winner < 0 ? -1 : fs(s.winner),
    names: flip ? [s.names[1], s.names[0]] : s.names,
    turn_deadline: s.turn_started + cfg.turn_time_seconds * 1000,
    server_now: Date.now(),
    players: [jugador(yo, true), jugador(rival, false)],
    terrains: grid(s.terrains, (t) => t),
    units: grid(s.units, (u) => (u ? unidad(u) : null)),
    features: grid(s.features, (list) => list.map((f) => ({ ...f, side: fs(f.side) }))),
    traps: grid(s.traps, (t) => (t && (t.side === viewer || t.revealed) ? { ...t, side: fs(t.side) } : null)),
    banished: s.banished.map((b) => ({ unit: unidad(b.unit), side: fs(b.side), row: R(b.row), col: C(b.col),
      return_turns: b.return_turns })),
    next_unit_id: s.next_unit_id,
    log: desdeVersion < 0 ? s.log.slice(-60) : [],
    historial,
  };
}


// =============================================================================
// Maledicta TCG · INCURSIÓN "La Resurrección del Liche" — Kaiser el Liche
//
// Capa cooperativa sobre el MISMO motor de combate (clase Motor). Este archivo se
// concatena después del motor en la Edge Function "raid", con el tablero de 7×7
// (1 fila y 2 columnas más que el normal). El combate normal no cambia: usa otra
// función ("combate") con su propio 6×5.
//
//   Lado 0 = el grupo de jugadores (filas 0-2, campo compartido de 3×7).
//   Lado 1 = Kaiser (filas 3-6). La fila 6 es su TRONO: llegar ahí y atacar directo
//            le quita vida (la "vida" del lado 1 es la vida de Kaiser).
//
// Cada jugador tiene su propio mazo, mano, maná y vida (RaidJug.player). Para cada
// jugada, el servidor carga a ese jugador en players[0] ("ranura"), aplica la jugada
// con el motor de siempre y lo vuelve a guardar. Las jugadas simultáneas se procesan
// de a una (control de versión en la base): nunca dos a la vez.
//
// Módulos: RaidBattleManager (RaidMotor: fases, jugadas, sincronización, final),
//          RaidBossAI (kaiserTurno: fases, habilidades, objetivos, esbirros),
//          RaidBoardManager (dimensiones, zonas, áreas), diálogos (KAISER_DIALOGOS).
// =============================================================================

export const RAID_ESBIRROS: Record<string, Card> = {
  esqueleto_kaiser: { n: "Esqueleto Alzado", t: 0, r: 0, c: 0, a: 120, h: 300, d: 20, k: [], v: 0, tt: 1 },
  caballero_osario: { n: "Caballero del Osario", t: 0, r: 1, c: 0, a: 190, h: 520, d: 45, k: ["represalia"], v: 0, tt: 1 },
  espectro_plaga: { n: "Espectro de la Plaga", t: 0, r: 1, c: 0, a: 160, h: 360, d: 25, k: ["veneno"], v: 0, tt: 1 },
  guardia_corona: { n: "Guardia de la Corona", t: 0, r: 2, c: 0, a: 250, h: 720, d: 60, k: ["guardia_real"], v: 0, tt: 1 },
};

// ----------------------------------------------------------------------------- Diálogos
// cat: aparicion · inicio · activo · habilidad · ventaja · debil · muerte · fase1..fase4 · caida · grupo_cae
export type Dialogo = { id: string; texto: string; cat: string; prioridad: number; dur: number };
const D = (id: string, cat: string, texto: string, prioridad = 1, dur = 5) => ({ id, cat, texto, prioridad, dur });
export const KAISER_DIALOGOS: Dialogo[] = [
  D("p1", "presentacion", "Los vivos vuelven a desafiar el silencio eterno...", 3, 4),
  D("p2", "presentacion", "Sus corazones laten con una esperanza que hace siglos enterré.", 3, 5),
  D("p3", "presentacion", "Acérquense. Permitan que Kaiser, Emperador de los Muertos, les enseñe el verdadero significado de la eternidad.", 3, 7),
  D("d1", "aparicion", "Habéis recorrido un largo camino para entregar vuestras almas. Agradezco vuestra puntualidad.", 3),
  D("d2", "aparicion", "Contemplad, mortales… este es el reino que aguarda a quienes desafían mi voluntad.", 3),
  D("d3", "aparicion", "Hace siglos que los vivos pronuncian mi nombre con terror. Hoy aprenderéis por qué.", 3),
  D("d4", "aparicion", "¡LEVANTAOS, HIJOS DE LA PLAGA! ¡VUESTRO AMO HA REGRESADO!", 3),
  D("d5", "aparicion", "Vuestras armas brillan con esperanza. Qué espectáculo tan hermoso antes de apagarse.", 3),
  D("d6", "aparicion", "Soy Kaiser Kal Vorath, guardián de los secretos funerarios y soberano de las almas encadenadas.", 3),
  D("d7", "aparicion", "Habéis despertado algo que llevaba siglos soñando con vuestra llegada.", 3),
  D("d8", "aparicion", "Acercaos, pequeños héroes. Quiero recordar vuestros rostros antes de convertirlos en calaveras.", 3),
  D("d9", "inicio", "¡QUE COMIENCE LA COSECHA!", 2),
  D("d10", "inicio", "Vuestra sangre alimentará mis raíces. Vuestros huesos reforzarán mis murallas.", 2),
  D("d11", "inicio", "Arrodillaos ante el poder que gobierna incluso después del último suspiro.", 2),
  D("d12", "inicio", "¡Mis siervos! ¡Desgarrad su carne y traedme sus corazones!", 2),
  D("d13", "inicio", "Cada golpe que recibo fortalece mi voluntad. Cada vida que cae alimenta mi ejército.", 2),
  D("d14", "inicio", "¿Eso es todo lo que os concedieron los dioses? Qué miserables bendiciones.", 2),
  D("d15", "inicio", "Sentid cómo la tierra reclama vuestra existencia.", 2),
  D("d16", "inicio", "¡La muerte os reclama por mi mandato!", 2),
  D("d17", "activo", "Vuestros movimientos son lentos. Mis cadáveres lucharon con mayor destreza."),
  D("d18", "activo", "He visto imperios arder y dioses caer. Vuestra resistencia apenas merece una página."),
  D("d19", "activo", "¡JA, JA, JA! ¡Qué deliciosa desesperación!", 1, 4),
  D("d20", "activo", "Vuestras almas gritan antes de que vuestros cuerpos comprendan el dolor."),
  D("d21", "activo", "Uno por uno… os convertiré en soldados de mi eternidad."),
  D("d22", "activo", "¿Cuánto valor os queda cuando vuestros compañeros comienzan a levantarse contra vosotros?"),
  D("d23", "activo", "La carne se pudre. Los huesos perduran. Mi voluntad permanece."),
  D("d24", "activo", "¡Alzad vuestras armas! Quiero que vuestra última batalla sea digna de ser recordada."),
  D("d25", "activo", "Vuestros corazones laten con tanta fuerza… pronto guardaré ese sonido en una urna."),
  D("d26", "activo", "¡LA PLAGA OS HA ELEGIDO! ¡RECIBID SU BENDICIÓN!"),
  D("d27", "habilidad", "¡DESPERTAD, MIS CAÍDOS! ¡QUE LA MUERTE VUELVA A SERVIR A LA VIDA!", 2),
  D("d28", "habilidad", "La tierra se abre ante mi voz. ¡Que emerjan los condenados!", 2),
  D("d29", "habilidad", "Vuestras heridas serán las puertas por donde entre mi maldición.", 2),
  D("d30", "habilidad", "¡Que mil manos surjan de las profundidades y arrastren sus almas al abismo!", 2),
  D("d31", "habilidad", "El fuego verde de mi cráneo anuncia vuestra sentencia.", 2),
  D("d32", "habilidad", "¡SENTID EL ABRAZO DE LA PLAGA ETERNA!", 2),
  D("d33", "habilidad", "Cada alma consumida me devuelve un fragmento de mi antiguo poder.", 2),
  D("d34", "habilidad", "¡Que vuestro último aliento se convierta en mi próxima legión!", 2),
  D("d35", "ventaja", "Vuestras fuerzas se desvanecen… y mi ejército apenas ha comenzado a despertar.", 2),
  D("d36", "ventaja", "Mirad a vuestro alrededor. Cada cadáver es una promesa de mi victoria.", 2),
  D("d37", "ventaja", "¡ARRODILLAOS! ¡EL ÚLTIMO LATIDO DE ESTE CAMPO DE BATALLA ME PERTENECE!", 2),
  D("d38", "ventaja", "Habéis luchado con valentía. Seréis excelentes guardianes de mi cripta.", 2),
  D("d39", "ventaja", "La esperanza abandona vuestros ojos. Qué hermoso es contemplar ese instante.", 2),
  D("d40", "ventaja", "¡PRONTO, TODO ESTE MUNDO RESPIRARÁ BAJO MI VOLUNTAD!", 2),
  D("d41", "debil", "¿Qué… clase de poder albergan esas criaturas?", 2),
  D("d42", "debil", "¡MIS LEGIONES! ¡PROTEGED A VUESTRO AMO!", 2),
  D("d43", "debil", "Mi esencia… comienza a fragmentarse… ¡IMPOSIBLE!", 2),
  D("d44", "debil", "He desafiado a los siglos… ¡y ahora unos simples mortales amenazan mi trono!", 2),
  D("d45", "debil", "¡AÚN CONSERVO PODER SUFICIENTE PARA SEPULTAROS A TODOS!", 2),
  D("d46", "debil", "Mi cuerpo cae… pero mi voluntad permanecerá entre las sombras.", 2),
  D("d47", "muerte", "El silencio… vuelve a reclamarme…", 3, 5),
  D("d48", "muerte", "Mi ejército… mi obra… ¡Todo se hunde con vosotros!", 3, 5),
  D("d49", "muerte", "Recordad este nombre… Kaiser Kal Vorath… la muerte siempre encuentra el camino de regreso…", 3, 7),
  D("d50", "muerte", "¡JA… JA… JA…! Creéis haber vencido… Qué poco comprendéis… lo que habéis despertado…", 3, 7),
  D("f1", "fase1", "Han llegado hasta mi trono. Veamos cuánto resisten antes de convertirse en polvo.", 3, 6),
  D("f2", "fase2", "Cada alma que cae fortalece mi ejército. Su sacrificio tendrá un propósito.", 3, 6),
  D("f3", "fase3", "¡Basta de juegos! ¡Contemplen el poder del verdadero soberano de la muerte!", 3, 6),
  D("f4", "fase4", "¿Cómo...? ¿Cómo pueden unas criaturas mortales desafiar mi eternidad?", 3, 6),
];
const DIALOGO_POR_ID: Record<string, Dialogo> = Object.fromEntries(KAISER_DIALOGOS.map((d) => [d.id, d]));
// Qué categoría usa cada momento del combate.
const MOMENTO_CAT: Record<string, string[]> = {
  caida: ["d21", "d36", "d38"], grupo_cae: ["d37", "d40", "d38"], jugador_critico: ["d39", "d25", "d35"],
};
export const FASES_NOMBRE = ["", "EL REY SEPULTADO", "EL EJÉRCITO ETERNO", "LA CORONA DE LA MUERTE", "EL ÚLTIMO ALIENTO"];
export const HABILIDADES: Record<string, string> = {
  proyectil: "Proyectil de Alma", invocar: "Alzamiento de los Caídos", ola: "Ola Necrótica", maldicion: "Maldición del Osario",
  manos: "Manos del Abismo", corona: "Corona de la Muerte", lluvia: "Lluvia de Almas", mano_rey: "Mano del Rey",
  ultimo_aliento: "Último Aliento", drenar: "Cosecha de Almas", sentencia: "Sentencia del Liche",
};

// ----------------------------------------------------------------------------- Tipos
export type RaidJug = {
  uid: string; puesto: number; nombre: string; player: Player;
  cayo: boolean; abandono: boolean; listo: boolean; dano: number; conectado: boolean; critico_avisado: boolean;
};
export type RaidInfo = {
  jug: RaidJug[];
  dueno: Record<string, number>;          // id de unidad del grupo -> puesto del dueño
  ronda: number; max_rondas: number; fase: number; vida_max: number;
  dif: Record<string, unknown>; fases_pct: number[]; turno_seg: number; reconexion_seg: number;
  turnos_kaiser: number; cd: Record<string, number>; dlg: Record<string, number>;
  deadline: number; fin: null | { estado: "victoria" | "derrota"; motivo: string };
  ranura: number;                          // puesto cargado en players[0] (-1 = ninguno)
  ultimo_dialogo_ronda: number;
};
export type RaidEstado = Estado & { raid: RaidInfo };
const num = (x: unknown, d = 0) => (Number.isFinite(Number(x)) ? Number(x) : d);

// Las cartas de los esbirros existen solo en la incursión.
Object.assign(DATOS.cartas as Record<string, unknown>, RAID_ESBIRROS);

function jugadorVacio(side: number, vida = 0): Player {
  return {
    side, life: vida, mana: 0, deck: [], hand: [], graveyard: [], magic_zone: Array(cfg.magic_zone_slots).fill(null),
    timed: [], sells_this_turn: 0, turns_taken: 0, played_card_this_turn: false, mulligan_this_turn: false,
    magia_turno: false, trampa_turno: false, extra: [], eleccion: [],
  };
}

// La regla de victoria/derrota de la incursión reemplaza la del duelo: el motor solo
// marca la victoria del grupo cuando la vida de Kaiser llega a 0. La caída de cada
// jugador y la derrota del grupo las decide RaidMotor.
const checkWinnerOriginal = Motor.prototype.checkWinner;
Motor.prototype.checkWinner = function (this: Motor) {
  if ((this.s as RaidEstado).raid) {
    if (this.s.winner < 0 && this.s.players[1].life <= 0) this.s.winner = 0;
    return;
  }
  checkWinnerOriginal.call(this);
};
// En la incursión, a Kaiser se lo asalta desde las TRES filas del fondo de su campo (4, 5 y 6,
// "la cripta"): hasta 21 cartas pueden golpearlo a la vez y los grupos grandes no se atascan.
const canAttackPlayerOriginal = Motor.prototype.canAttackPlayer;
Motor.prototype.canAttackPlayer = function (this: Motor, u: Unit) {
  if ((this.s as RaidEstado).raid && u.side === 0) return u.row >= ROWS - 3;
  return canAttackPlayerOriginal.call(this, u);
};
// Lo que muere va al cementerio de SU dueño (no al de quien esté cargado en la ranura).
const destroyOriginal = Motor.prototype.destroy;
Motor.prototype.destroy = function (this: Motor, u: Unit, killerSide: number, killer: Unit | null = null) {
  const raid = (this.s as RaidEstado).raid;
  if (raid && u.side === 0) (this as unknown as { _duenoMuerte: number })._duenoMuerte = raid.dueno[String(u.id)] ?? -1;
  destroyOriginal.call(this, u, killerSide, killer);
  (this as unknown as { _duenoMuerte: number })._duenoMuerte = -1;
};
const graveOriginal = Motor.prototype.sendToGraveyard;
Motor.prototype.sendToGraveyard = function (this: Motor, id: string, owner: number, killerSide: number) {
  const raid = (this.s as RaidEstado).raid;
  const k = (this as unknown as { _duenoMuerte?: number })._duenoMuerte ?? -1;
  if (raid && owner === 0 && k >= 0 && k !== raid.ranura) {
    const j = raid.jug.find((x) => x.puesto === k);
    if (j) {
      if (cardOf(id).tk) this.log(`${cardOf(id).n} desaparece del campo.`);   // los tokens no van al cementerio
      else { j.player.graveyard.push(id); this.log(`${cardOf(id).n} es destruida.`); }
      if (killerSide === 1) this.player(1).mana += cfg.mana_per_kill;
      return;
    }
  }
  graveOriginal.call(this, id, owner, killerSide);
};

// ----------------------------------------------------------------------------- Creación
export function raidCrear(participantes: { uid: string; puesto: number; nombre: string }[], mazos: Record<string, string[]>,
  dif: Record<string, unknown>, semilla: number): RaidMotor {
  const grid = <T>(f: () => T) => Array.from({ length: ROWS }, () => Array.from({ length: COLS }, f));
  const reglas = (dif.reglas ?? {}) as Record<string, unknown>;
  const vida = Math.max(1, Math.trunc(num(dif.vida, 8000)));
  const s = {
    players: [jugadorVacio(0), jugadorVacio(1, vida)], current_side: 1, turn_number: 0, winner: -1,
    terrains: grid(() => "tierra"), units: grid(() => null), features: grid(() => [] as Feature[]),
    traps: grid(() => null), terrain_revert: grid(() => null), banished: [], next_unit_id: 1,
    rng: semilla | 0, names: ["Grupo", "Kaiser el Liche"], turn_started: Date.now(), log: [], historial: [],
  } as unknown as RaidEstado;
  // El trono arde con fuego verde (terreno volcánico: quema a los invasores al final de su turno).
  for (let c = 0; c < COLS; c++) s.terrains[ROWS - 1][c] = "volcanico";
  const fases = (Array.isArray(reglas.fases_pct) ? reglas.fases_pct : [75, 50, 20]).map((x: unknown) => num(x));
  s.raid = {
    jug: [], dueno: {}, ronda: 0, max_rondas: Math.trunc(num(reglas.max_rondas, 15)), fase: 1, vida_max: vida,
    dif, fases_pct: fases, turno_seg: Math.trunc(num(reglas.turno_equipo_seg, 120)),
    reconexion_seg: Math.trunc(num(reglas.reconexion_seg, 180)),
    turnos_kaiser: 0, cd: { invocar: 0, especial: 0 }, dlg: {}, deadline: 0, fin: null, ranura: -1, ultimo_dialogo_ronda: -1,
  };
  const m = new RaidMotor(s);
  for (const p of [...participantes].sort((a, b) => a.puesto - b.puesto)) {
    const deck = (mazos[String(p.puesto)] ?? []).filter((id) => existeCarta(id) && !cardOf(id).tk);   // tokens fuera del mazo
    m.m.shuffle(deck);
    const pl = jugadorVacio(0, cfg.starting_life);
    pl.deck = deck;
    pl.extra = extraDe(deck);
    s.raid.jug.push({ uid: p.uid, puesto: p.puesto, nombre: p.nombre, player: pl, cayo: false, abandono: false,
      listo: false, dano: 0, conectado: true, critico_avisado: false });
  }
  for (const j of s.raid.jug) m.conRanura(j, () => m.m.draw(0, cfg.starting_hand, false));
  // Kaiser tiene un mazo de relleno para que el motor nunca lo dé por "sin cartas".
  s.players[1].deck = Array(80).fill("esqueleto_kaiser");
  m.m.log(`¡Comienza la incursión! ${s.raid.jug.map((j) => j.nombre).join(", ")} contra Kaiser el Liche (${String(dif.nombre ?? "")}).`);
  m.dialogo(m.elegir(["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"]), true);
  m.m.emit("raid_inicio", { vida, jugadores: s.raid.jug.length, dificultad: String(dif.nombre ?? "") });
  // Su guardia inicial.
  m.invocar(Math.max(2, Math.trunc(num(dif.invocar_cantidad, 2))), true);
  m.empezarFaseEquipo();
  return m;
}

// ----------------------------------------------------------------------------- RaidBattleManager
export class RaidMotor {
  s: RaidEstado;
  r: RaidInfo;
  m: Motor;
  constructor(s: RaidEstado) {
    this.s = s;
    this.r = s.raid;
    this.m = new Motor(s);
    if (this.r.ranura !== -1) this.sacarRanura();
  }
  jug(uid: string) { return this.r.jug.find((j) => j.uid === uid) ?? null; }
  vivos() { return this.r.jug.filter((j) => !j.cayo); }
  /** Carga al jugador en la ranura (players[0]) mientras dura `f`. */
  conRanura<T>(j: RaidJug | null, f: () => T): T {
    const antes = this.s.players[0];
    const antesRanura = this.r.ranura;
    if (j) { this.s.players[0] = j.player; this.r.ranura = j.puesto; }
    try {
      return f();
    } finally {
      this.s.players[0] = antes;
      this.r.ranura = antesRanura;
    }
  }
  sacarRanura() {
    this.s.players[0] = jugadorVacio(0);
    this.r.ranura = -1;
  }
  rnd(n: number) { return this.m.randomInt(0, Math.max(0, n - 1)); }
  elegir<T>(lista: T[]): T { return lista[this.rnd(lista.length)]; }
  dif(k: string, d: number) { return num(this.r.dif[k], d); }
  emit(kind: string, data: Record<string, unknown>) { this.m.emit(kind, data); }

  // ---------- Diálogos (con espera por frase para no repetir) ----------
  dialogo(id: string | null, forzar = false) {
    if (!id) return;
    const d = DIALOGO_POR_ID[id];
    if (!d) return;
    if (!forzar && this.r.ultimo_dialogo_ronda === this.r.ronda && d.prioridad < 2) return;
    this.r.dlg[id] = this.r.ronda;
    this.r.ultimo_dialogo_ronda = this.r.ronda;
    this.emit("raid_dialogo", { id, texto: d.texto, prioridad: d.prioridad, dur: d.dur });
    this.m.log(`Kaiser: «${d.texto}»`);
  }
  dialogoDe(cat: string, prob = 1): string | null {
    if (prob < 1 && this.m.randomInt(0, 99) >= prob * 100) return null;
    const ids = MOMENTO_CAT[cat] ?? KAISER_DIALOGOS.filter((d) => d.cat === cat).map((d) => d.id);
    const libres = ids.filter((id) => this.r.dlg[id] === undefined || this.r.ronda - this.r.dlg[id] >= 4);
    const pool = libres.length ? libres : ids;
    return pool.length ? this.elegir(pool) : null;
  }

  // ---------- Fase del jugador: el grupo juega a la vez ----------
  empezarFaseEquipo() {
    const s = this.s, m = this.m;
    this.r.ronda += 1;
    s.current_side = 0;
    s.turn_number += 1;
    s.turn_started = Date.now();
    this.r.deadline = s.turn_started + this.r.turno_seg * 1000;
    m.expireGrimoire();
    for (const u of m.getUnits()) m.expireFx(u);
    m.returnBanished(0);
    const manaAntes: Record<number, number> = {};
    for (const j of this.vivos()) manaAntes[j.puesto] = j.player.mana;
    for (const u of m.getUnits(0)) {
      u.attacked_this_turn = false;
      u.moved_this_turn = false;
      const dueno = this.r.jug.find((j) => j.puesto === this.r.dueno[String(u.id)]) ?? null;
      this.conRanura(dueno, () => {
        m.turnStartKeywords(u, manaAntes[dueno?.puesto ?? -1] ?? 0);
        if (m.getUnit(u.row, u.col) === u) m.onTurnStart(u);
      });
    }
    for (const j of this.vivos()) {
      j.listo = false;
      this.conRanura(j, () => {
        const pl = j.player;
        pl.turns_taken += 1;
        pl.sells_this_turn = 0;
        pl.played_card_this_turn = false;
        pl.mulligan_this_turn = false;
        pl.magia_turno = false;
        pl.trampa_turno = false;
        pl.mana += cfg.mana_per_turn;
        m.draw(0, cfg.draw_per_turn, false);
        const still: Player["timed"] = [];
        for (const e of pl.timed) {
          if (e.trigger <= pl.turns_taken) m.resolveSpell(0, e.card);
          else still.push(e);
        }
        pl.timed = still;
      });
    }
    m.log(`— Ronda ${this.r.ronda} de ${this.r.max_rondas}: turno del grupo (+${cfg.mana_per_turn} de maná cada uno) —`);
    this.emit("turn", { side: 0, turn: s.turn_number });
    this.emit("raid_ronda", { ronda: this.r.ronda, max: this.r.max_rondas, deadline: this.r.deadline });
    this.revisarFin();
  }

  /** Jugada de un jugador (fase del grupo). "" = bien, o el motivo del error. */
  accion(uid: string, a: Record<string, unknown>): string {
    const j = this.jug(uid);
    if (!j) return "No participás de esta incursión.";
    if (this.r.fin) return "La incursión terminó.";
    if (j.cayo) return j.abandono ? "Abandonaste la incursión." : "Caíste en combate: ya no podés jugar en esta incursión.";
    if (this.s.current_side !== 0) return "Kaiser está actuando: esperá tu turno.";
    const tipo = String(a.type ?? "");
    if (tipo === "listo" || tipo === "end_turn") {
      // Si quedó una elección de Zhaerys con Diaval sin resolver, esas cartas van a la mano.
      if (j.player.eleccion?.length) this.conRanura(j, () => this.m.choiceToHand(0));
      j.listo = true;
      this.m.log(`${j.nombre} está listo.`);
      this.emit("raid_listo", { puesto: j.puesto });
      return "";
    }
    if (j.listo) return "Ya terminaste tu turno: esperá a tu grupo.";
    const n = (k: string) => (a[k] === undefined || a[k] === null ? -1 : Math.trunc(Number(a[k])));
    // Cada uno maneja solo sus propias cartas del campo compartido.
    if (["move", "attack", "equip"].includes(tipo)) {
      const dueno = this.r.dueno[String(n("unit_id"))];
      if (dueno !== undefined && dueno !== j.puesto) {
        const otro = this.r.jug.find((x) => x.puesto === dueno);
        return `Esa carta es de ${otro?.nombre ?? "otro jugador"}.`;
      }
    }
    // Evolucionar solo sobre una carta propia (el campo del grupo es compartido).
    if (tipo === "place" || tipo === "elegir") {
      const u = this.m.getUnit(n("row"), n("col"));
      const dueno = u && u.side === 0 ? this.r.dueno[String(u.id)] : undefined;
      if (dueno !== undefined && dueno !== j.puesto) return "Solo podés evolucionar tus propias cartas.";
    }
    const vidaAntes = this.s.players[1].life;
    const idAntes = this.s.next_unit_id;
    const err = this.conRanura(j, () => {
      const e = this.m.applyAction(0, a);
      if (!e) {
        for (let id = idAntes; id < this.s.next_unit_id; id++) {
          const u = this.m.getUnitById(id);
          if (u && u.side === 0 && this.r.dueno[String(id)] === undefined) this.r.dueno[String(id)] = j.puesto;
        }
        // Las trampas también recuerdan a su dueño.
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const t = this.s.traps[r][c] as (Trap & { dueno?: number }) | null;
          if (t && t.side === 0 && t.dueno === undefined) t.dueno = j.puesto;
        }
      }
      return e;
    });
    if (err) return err;
    this.registrarDano(j, vidaAntes);
    this.revisarFin();
    return "";
  }

  /** Daño a Kaiser hecho por un jugador (con la resistencia de la dificultad). */
  registrarDano(j: RaidJug, vidaAntes: number) {
    const k = this.s.players[1];
    let hecho = vidaAntes - k.life;
    if (hecho <= 0) return;
    const res = this.dif("resistencia", 0);
    if (res > 0 && k.life > 0) {
      const devuelto = Math.min(hecho - 1, Math.round((hecho * res) / 100));
      if (devuelto > 0) { k.life += devuelto; hecho -= devuelto; }
    }
    j.dano += hecho;
    this.emit("raid_dano", { puesto: j.puesto, dano: hecho, vida: k.life, vida_max: this.r.vida_max });
    this.actualizarFase();
  }

  /** Sincroniza conexiones y abandonos con la base (lo llama el servidor antes de cada jugada). */
  sincronizar(participantes: { usuario: string; conectado: boolean; salio: string | null }[]) {
    for (const p of participantes) {
      const j = this.jug(p.usuario);
      if (!j) continue;
      j.conectado = !!p.conectado;
      if (p.salio && !j.abandono) {
        j.abandono = true;
        this.caer(j, "abandono");
      }
    }
  }

  /** El reloj: si la fase del grupo venció, juega Kaiser. */
  tick(ahora: number) {
    if (this.r.fin) return;
    if (this.s.current_side === 0 && ahora > this.r.deadline) {
      this.m.log("Se acabó el tiempo del grupo.");
      this.terminarFaseEquipo();
    }
  }
  /** Si todos los que pueden jugar ya están listos, juega Kaiser. */
  quizasAvanzar() {
    if (this.r.fin || this.s.current_side !== 0) return;
    const pendientes = this.vivos().filter((j) => !j.listo && j.conectado);
    if (pendientes.length === 0) this.terminarFaseEquipo();
  }

  terminarFaseEquipo() {
    this.finDeTurnoUnidades(0);
    if (this.revisarFin()) return;
    // Turno de Kaiser.
    this.s.current_side = 1;
    this.s.turn_number += 1;
    this.s.turn_started = Date.now();
    for (const u of this.m.getUnits()) this.m.expireFx(u);
    this.m.returnBanished(1);
    for (const u of this.m.getUnits(1)) {
      u.attacked_this_turn = false;
      u.moved_this_turn = false;
      this.m.turnStartKeywords(u, 0);
      if (this.m.getUnit(u.row, u.col) === u) this.m.onTurnStart(u);
    }
    this.emit("turn", { side: 1, turn: this.s.turn_number });
    this.m.log(`— Turno de Kaiser el Liche —`);
    kaiserTurno(this);
    if (this.revisarFin()) return;
    this.finDeTurnoUnidades(1);
    if (this.revisarFin()) return;
    if (this.r.ronda >= this.r.max_rondas) {
      this.terminar("derrota", "rondas");
      return;
    }
    this.empezarFaseEquipo();
  }

  /** Lo mismo que hace el motor al terminar un turno, para las cartas de un lado. */
  finDeTurnoUnidades(side: number) {
    const m = this.m;
    for (const u of m.getUnits(side)) {
      const dueno = side === 0 ? this.r.jug.find((j) => j.puesto === this.r.dueno[String(u.id)]) ?? null : null;
      this.conRanura(dueno, () => {
        m.onTurnEnd(u);
        if (m.getUnit(u.row, u.col) !== u) return;
        const burn = this.s.terrain_owner?.[u.row]?.[u.col] === u.side ? 0 : terrainBurn(m.terrain(u.row, u.col));
        if (burn > 0) m.statusDamage(u, Math.max(1, gdRound((u.max_health * burn) / 100)), side === 0 ? "Fuego del Trono" : terrainName(m.terrain(u.row, u.col)));
        if (u.burn_turns > 0 && m.getUnit(u.row, u.col) === u) { u.burn_turns -= 1; m.statusDamage(u, kwValue("quemadura"), "Quemadura"); }
        if (u.bleed_turns > 0) u.bleed_turns -= 1;
      });
    }
  }

  // ---------- Jugadores: daño directo, caída ----------
  danarJugador(j: RaidJug, cant: number, fuente: string) {
    if (j.cayo || cant <= 0) return;
    j.player.life = Math.max(0, j.player.life - cant);
    this.emit("raid_dano_jugador", { puesto: j.puesto, dano: cant, vida: j.player.life, fuente });
    this.m.log(`${fuente}: ${j.nombre} pierde ${cant} de vida (${j.player.life}).`);
    if (j.player.life <= 0) this.caer(j, "vida");
    else if (!j.critico_avisado && j.player.life <= cfg.starting_life / 4) {
      j.critico_avisado = true;
      this.dialogo(this.dialogoDe("jugador_critico", 0.7));
    }
  }
  caer(j: RaidJug, motivo: string) {
    if (j.cayo && motivo !== "abandono") return;
    const yaCaido = j.cayo;
    j.cayo = true;
    j.listo = true;
    if (yaCaido) return;
    // Sus cartas se vuelven polvo.
    for (const u of this.m.getUnits(0)) {
      if (this.r.dueno[String(u.id)] !== j.puesto) continue;
      this.s.units[u.row][u.col] = null;
      this.emit("destroy", { side: 0, row: u.row, col: u.col });
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const t = this.s.traps[r][c];
      if (t && t.side === 0 && (t as Trap & { dueno?: number }).dueno === j.puesto) this.s.traps[r][c] = null;
    }
    this.emit("raid_caida", { puesto: j.puesto, motivo });
    this.m.log(motivo === "abandono" ? `${j.nombre} abandonó la incursión.` : `¡${j.nombre} cayó ante Kaiser!`);
    if (motivo !== "abandono") this.dialogo(this.dialogoDe("caida"), true);
    this.revisarFin();
  }

  // ---------- Fases (por % de vida de Kaiser) ----------
  actualizarFase() {
    const pct = (100 * this.s.players[1].life) / this.r.vida_max;
    const maxFases = Math.max(2, Math.min(4, Math.trunc(this.dif("fases", 4))));
    let fase = 1;
    for (const umbral of this.r.fases_pct) if (pct <= umbral) fase += 1;
    // Con menos fases configuradas se salta directo a la final.
    if (maxFases < 4 && fase > 1) fase = Math.min(4, fase + (4 - maxFases));
    fase = Math.min(4, fase);
    while (this.r.fase < fase && this.s.players[1].life > 0) {
      this.r.fase += 1;
      this.emit("raid_fase", { fase: this.r.fase, nombre: FASES_NOMBRE[this.r.fase] });
      this.m.log(`— Fase ${this.r.fase}: ${FASES_NOMBRE[this.r.fase]} —`);
      this.dialogo(`f${this.r.fase}`, true);
    }
  }

  // ---------- Final ----------
  revisarFin(): boolean {
    if (this.r.fin) return true;
    if (this.s.players[1].life <= 0) {
      this.s.players[1].life = 0;
      this.terminar("victoria", "kaiser_derrotado");
      return true;
    }
    if (this.vivos().length === 0) {
      this.terminar("derrota", this.r.jug.every((j) => j.abandono) ? "abandono" : "grupo_caido");
      return true;
    }
    this.s.winner = -1;
    return false;
  }
  terminar(estado: "victoria" | "derrota", motivo: string) {
    if (this.r.fin) return;
    this.r.fin = { estado, motivo };
    this.s.winner = estado === "victoria" ? 0 : 1;
    this.s.current_side = -1;
    if (estado === "victoria") {
      this.dialogo(this.elegir(["d47", "d48", "d49", "d50"]), true);
      this.emit("raid_fin", { estado, motivo });
      this.m.log("¡KAISER EL LICHE HA CAÍDO! La incursión es un éxito.");
    } else {
      this.dialogo(this.dialogoDe("grupo_cae"), true);
      this.emit("raid_fin", { estado, motivo });
      this.m.log(motivo === "rondas" ? "Kaiser resistió todas las rondas: la incursión fracasó." : "El grupo cayó ante Kaiser el Liche.");
    }
  }

  // ---------- Invocación de esbirros ----------
  invocar(cuantos: number, inicial = false) {
    const fase = this.r.fase;
    const tipos = fase <= 1 ? ["esqueleto_kaiser"] : fase === 2 ? ["esqueleto_kaiser", "caballero_osario", "espectro_plaga"]
      : ["caballero_osario", "espectro_plaga", "guardia_corona"];
    const maxEsbirros = 4 + this.r.jug.length;
    const libres: [number, number][] = [];
    for (const row of [3, 4, 5]) for (let c = 0; c < COLS; c++) if (this.m.isFree(row, c) && !this.m.getTrap(row, c)) libres.push([row, c]);
    const creados: Record<string, unknown>[] = [];
    const inten = this.dif("intensidad", 1);
    const dano = this.dif("dano", 1);
    for (let i = 0; i < cuantos && libres.length && this.m.getUnits(1).length < maxEsbirros; i++) {
      // Prefiere la fila 3 (frente) y columnas con jugadores enfrente.
      libres.sort((a, b) => a[0] - b[0] || Math.abs(a[1] - 3) - Math.abs(b[1] - 3));
      const idx = Math.min(libres.length - 1, this.rnd(Math.min(3, libres.length)));
      const [row, col] = libres.splice(idx, 1)[0];
      const id = this.elegir(tipos);
      const c = cardOf(id);
      const vida = Math.max(50, Math.round((c.h * inten) / 10) * 10);
      const u: Unit = {
        id: this.s.next_unit_id++, card: id, side: 1, row, col, health: vida, max_health: vida,
        placed_turn: inicial ? 0 : this.s.turn_number, attacked_this_turn: false, moved_this_turn: false, equipment: [],
        bonus_attack: Math.round(c.a * (dano - 1)), bonus_defense: 0, shield: 0, defense_penalty: 0, stunned_turn: -1, frozen_turn: -1,
        poison_turns: 0, burn_turns: 0, bleed_turns: 0, has_attacked: false, rooted_until: -1, trapped_until: -1,
        attack_penalty: 0, last_move_dir: [0, 0],
      };
      this.s.units[row][col] = u;
      this.emit("place", { side: 1, row, col });
      creados.push({ row, col, carta: id });
    }
    if (creados.length) {
      this.m.log(`Kaiser alza ${creados.length} ${creados.length === 1 ? "esbirro" : "esbirros"} de entre los muertos.`);
      this.emit("raid_habilidad", { id: "invocar", nombre: HABILIDADES.invocar, celdas: creados.map((x) => [x.col, x.row]) });
    }
    return creados.length;
  }

  // ---------- Vista para un participante ----------
  vistaPara(uid: string, desde: number, version: number) {
    const j = this.jug(uid);
    const v = this.conRanura(j, () => vista(this.s, 0, desde, version)) as Record<string, unknown>;
    v.names = [j?.nombre ?? "Vos", "Kaiser el Liche"];
    v.turn_deadline = this.s.current_side === 0 ? this.r.deadline : 0;
    v.winner = this.r.fin ? (this.r.fin.estado === "victoria" ? 0 : 1) : -1;
    v.raid = {
      mi_puesto: j?.puesto ?? -1, ronda: this.r.ronda, max_rondas: this.r.max_rondas, fase: this.r.fase,
      fase_nombre: FASES_NOMBRE[this.r.fase], vida: this.s.players[1].life, vida_max: this.r.vida_max,
      dificultad: String(this.r.dif.nombre ?? ""), jugadores_total: this.r.jug.length, fin: this.r.fin,
      deadline: this.r.deadline, filas: ROWS, columnas: COLS, filas_aliadas: 3,
      dueno: this.r.dueno,
      jugadores: this.r.jug.map((x) => ({
        puesto: x.puesto, nombre: x.nombre, vida: x.player.life, vida_max: cfg.starting_life, mana: x.player.mana,
        mano: x.player.hand.length, mazo: x.player.deck.length, listo: x.listo, cayo: x.cayo, abandono: x.abandono,
        conectado: x.conectado, dano: x.dano, yo: x.uid === uid,
      })),
    };
    return v;
  }
  progreso() {
    return {
      vida: this.s.players[1].life, fase: this.r.fase, ronda: this.r.ronda,
      jugadores: this.r.jug.map((j) => ({ usuario: j.uid, dano: j.dano, cayo: j.cayo })),
    };
  }
}

// ----------------------------------------------------------------------------- RaidBossAI
/** Turno de Kaiser: esbirros, ataque básico, habilidades especiales según fase, vida y campo. */
export function kaiserTurno(R: RaidMotor) {
  const m = R.m, r = R.r;
  r.turnos_kaiser += 1;
  const dano = R.dif("dano", 1), inten = R.dif("intensidad", 1);
  const vivos = () => R.vivos();
  if (r.turnos_kaiser === 1) R.dialogo(R.dialogoDe("inicio"), true);
  // 1) Los esbirros avanzan y atacan (los más adelantados primero).
  const esbirros = m.getUnits(1).sort((a, b) => a.row - b.row);
  for (const u of esbirros) {
    if (r.fin || !m.alive(u)) continue;
    esbirroActua(R, u);
    if (R.revisarFin()) return;
  }
  // 2) Ataque básico: Proyectil de Alma contra la carta más peligrosa (o un jugador).
  proyectil(R, Math.round(150 * dano * inten));
  if (R.revisarFin()) return;
  // 3) Mano del Rey: castiga a quien asalta la cripta (filas 4 a 6), sobre todo al trono.
  const enTrono = m.getUnits(0).filter((u) => u.row >= ROWS - 3).sort((a, b) => b.row - a.row).slice(0, 3);
  if (enTrono.length && m.randomInt(0, 99) < 70) {
    const golpe = Math.round(170 * dano * inten);
    const objetivos = enTrono.map((u) => ({ row: u.row, col: u.col, dano: golpe }));
    R.emit("raid_habilidad", { id: "mano_rey", nombre: HABILIDADES.mano_rey, celdas: objetivos.map((o) => [o.col, o.row]), objetivos });
    for (const u of enTrono) m.effectDamage(u, golpe, HABILIDADES.mano_rey, 1);
    if (R.revisarFin()) return;
  }
  // 3b) Sentencia: el fuego verde de su cráneo busca la vida de los jugadores
  //     (uno por turno, uno más en la fase 3 y otro en la final).
  const sentenciados = Math.min(vivos().length, 1 + (r.fase >= 3 ? 1 : 0) + (r.fase >= 4 ? 1 : 0));
  if (sentenciados > 0) {
    const lista = [...vivos()];
    const elegidos: RaidJug[] = [];
    for (let i = 0; i < sentenciados && lista.length; i++) elegidos.push(lista.splice(R.rnd(lista.length), 1)[0]);
    R.emit("raid_habilidad", { id: "sentencia", nombre: HABILIDADES.sentencia, jugadores: elegidos.map((j) => ({ puesto: j.puesto })) });
    for (const j of elegidos) R.danarJugador(j, Math.round(R.dif("dano_directo", 60) * dano), HABILIDADES.sentencia);
    if (R.revisarFin()) return;
  }
  // 4) Habilidades especiales (cada `habilidad_cada` turnos; en la fase final, dos por turno).
  r.cd.especial = Math.max(0, (r.cd.especial ?? 0) - 1);
  r.cd.invocar = Math.max(0, (r.cd.invocar ?? 0) - 1);
  const especiales = r.fase >= 4 ? 2 : r.cd.especial === 0 ? 1 : 0;
  for (let i = 0; i < especiales && !r.fin; i++) {
    const h = elegirHabilidad(R);
    if (!h) break;
    if (i === 0 && h !== "invocar") R.dialogo(R.dialogoDe("habilidad", 0.6));
    usarHabilidad(R, h);
    if (R.revisarFin()) return;
  }
  if (especiales > 0) r.cd.especial = Math.max(1, Math.trunc(R.dif("habilidad_cada", 2)));
  if (r.cd.invocar === 0) {
    if (R.invocar(Math.trunc(R.dif("invocar_cantidad", 2)))) R.dialogo(R.dialogoDe("habilidad", 0.4));
    r.cd.invocar = Math.max(1, Math.trunc(R.dif("invocar_cada", 3)));
  }
  // 5) Fase final: el Último Aliento sacude todo el campo cada turno.
  if (r.fase >= 4 && !r.fin) usarHabilidad(R, "ultimo_aliento");
  if (R.revisarFin()) return;
  // 6) Frases según cómo va el combate.
  const pctK = (100 * m.s.players[1].life) / r.vida_max;
  const vidaGrupo = vivos().reduce((t, j) => t + j.player.life, 0) / Math.max(1, r.jug.length * cfg.starting_life);
  if (pctK <= 25) R.dialogo(R.dialogoDe("debil", 0.5));
  else if (vidaGrupo <= 0.35 || vivos().length <= r.jug.length / 2) R.dialogo(R.dialogoDe("ventaja", 0.5));
  else R.dialogo(R.dialogoDe("activo", 0.35));
}

function esbirroActua(R: RaidMotor, u: Unit) {
  const m = R.m;
  const atacar = () => {
    if (m.getAttackProblem(u)) return false;
    const objetivos = m.getAttackTargets(u);
    if (objetivos.length) {
      objetivos.sort((a, b) => a.health - b.health);
      m.attack(1, u.id, objetivos[0].id);
      return true;
    }
    if (m.canAttackPlayer(u)) {
      // Invadió la última fila del grupo: golpea la vida de un jugador.
      const vivos = R.vivos();
      if (!vivos.length) return false;
      vivos.sort((a, b) => a.player.life - b.player.life);
      const j = vivos[0];
      const antes = j.player.life;
      R.conRanura(j, () => m.attack(1, u.id, -1));
      const perdio = antes - j.player.life;
      if (perdio > 0) {
        R.emit("raid_dano_jugador", { puesto: j.puesto, dano: perdio, vida: j.player.life, fuente: m.card(u).n });
        if (j.player.life <= 0) R.caer(j, "vida");
      }
      return true;
    }
    return false;
  };
  if (atacar()) return;
  if (!m.alive(u)) return;
  // Avanza hacia el campo del grupo (fila 0), prefiriendo acercarse a cartas enemigas.
  const destinos = m.getMoveTargets(u);
  if (destinos.length) {
    const enemigos = m.getUnits(0);
    const dist = ([c, rr]: [number, number]) => {
      let best = rr * 2;
      for (const e of enemigos) best = Math.min(best, Math.abs(e.row - rr) + Math.abs(e.col - c));
      return best;
    };
    destinos.sort((a, b) => dist(a) - dist(b) || a[1] - b[1]);
    const [col, row] = destinos[0];
    if (row <= u.row) m.moveUnit(1, u.id, row, col);
  }
  if (m.alive(u)) atacar();
}

function proyectil(R: RaidMotor, golpe: number) {
  const m = R.m;
  const cartas = m.getUnits(0);
  if (cartas.length) {
    // La más peligrosa: la que más pega, desempata la más cercana al trono.
    cartas.sort((a, b) => m.effectiveAttack(b) - m.effectiveAttack(a) || b.row - a.row);
    const u = cartas[0];
    R.emit("raid_habilidad", { id: "proyectil", nombre: HABILIDADES.proyectil, celdas: [[u.col, u.row]], objetivos: [{ row: u.row, col: u.col, dano: golpe }] });
    m.effectDamage(u, golpe, HABILIDADES.proyectil, 1);
    return;
  }
  const vivos = R.vivos();
  if (!vivos.length) return;
  const j = R.elegir(vivos);
  R.emit("raid_habilidad", { id: "proyectil", nombre: HABILIDADES.proyectil, jugadores: [{ puesto: j.puesto }] });
  R.danarJugador(j, Math.round(R.dif("dano_directo", 60) * R.dif("dano", 1)), HABILIDADES.proyectil);
}

function elegirHabilidad(R: RaidMotor): string | null {
  const m = R.m, r = R.r;
  const cartas = m.getUnits(0);
  const opciones: [string, number][] = [];
  const esbirros = m.getUnits(1).length;
  if (r.fase >= 1) opciones.push(["proyectil", 2]);
  if (esbirros < 3) opciones.push(["invocar", 4]);
  if (r.fase >= 2) {
    if (cartas.length >= 2) opciones.push(["ola", 4]);
    if (cartas.length >= 1) opciones.push(["maldicion", 3], ["manos", 3]);
  }
  if (r.fase >= 3) {
    opciones.push(["corona", 4]);
    if (cartas.length >= 3) opciones.push(["lluvia", 4]);
    if ((100 * m.s.players[1].life) / r.vida_max < 40 && (r.cd.drenar ?? 0) <= r.turnos_kaiser) opciones.push(["drenar", 2]);
  }
  if (!opciones.length) return null;
  const total = opciones.reduce((t, [, p]) => t + p, 0);
  let x = m.randomInt(0, total - 1);
  for (const [h, p] of opciones) { if (x < p) return h; x -= p; }
  return opciones[0][0];
}

/** Centros donde hay más cartas del grupo (para las áreas de 3×3). */
function centrosDensos(R: RaidMotor, n: number): [number, number][] {
  const m = R.m;
  const puntajes: [number, number, number][] = [];
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const cuenta = m.areaCells("3x3", row, col).filter(([c, rr]) => m.getUnit(rr, c)?.side === 0).length;
    if (cuenta) puntajes.push([cuenta, row, col]);
  }
  puntajes.sort((a, b) => b[0] - a[0]);
  const out: [number, number][] = [];
  for (const [, row, col] of puntajes) {
    if (out.some(([r2, c2]) => Math.abs(r2 - row) <= 1 && Math.abs(c2 - col) <= 1)) continue;
    out.push([row, col]);
    if (out.length >= n) break;
  }
  return out;
}

export function usarHabilidad(R: RaidMotor, h: string) {
  const m = R.m, r = R.r;
  const dano = R.dif("dano", 1), inten = R.dif("intensidad", 1), area = Math.max(1, Math.trunc(R.dif("area", 1)));
  const golpear = (cells: [number, number][], cant: number) => {
    const objetivos: Record<string, unknown>[] = [];
    for (const [c, rr] of cells) {
      const u = m.getUnit(rr, c);
      if (u && u.side === 0) objetivos.push({ row: rr, col: c, dano: cant });
    }
    return objetivos;
  };
  switch (h) {
    case "proyectil": proyectil(R, Math.round(150 * dano * inten)); return;
    case "invocar": R.invocar(Math.trunc(R.dif("invocar_cantidad", 2)) + 1); return;
    case "ola": {
      // Una fila (o más, según el área) del campo del grupo, la más poblada primero.
      const filas = [0, 1, 2, 3, 4, 5, 6].map((row) => [row, m.getUnits(0).filter((u) => u.row === row).length])
        .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, Math.min(2, area)).map(([row]) => row);
      const celdas: [number, number][] = [];
      for (const row of filas) for (let c = 0; c < COLS; c++) celdas.push([c, row]);
      const cant = Math.round(110 * inten);
      const objetivos = golpear(celdas, cant);
      R.emit("raid_habilidad", { id: "ola", nombre: HABILIDADES.ola, celdas, objetivos });
      for (const o of objetivos) { const u = m.getUnit(o.row as number, o.col as number); if (u) m.effectDamage(u, cant, HABILIDADES.ola, 1); }
      return;
    }
    case "maldicion": {
      const cartas = m.getUnits(0).sort((a, b) => m.effectiveAttack(b) - m.effectiveAttack(a)).slice(0, area + 1);
      const v = Math.round(40 * inten);
      R.emit("raid_habilidad", { id: "maldicion", nombre: HABILIDADES.maldicion, celdas: cartas.map((u) => [u.col, u.row]),
        objetivos: cartas.map((u) => ({ row: u.row, col: u.col, dano: 0 })) });
      for (const u of cartas) {
        m.addFx(u, "atkmenos", v, m.rivalTurns(1, 2));
        m.log(`${m.card(u).n} queda maldita: −${v} de ataque (${HABILIDADES.maldicion}).`);
      }
      return;
    }
    case "manos": {
      const cartas = m.getUnits(0).sort((a, b) => b.row - a.row).slice(0, area + 1);
      const cant = Math.round(60 * inten);
      R.emit("raid_habilidad", { id: "manos", nombre: HABILIDADES.manos, celdas: cartas.map((u) => [u.col, u.row]),
        objetivos: cartas.map((u) => ({ row: u.row, col: u.col, dano: cant })) });
      for (const u of cartas) { m.root(u, 1, HABILIDADES.manos); m.effectDamage(u, cant, HABILIDADES.manos, 1); }
      return;
    }
    case "lluvia": {
      const centros = centrosDensos(R, area);
      const cant = Math.round(130 * inten);
      const celdas: [number, number][] = [];
      for (const [row, col] of centros) celdas.push(...m.areaCells("3x3", row, col));
      const objetivos = golpear(celdas, cant);
      R.emit("raid_habilidad", { id: "lluvia", nombre: HABILIDADES.lluvia, celdas, objetivos });
      for (const o of objetivos) { const u = m.getUnit(o.row as number, o.col as number); if (u && u.side === 0) m.effectDamage(u, cant, HABILIDADES.lluvia, 1); }
      return;
    }
    case "corona": {
      const cant = Math.round(80 * inten);
      const cartas = m.getUnits(0);
      R.emit("raid_habilidad", { id: "corona", nombre: HABILIDADES.corona, celdas: cartas.map((u) => [u.col, u.row]),
        objetivos: cartas.map((u) => ({ row: u.row, col: u.col, dano: cant })), jugadores: R.vivos().map((j) => ({ puesto: j.puesto })) });
      for (const u of cartas) m.effectDamage(u, cant, HABILIDADES.corona, 1);
      for (const j of R.vivos()) R.danarJugador(j, Math.round(R.dif("dano_directo", 60) * dano), HABILIDADES.corona);
      return;
    }
    case "drenar": {
      const cura = Math.round(r.vida_max * 0.04 * inten);
      m.s.players[1].life = Math.min(r.vida_max, m.s.players[1].life + cura);
      r.cd.drenar = r.turnos_kaiser + 4;
      R.emit("raid_habilidad", { id: "drenar", nombre: HABILIDADES.drenar, cura, vida: m.s.players[1].life });
      m.log(`Kaiser devora almas y recupera ${cura} de vida.`);
      R.dialogo("d33");
      return;
    }
    case "ultimo_aliento": {
      const cant = Math.round(55 * inten);
      const cartas = m.getUnits(0);
      R.emit("raid_habilidad", { id: "ultimo_aliento", nombre: HABILIDADES.ultimo_aliento, celdas: cartas.map((u) => [u.col, u.row]),
        objetivos: cartas.map((u) => ({ row: u.row, col: u.col, dano: cant })), temblor: true });
      for (const u of cartas) m.effectDamage(u, cant, HABILIDADES.ultimo_aliento, 1);
      for (const j of R.vivos()) R.danarJugador(j, Math.round(30 * dano), HABILIDADES.ultimo_aliento);
      return;
    }
  }
}

// =============================================================================
// Maledicta TCG · Edge Function "raid" (Supabase) — Kaiser el Liche
//
// Única autoridad de las incursiones. Pedido (POST, con la sesión del jugador):
//   { incursion: uuid, desde?: versión que ya tiene el juego, accion?: { type: ... }, protocolo: 1 }
// Respuesta: { ok, error?, vista, incursion }   (la vista trae solo lo que ese jugador puede ver)
//
// Cada jugada se guarda con control de versión (raid_guardar): si otra jugada del grupo
// se guardó al mismo tiempo, se vuelve a leer y se reintenta. Nunca se aplican dos a la vez,
// el daño no se duplica y el resultado se registra una sola vez (raid_finalizar).
// La clave de servicio la pone Supabase como variable de entorno: nunca sale del servidor.
// =============================================================================

const RAID_PROTOCOLO = 1;
const RAID_MAX_HISTORIAL = 60;
const RAID_ACCIONES = new Set(["sell", "mulligan", "place", "cast", "set_spell", "activate", "move", "attack", "equip",
  "cast_field", "set_trap", "draw", "end_turn", "listo", "place_extra", "elegir"]);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESIONES = new Map<string, { uid: string; vence: number }>();

function venceToken(token: string): number {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(atob(parte + "=".repeat((4 - parte.length % 4) % 4))).exp) * 1000 || 0;
  } catch {
    return 0;
  }
}
async function usuarioDe(token: string): Promise<string | null> {
  const guardada = SESIONES.get(token);
  if (guardada && guardada.vence > Date.now() + 5000) return guardada.uid;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return null;
  const vence = Math.min(venceToken(token), Date.now() + 10 * 60 * 1000);
  if (SESIONES.size > 2000) SESIONES.clear();
  SESIONES.set(token, { uid: data.user.id, vence });
  return data.user.id;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder({ ok: false, error: "Método no permitido." }, 405);
  try {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token) return responder({ ok: false, error: "Tenés que iniciar sesión." }, 401);
    const uid = await usuarioDe(token);
    if (!uid) return responder({ ok: false, error: "Tu sesión venció. Volvé a iniciar sesión." }, 401);
    let cuerpo: Record<string, unknown>;
    try {
      cuerpo = await req.json();
    } catch {
      return responder({ ok: false, error: "Pedido inválido." }, 400);
    }
    if (cuerpo.protocolo !== undefined && Number(cuerpo.protocolo) !== RAID_PROTOCOLO)
      return responder({ ok: false, error: "Versión incompatible: actualizá el juego." }, 409);
    const incursionId = String(cuerpo.incursion ?? cuerpo.partida ?? "");
    if (!UUID.test(incursionId)) return responder({ ok: false, error: "Incursión inválida." }, 400);
    const desde = Number.isFinite(Number(cuerpo.desde)) ? Math.trunc(Number(cuerpo.desde)) : -1;
    const accion = (cuerpo.accion && typeof cuerpo.accion === "object") ? cuerpo.accion as Record<string, unknown> : null;
    if (accion && !RAID_ACCIONES.has(String(accion.type ?? ""))) return responder({ ok: false, error: "Acción desconocida." }, 400);

    for (let intento = 0; intento < 6; intento++) {
      const { data: fila, error } = await admin.rpc("raid_leer", { p_incursion: incursionId });
      if (error) throw error;
      if (!fila) return responder({ ok: false, error: "La incursión no existe." }, 404);
      const inc = fila.incursion as Record<string, unknown>;
      const est = fila.estado as Record<string, unknown>;
      const parts = (Array.isArray(fila.participantes) ? fila.participantes : []) as Record<string, unknown>[];
      if (!parts.some((p) => p.usuario === uid)) return responder({ ok: false, error: "No participás de esta incursión." }, 403);
      if (inc.estado === "lobby") return responder({ ok: false, error: "La batalla todavía no empezó.", incursion: inc });
      const version = Number(inc.version);
      const enCurso = inc.estado === "en_curso";
      const guardado = est.estado_juego as RaidEstado | null;
      let creada = false;
      let R: RaidMotor;
      if (!guardado) {
        if (!enCurso) return responder({ ok: !accion, error: accion ? "La incursión terminó." : undefined, incursion: inc });
        R = raidCrear(parts.map((p) => ({ uid: String(p.usuario), puesto: Number(p.puesto), nombre: String(p.nombre) })),
          (est.mazos ?? {}) as Record<string, string[]>, (inc.dificultad ?? {}) as Record<string, unknown>, Number(est.semilla) | 0);
        creada = true;
      } else {
        R = new RaidMotor(guardado);
      }
      const s = R.s;
      const eventos: Ev[] = [];
      const logs: string[] = [];
      const recolectar = () => {
        eventos.push(...R.m.events);
        logs.push(...R.m.logs);
        R.m.events = [];
        R.m.logs = [];
      };
      let error_accion = "";
      if (enCurso && !R.r.fin) {
        R.sincronizar(parts.map((p) => ({ usuario: String(p.usuario), conectado: !!p.conectado, salio: (p.salio as string) ?? null })));
        R.tick(Date.now());
        if (accion) error_accion = R.accion(uid, accion);
        R.quizasAvanzar();
        recolectar();
      } else if (accion) {
        error_accion = "La incursión terminó.";
      }
      recolectar();
      const cambio = creada || eventos.length > 0 || logs.length > 0;
      let versionFinal = version;
      if (cambio && enCurso) {
        const nueva = version + 1;
        s.historial.push({ v: nueva, events: eventos, logs });
        if (s.historial.length > RAID_MAX_HISTORIAL) s.historial.splice(0, s.historial.length - RAID_MAX_HISTORIAL);
        const { data: v, error: e2 } = await admin.rpc("raid_guardar", {
          p_incursion: incursionId, p_version: version, p_estado: s, p_usuario: uid,
          p_accion: accion && !error_accion ? accion : null, p_progreso: R.progreso(),
          p_fin: R.r.fin ? { estado: R.r.fin.estado, motivo: R.r.fin.motivo } : null,
        });
        if (e2) throw e2;
        if (Number(v) < 0) continue;         // otra jugada se guardó antes: releer y reintentar
        versionFinal = Number(v);
      }
      return responder({
        ok: !error_accion, error: error_accion || undefined,
        vista: R.vistaPara(uid, desde, versionFinal),
        incursion: { id: inc.id, estado: R.r.fin ? (R.r.fin.estado) : inc.estado, motivo: R.r.fin?.motivo ?? inc.motivo, version: versionFinal },
      });
    }
    return responder({ ok: false, error: "El servidor está ocupado, probá de nuevo." }, 409);
  } catch (e) {
    console.error("raid:", e);
    try {
      await admin.from("mp_errores").insert({ contexto: "edge:raid", mensaje: String((e as Error)?.message ?? e).slice(0, 1000) });
    } catch { /* sin registro */ }
    return responder({ ok: false, error: "Error del servidor de la incursión." }, 500);
  }
});
