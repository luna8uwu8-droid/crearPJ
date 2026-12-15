// Maledicta TCG · Edge Function "combate-bot" (archivo único generado: datos + motor + IA de bots + servidor).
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

export const ROWS = 6;
export const COLS = 5;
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
// Maledicta TCG · IA de los bots (PvE). Corre en el SERVIDOR con el mismo motor
// de combate que el PvP: el bot elige entre las jugadas LEGALES que el motor
// acepta y no tiene ventajas (misma vida, maná, mano y reglas que el jugador).
//
// Cómo decide: genera las jugadas posibles, prueba cada una sobre una COPIA del
// estado (sin ver la mano ni las trampas escondidas del rival, y con el azar
// cambiado para no "adivinar" robos) y puntúa el resultado. La dificultad cambia
// la calidad de la decisión: errores, ruido, anticipación y profundidad.
// El estilo táctico cambia qué valora (daño, defensa, control, sinergias).
// =============================================================================

type Dificultad = {
  errores: number;      // probabilidad de jugar algo al azar en vez de lo mejor
  ruido: number;        // imprecisión al comparar jugadas
  corte: number;        // probabilidad de terminar el turno antes de tiempo (mal manejo de maná)
  anticipa: boolean;    // evalúa qué le puede hacer el rival en su próximo turno
  profundidad: 1 | 2;   // 2 = prueba combinaciones de dos jugadas
  terreno: boolean;     // entiende los efectos del terreno y de las magias del Grimorio
  usaGrimorio: number;  // 0..1: qué tanto considera magias y trampas
  maxSim: number;       // simulaciones por turno (tope de cálculo)
  beam: number;         // con profundidad 2: cuántas opciones se miran a fondo
  plan?: boolean;       // planifica el turno completo desde cada opción
  pasosPlan?: number;   // largo del plan del turno
  tiempo?: number;      // ms máximos por turno
};

const DIFICULTADES: Record<number, Dificultad> = {
  1: { errores: 0.35, ruido: 9, corte: 0.12, anticipa: false, profundidad: 1, terreno: false, usaGrimorio: 0.35, maxSim: 220, beam: 0 },
  2: { errores: 0.15, ruido: 4.5, corte: 0.12, anticipa: false, profundidad: 1, terreno: false, usaGrimorio: 0.65, maxSim: 400, beam: 0 },
  3: { errores: 0.05, ruido: 1.6, corte: 0.03, anticipa: false, profundidad: 1, terreno: true, usaGrimorio: 1, maxSim: 700, beam: 0 },
  4: { errores: 0.0, ruido: 0.6, corte: 0, anticipa: true, profundidad: 2, terreno: true, usaGrimorio: 1, maxSim: 1000, beam: 3 },
  5: { errores: 0.0, ruido: 0.15, corte: 0, anticipa: true, profundidad: 2, terreno: true, usaGrimorio: 1, maxSim: 4000, beam: 5, plan: true },
  // 6 = MAESTRO (solo Ranked): sin errores y casi sin ruido; planifica el turno entero
  // (hasta 8 jugadas encadenadas) desde las 8 mejores aperturas, con 6 veces más
  // cálculo que el Experto. En pruebas locales le gana ~70% de las partidas al Experto.
  6: { errores: 0.0, ruido: 0.03, corte: 0, anticipa: true, profundidad: 2, terreno: true, usaGrimorio: 1, maxSim: 24000, beam: 8, plan: true,
       pasosPlan: 8, tiempo: 1500 },
};


type Estilo = { dano: number; vida: number; unidades: number; avance: number; amenaza: number; mano: number;
  trampas: number; equipo: number; mana: number };
const ESTILOS: Record<string, Estilo> = {
  agresivo:    { dano: 1.7, vida: 0.6, unidades: 0.9, avance: 1.4, amenaza: 0.5, mano: 0.6, trampas: 0.5, equipo: 1.0, mana: 0.3 },
  defensivo:   { dano: 0.8, vida: 1.7, unidades: 1.3, avance: 0.2, amenaza: 1.6, mano: 1.0, trampas: 1.0, equipo: 1.0, mana: 0.5 },
  control:     { dano: 1.0, vida: 1.1, unidades: 1.3, avance: 0.5, amenaza: 1.1, mano: 1.2, trampas: 2.0, equipo: 0.9, mana: 0.4 },
  equilibrado: { dano: 1.1, vida: 1.1, unidades: 1.1, avance: 0.8, amenaza: 1.0, mano: 0.9, trampas: 1.0, equipo: 1.1, mana: 0.4 },
  estrategico: { dano: 1.2, vida: 1.0, unidades: 1.2, avance: 0.8, amenaza: 1.2, mano: 1.0, trampas: 1.2, equipo: 1.8, mana: 0.4 },
};

type Jugada = Record<string, unknown> & { type: string };

const TIPO = { PERSONAJE: 0, MAGIA_RAPIDA: 1, MAGIA_RELOJ: 2, EQUIPO: 3, GRIMORIO: 4, TRAMPA: 5 };
const SUELOS = ["tierra", "fango", "hielo", "nieve", "arena"];

// Copia del estado para probar jugadas. Lo que el bot no puede saber se oculta.
function copiaPrivada(s: Estado, lado: number): Estado {
  const c = structuredClone({ ...s, historial: [], log: [] }) as Estado;
  const rival = 1 - lado;
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
    const t = c.traps[r][k];
    if (t && t.side === rival && !t.revealed) c.traps[r][k] = null;
  }
  // La mano del rival no se conoce: se reemplaza por cartas genéricas (solo importa cuántas tiene).
  const generica = Object.keys(DATOS.cartas)[0];
  c.players[rival].hand = c.players[rival].hand.map(() => generica);
  c.rng = (Math.random() * 2147483647) | 0;
  return c;
}

function motorDe(s: Estado): Motor {
  const m = new Motor(s);
  return m;
}

// Todas las jugadas legales del lado (sin terminar el turno).
function jugadas(m: Motor, lado: number, d: Dificultad): Jugada[] {
  const out: Jugada[] = [];
  if (m.s.winner >= 0 || m.s.current_side !== lado) return out;
  const pl = m.player(lado);
  // Elección pendiente (Zhaerys con Diaval): solo se puede elegir dónde colocar la carta.
  if (pl.eleccion?.length) {
    pl.eleccion.forEach((id, i) => {
      for (const [k, r] of m.placeTargetsFor(lado, id, 0)) out.push({ type: "elegir", index: i, row: r, col: k });
    });
    if (!out.length) out.push({ type: "elegir", index: -1 });
    return out;
  }
  // Tokens del mazo extra (gratis si está la carta que los invoca).
  (pl.extra ?? []).forEach((id, i) => {
    if (i > 0 && pl.extra![i - 1] === id) return;
    for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++)
      if (!m.getExtraProblem(lado, i, r, k)) out.push({ type: "place_extra", index: i, row: r, col: k });
  });
  const vistos = new Set<string>();
  pl.hand.forEach((id, hi) => {
    if (!id || vistos.has(id)) return;
    vistos.add(id);
    const c = cardOf(id);
    if (!c) return;
    if (c.t === TIPO.PERSONAJE) {
      for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++)
        if (!m.getPlaceProblem(lado, hi, r, k)) out.push({ type: "place", hand_index: hi, row: r, col: k });
    } else if (c.t === TIPO.EQUIPO) {
      for (const u of m.getUnits(lado))
        if (!m.getEquipProblem(lado, hi, u.id)) out.push({ type: "equip", hand_index: hi, unit_id: u.id });
    } else if (c.t === TIPO.GRIMORIO) {
      if (Math.random() > d.usaGrimorio || pl.magia_turno) return;
      // Reforma 13/12/2026: Dominio Elemental elige suelo y Dominio de las Dunas elige dirección.
      const opciones = gLogic(id) === "dominio" ? SUELOS : gLogic(id) === "dunas" ? DIRECCIONES : [""];
      for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++)
        for (const op of opciones)
          if (!m.getMagicProblem(lado, hi, r, k, op)) out.push({ type: "cast_field", hand_index: hi, row: r, col: k, ...(op ? { choice: op } : {}) });
    } else if (c.t === TIPO.TRAMPA) {
      if (Math.random() > d.usaGrimorio || pl.trampa_turno) return;
      for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++)
        if (!m.getTrapProblem(lado, hi, r, k)) out.push({ type: "set_trap", hand_index: hi, row: r, col: k });
    } else if (c.t === TIPO.MAGIA_RAPIDA || c.t === TIPO.MAGIA_RELOJ) {
      if (pl.mana >= c.c) out.push({ type: "cast", hand_index: hi });
    }
    if (m.canSell(lado)) out.push({ type: "sell", hand_index: hi });
  });
  pl.magic_zone.forEach((id, slot) => {
    if (id && pl.mana >= cardOf(id).c) out.push({ type: "activate", slot });
  });
  for (const u of m.getUnits(lado)) {
    if (!m.getAttackProblem(u)) {
      for (const t of m.getAttackTargets(u)) out.push({ type: "attack", unit_id: u.id, target_id: t.id });
      if (m.canAttackPlayer(u)) out.push({ type: "attack", unit_id: u.id, target_id: -1 });
    }
    for (const [col, row] of m.getMoveTargets(u)) out.push({ type: "move", unit_id: u.id, row, col });
  }
  if (!m.getDrawProblem(lado)) out.push({ type: "draw" });
  return out;
}

// Puntaje del estado desde el punto de vista del bot.
function evaluar(m: Motor, lado: number, d: Dificultad, e: Estilo): number {
  const s = m.s;
  if (s.winner === lado) return 1e6;
  if (s.winner >= 0) return -1e6;
  const yo = m.player(lado);
  const rival = m.player(1 - lado);
  let p = 0;
  p += e.vida * yo.life / 8;
  p -= e.dano * rival.life / 8;
  const valorUnidad = (u: Unit) => {
    const c = cardOf(u.card);
    let v = (m.effectiveAttack(u) * 0.55 + u.health * 0.35 + m.effectiveDefense(u) * 1.5) / 8 + c.c * 3;
    v += u.equipment.length * 6 * e.equipo + c.k.length * 2 * e.equipo + u.shield / 10;
    // Estados de la reforma: escudos temporales y protecciones valen; los castigos ya bajan ataque/defensa.
    v += m.fxVal(u, "escudo") / 10 + (m.fx(u, "esquiva") ? 6 : 0) + (m.fx(u, "oculta") ? 4 : 0)
      + (m.fx(u, "espinas") || m.fx(u, "magma") ? 3 : 0) + (m.fx(u, "corrupcion") ? -4 : 0);
    if (d.terreno) {
      v -= (u.poison_turns + u.burn_turns + u.bleed_turns) * 3;
      if (m.isTrapped(u) || m.isRooted(u)) v -= 4;
    }
    return v;
  };
  for (const u of m.getUnits(lado)) {
    p += e.unidades * valorUnidad(u);
    // Avanzar hacia la fila del fondo rival permite atacar directo a su vida.
    const fondo = lado === 0 ? ROWS - 1 : 0;
    p += e.avance * (5 - Math.abs(fondo - u.row)) * 1.5;
    if (m.canAttackPlayer(u)) p += e.avance * 6;
  }
  for (const u of m.getUnits(1 - lado)) p -= e.unidades * 1.1 * valorUnidad(u);
  p += e.mano * yo.hand.length * 4 - e.mano * rival.hand.length;
  p += e.mana * yo.mana;
  p += e.trampas * m.countTraps(lado) * 7;
  if (d.anticipa) {
    // Daño que el rival podría hacer en su próximo turno con lo que ya tiene en el campo.
    let riesgo = 0;
    for (const ru of m.getUnits(1 - lado)) {
      if (m.card(ru).a <= 0 || m.isTrapped(ru)) continue;
      let mejor = 0;
      for (const t of m.getAttackTargets(ru)) {
        const dmg = Math.max(0, m.effectiveAttack(ru) - m.effectiveDefense(t));
        mejor = Math.max(mejor, dmg >= t.health ? valorUnidad(t) + dmg / 8 : dmg / 8);
      }
      if (m.canAttackPlayer(ru)) mejor = Math.max(mejor, m.effectiveAttack(ru) / 8 * e.vida);
      riesgo += mejor;
    }
    p -= e.amenaza * riesgo * 0.8;
  }
  return p;
}

function probar(s: Estado, lado: number, j: Jugada): Motor | null {
  const m = motorDe(structuredClone(s));
  const err = m.applyAction(lado, j);
  if (err) return null;
  m.checkWinner();
  return m;
}

// Juega el turno completo del bot sobre el motor REAL. Devuelve las jugadas hechas.
export function jugarTurnoBot(real: Motor, lado: number, dificultad: number, estilo: string): Jugada[] {
  const d = DIFICULTADES[dificultad] ?? DIFICULTADES[3];
  const e = ESTILOS[estilo] ?? ESTILOS.equilibrado;
  const hechas: Jugada[] = [];
  const inicio = Date.now();
  const limite = d.tiempo ?? 2500;
  let sims = 0;
  for (let paso = 0; paso < 40; paso++) {
    if (real.s.winner >= 0 || real.s.current_side !== lado) break;
    if (Date.now() - inicio > limite) break;
    if (paso > 0 && Math.random() < d.corte) break;
    const base = copiaPrivada(real.s, lado);
    const mb = motorDe(base);
    const lista = jugadas(mb, lado, d);
    if (lista.length === 0) break;
    const actual = evaluar(mb, lado, d, e);
    let elegida: Jugada | null = null;
    if (Math.random() < d.errores) {
      // Error estratégico: una jugada legal cualquiera (prioriza colocar cartas).
      const colocar = lista.filter((j) => j.type === "place");
      const pool = colocar.length && Math.random() < 0.6 ? colocar : lista.filter((j) => j.type !== "sell" && j.type !== "draw");
      if (pool.length) elegida = pool[Math.floor(Math.random() * pool.length)];
    } else {
      // Si hay muchas jugadas, se prueba una muestra (siempre incluye ataques).
      let candidatas = lista;
      const cupo = Math.max(20, Math.floor((d.maxSim - sims) / Math.max(1, 12 - paso)));
      if (candidatas.length > cupo) {
        const ataques = lista.filter((j) => j.type === "attack");
        const resto = lista.filter((j) => j.type !== "attack").sort(() => Math.random() - 0.5);
        candidatas = ataques.concat(resto).slice(0, cupo);
      }
      const puntuadas: { j: Jugada; v: number; m: Motor }[] = [];
      for (const j of candidatas) {
        const m = probar(base, lado, j);
        sims++;
        if (!m) continue;
        puntuadas.push({ j, v: evaluar(m, lado, d, e) + (Math.random() * 2 - 1) * d.ruido, m });
      }
      puntuadas.sort((a, b) => b.v - a.v);
      if (d.plan && puntuadas.length > 1) {
        // Experto: para las mejores opciones planifica el resto del turno (jugadas
        // codiciosas sucesivas) y elige la que deja la mejor posición al final.
        for (const op of puntuadas.slice(0, d.beam)) {
          if (Date.now() - inicio > limite - 300) break;
          let m = op.m;
          let valor = op.v;
          for (let k = 0; k < (d.pasosPlan ?? 6); k++) {
            const sig = jugadas(m, lado, d).slice(0, 50);
            let mejor: { m: Motor; v: number } | null = null;
            for (const j2 of sig) {
              const m2 = probar(m.s, lado, j2);
              sims++;
              if (!m2) continue;
              const v2 = evaluar(m2, lado, d, e);
              if (!mejor || v2 > mejor.v) mejor = { m: m2, v: v2 };
            }
            if (!mejor || mejor.v <= valor + 0.5) break;
            m = mejor.m;
            valor = mejor.v;
          }
          op.v = valor;
        }
        puntuadas.sort((a, b) => b.v - a.v);
      } else if (d.profundidad === 2 && puntuadas.length > 1) {
        // Difícil y Experto: miran la mejor jugada siguiente de las mejores opciones (combos).
        for (const op of puntuadas.slice(0, d.beam)) {
          if (Date.now() - inicio > 2200) break;
          const sig = jugadas(op.m, lado, d).slice(0, d.beam >= 5 ? 60 : 40);
          let mejor = op.v;
          for (const j2 of sig) {
            const m2 = probar(op.m.s, lado, j2);
            sims++;
            if (!m2) continue;
            mejor = Math.max(mejor, evaluar(m2, lado, d, e));
          }
          op.v = op.v * 0.4 + mejor * 0.6;
        }
        puntuadas.sort((a, b) => b.v - a.v);
      }
      if (puntuadas.length && puntuadas[0].v > actual + 0.5) elegida = puntuadas[0].j;
    }
    if (!elegida) break;
    const err = real.applyAction(lado, elegida);
    if (err) break;
    real.checkWinner();
    hechas.push(elegida);
    if (sims > d.maxSim * 1.5) break;
  }
  if (real.s.winner < 0 && real.s.current_side === lado) real.endTurn(lado);
  return hechas;
}


// =============================================================================
// Maledicta TCG · Edge Function "combate-bot" (Supabase) · Combate contra bots
//
// Igual que "combate" (PvP) pero el rival es un bot que juega en el servidor.
// Pedido (POST, con la sesión del jugador):
//   { partida: uuid, desde?: versión que ya tiene el juego, accion?: {...},
//     protocolo? }
// Respuesta: { ok, error?, vista, partida }.
//
// El resultado, el oro (+10 / -5) y las misiones del Pase los aplica la base
// (pve_finalizar), una sola vez por partida. La clave de servicio la pone
// Supabase como variable de entorno; nunca sale de acá.
// =============================================================================
const PVE_PROTOCOLO = 1;
const PVE_ACCIONES = new Set(["sell", "mulligan", "place", "cast", "set_spell", "activate", "move", "attack", "equip",
  "cast_field", "set_trap", "draw", "end_turn", "place_extra", "elegir"]);
const PVE_MAX_HISTORIAL = 40;
const PVE_GRACIA_TURNO_MS = 5000;

const PVE_CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const pveResponder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...PVE_CORS, "Content-Type": "application/json" } });

const pveAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const PVE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PVE_SESIONES = new Map<string, { uid: string; vence: number }>();
async function pveUsuario(token: string): Promise<string | null> {
  const g = PVE_SESIONES.get(token);
  if (g && g.vence > Date.now() + 5000) return g.uid;
  const { data, error } = await pveAdmin.auth.getUser(token);
  if (error || !data?.user) return null;
  let exp = 0;
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    exp = Number(JSON.parse(atob(parte + "=".repeat((4 - parte.length % 4) % 4))).exp) * 1000 || 0;
  } catch { /* sin vencimiento legible */ }
  if (PVE_SESIONES.size > 2000) PVE_SESIONES.clear();
  PVE_SESIONES.set(token, { uid: data.user.id, vence: Math.min(exp, Date.now() + 10 * 60 * 1000) });
  return data.user.id;
}

const TIPOS_USO: Record<number, string> = { 0: "personaje", 1: "magia", 2: "magia", 3: "equipamiento", 4: "magia", 5: "trampa" };
type Stats = { hechizos: number; trampas_colocadas: number; trampas_activadas: number; personajes: number;
  vida_perdida: number; tipos: string[]; vida_inicial?: number };

// Cuenta lo que hace el jugador (lado 0) para las misiones del Pase.
function contarJugada(stats: Stats, m: Motor, accion: Record<string, unknown>) {
  const tipo = String(accion.type ?? "");
  const hi = Number(accion.hand_index ?? -1);
  const mano = m.player(0).hand;
  const carta = hi >= 0 && hi < mano.length ? cardOf(mano[hi]) : null;
  if (carta && ["place", "equip", "cast", "set_spell", "cast_field", "set_trap"].includes(tipo)) {
    const uso = TIPOS_USO[carta.t];
    if (uso && !stats.tipos.includes(uso)) stats.tipos.push(uso);
  }
  if (tipo === "place") stats.personajes += 1;
  if (tipo === "cast" || tipo === "cast_field" || tipo === "activate") stats.hechizos += 1;
  if (tipo === "set_trap") stats.trampas_colocadas += 1;
}
function contarEventos(stats: Stats, eventos: Ev[]) {
  for (const e of eventos) if (e.kind === "trap" && e.data.side === 0 && !e.data.disarmed) stats.trampas_activadas += 1;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: PVE_CORS });
  if (req.method !== "POST") return pveResponder({ ok: false, error: "Método no permitido." }, 405);
  let partidaId = "";
  try {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token) return pveResponder({ ok: false, error: "Tenés que iniciar sesión." }, 401);
    const uid = await pveUsuario(token);
    if (!uid) return pveResponder({ ok: false, error: "Tu sesión venció. Volvé a iniciar sesión." }, 401);
    let cuerpo: Record<string, unknown>;
    try {
      cuerpo = await req.json();
    } catch {
      return pveResponder({ ok: false, error: "Pedido inválido." }, 400);
    }
    if (cuerpo.protocolo !== undefined && Number(cuerpo.protocolo) !== PVE_PROTOCOLO)
      return pveResponder({ ok: false, error: "Versión incompatible: actualizá el juego." }, 409);
    partidaId = String(cuerpo.partida ?? "");
    if (!PVE_UUID.test(partidaId)) return pveResponder({ ok: false, error: "Partida inválida." }, 400);
    const desde = Number.isFinite(Number(cuerpo.desde)) ? Math.trunc(Number(cuerpo.desde)) : -1;
    const accion = (cuerpo.accion && typeof cuerpo.accion === "object") ? cuerpo.accion as Record<string, unknown> : null;
    if (accion && !PVE_ACCIONES.has(String(accion.type ?? ""))) return pveResponder({ ok: false, error: "Acción desconocida." }, 400);

    for (let intento = 0; intento < 3; intento++) {
      const { data: p, error } = await pveAdmin.from("pve_partidas").select("*").eq("id", partidaId).maybeSingle();
      if (error) throw error;
      if (!p) return pveResponder({ ok: false, error: "La partida no existe." }, 404);
      if (p.usuario !== uid) return pveResponder({ ok: false, error: "Esa partida no es tuya." }, 403);
      const abierta = p.estado === "creada" || p.estado === "iniciada";
      const version = Number(p.version);
      const stats: Stats = { hechizos: 0, trampas_colocadas: 0, trampas_activadas: 0, personajes: 0, vida_perdida: 0, tipos: [],
        ...(p.stats ?? {}) };

      let motor: Motor;
      let cambio = false;
      let errorAccion = "";
      const entradas: { events: Ev[]; logs: string[] }[] = [];
      const juntar = () => {
        if (motor.events.length || motor.logs.length) entradas.push({ events: motor.events, logs: motor.logs });
        motor.events = [];
        motor.logs = [];
      };
      if (!p.estado_juego) {
        if (!abierta) return pveResponder({ ok: false, error: "La partida ya terminó." }, 409);
        motor = Motor.crear((p.mazo_jugador as string[]).map(String), (p.mazo_bot as string[]).map(String),
          [String(p.nombre_jugador), String(p.nombre_bot)], Number(p.semilla) | 0);
        stats.vida_inicial = motor.player(0).life;
        cambio = true;
      } else {
        motor = new Motor(p.estado_juego as Estado);
      }
      juntar();

      if (abierta && motor.s.winner < 0) {
        // Turno del jugador vencido: el servidor lo termina.
        const limite = motor.s.turn_started + DATOS.config.turn_time_seconds * 1000 + PVE_GRACIA_TURNO_MS;
        if (motor.s.current_side === 0 && Date.now() > limite) {
          motor.log(`Se acabó el tiempo de ${motor.name(0)}.`);
          motor.endTurn(0);
          cambio = true;
          juntar();
        }
        if (accion) {
          const antes = structuredClone(stats);
          contarJugada(stats, motor, accion);
          errorAccion = motor.applyAction(0, accion);
          if (errorAccion) Object.assign(stats, antes);   // la jugada no valió: no cuenta
          else cambio = true;
          motor.checkWinner();
          contarEventos(stats, motor.events);
          juntar();
        }
        // Turno del bot (también si empieza él): juega en el servidor.
        let vueltas = 0;
        while (motor.s.winner < 0 && motor.s.current_side === 1 && vueltas < 3) {
          vueltas++;
          jugarTurnoBot(motor, 1, Number(p.dificultad), String(p.estilo));
          motor.checkWinner();
          contarEventos(stats, motor.events);
          juntar();
          cambio = true;
        }
        if (motor.s.winner < 0) {
          motor.checkWinner();
          juntar();
        }
        const vidaInicial = Number(stats.vida_inicial ?? motor.player(0).life);
        stats.vida_perdida = Math.max(stats.vida_perdida, vidaInicial - motor.player(0).life);
      } else if (accion) {
        errorAccion = "La partida ya terminó.";
      }

      let versionFinal = version;
      let resumen: Record<string, unknown> | null = null;
      if (cambio && abierta) {
        let v = version;
        for (const ent of entradas) {
          v += 1;
          motor.s.historial.push({ v, events: ent.events, logs: ent.logs });
        }
        if (motor.s.historial.length > PVE_MAX_HISTORIAL) motor.s.historial.splice(0, motor.s.historial.length - PVE_MAX_HISTORIAL);
        if (motor.s.log.length > 200) motor.s.log.splice(0, motor.s.log.length - 200);
        if (v === version) v += 1;
        const { data: nv, error: e2 } = await pveAdmin.rpc("pve_guardar", {
          p_partida: partidaId, p_version: version, p_nueva: v, p_estado: motor.s, p_stats: stats, p_iniciar: true,
        });
        if (e2) throw e2;
        if (Number(nv) < 0) continue;     // otra jugada se guardó al mismo tiempo: se reintenta
        versionFinal = Number(nv);
      }
      if (abierta && motor.s.winner >= 0) {
        {
          const { data: fin, error: e3 } = await pveAdmin.rpc("pve_finalizar", {
            p_partida: partidaId, p_resultado: motor.s.winner === 0 ? "victoria" : "derrota",
          });
          if (e3) throw e3;
          resumen = fin as Record<string, unknown>;
        }
      }
      const { data: fila } = await pveAdmin.from("pve_partidas")
        .select("id,estado,resultado,oro_delta,prueba,dificultad,nombre_bot,version").eq("id", partidaId).single();
      const terminada = fila && (fila.estado === "finalizada" || fila.estado === "cancelada");
      let oroTotal = resumen?.oro_total ?? null;
      if (terminada && oroTotal === null) {
        const { data: o } = await pveAdmin.rpc("pve_oro", { p_usuario: uid, p_prueba: !!fila.prueba });
        oroTotal = o;
      }
      return pveResponder({
        ok: !errorAccion, error: errorAccion || undefined,
        vista: vista(motor.s, 0, desde, versionFinal),
        partida: {
          id: partidaId, bot: true,
          estado: terminada ? fila.estado : "en_curso",
          resultado: fila?.resultado ?? null,
          ganador: terminada ? (fila.resultado === "victoria" ? uid : (fila.estado === "cancelada" ? null : "bot")) : null,
          oro_delta: fila?.oro_delta ?? null, oro_total: oroTotal, prueba: fila?.prueba ?? false,
          dificultad: fila?.dificultad, nombre_bot: fila?.nombre_bot,
        },
      });
    }
    return pveResponder({ ok: false, error: "El servidor está ocupado, probá de nuevo." }, 409);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).slice(0, 1000);
    console.error("combate-bot:", e);
    try {
      await pveAdmin.from("mp_errores").insert({ contexto: "edge:combate-bot", mensaje: msg });
      // Error del servidor: la partida queda marcada; si no se puede retomar se cancela sin tocar la cartera.
      if (PVE_UUID.test(partidaId)) await pveAdmin.rpc("pve_marcar_error", { p_partida: partidaId, p_error: msg });
    } catch { /* sin registro */ }
    return pveResponder({ ok: false, error: "Error del servidor de combate." }, 500);
  }
});
