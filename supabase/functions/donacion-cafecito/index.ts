// Maledicta · Edge Function "donacion-cafecito": donaciones por Mercado Pago (Argentina) vía Cafecito.
//
// POST { accion: "cotizar" }                         → dólar blue y precio del cafecito (sin datos de la cuenta)
// POST { accion: "crear", monto, acepta_terminos, terminos_version }
//                                                    → orden con código único + enlace de pago
// POST { accion: "verificar" }                       → busca los códigos pendientes del usuario en Cafecito
// POST { accion: "pendientes" }                      → órdenes pendientes del usuario (para retomar)
// POST { accion: "enlace" }                          → enlace de pago (solo con una orden pendiente)
//
// La donación se acredita SOLO cuando este servidor encuentra el código en el historial público
// de cafecitos recibidos (Cafecito lo publica recién cuando el pago se completó). El navegador
// nunca confirma nada. El usuario de Cafecito se lee de config_privada (solo servidor).

import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGENES = (Deno.env.get("ORIGENES_PERMITIDOS") ?? "https://maledicta.com.ar")
	.split(",").map((o) => o.trim()).filter((o) => o.length > 0);
const DON_MIN = 1, DON_MAX = 500, MAX_PENDIENTES = 3;
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function cors(req: Request): Record<string, string> {
	const origen = req.headers.get("Origin") ?? "";
	return {
		"Access-Control-Allow-Origin": ORIGENES.includes(origen) ? origen : ORIGENES[0],
		"Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
		"Access-Control-Allow-Methods": "POST, OPTIONS",
		"Vary": "Origin",
	};
}
const responder = (req: Request, cuerpo: unknown, estado = 200) =>
	new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors(req), "Content-Type": "application/json" } });
const error = (req: Request, mensaje: string, estado = 400) => responder(req, { ok: false, error: mensaje }, estado);

function clave(variableJson: string, variableLegacy: string): string {
	const crudo = Deno.env.get(variableJson);
	if (crudo) {
		try {
			const c = JSON.parse(crudo);
			const v = c.default ?? Object.values(c)[0];
			if (v) return String(v);
		} catch { /* se usa la legacy */ }
	}
	return Deno.env.get(variableLegacy) ?? "";
}
const URL_SB = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_SB, clave("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

async function usuarioDe(req: Request) {
	const auth = req.headers.get("Authorization");
	if (!auth) return null;
	const c = createClient(URL_SB, clave("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY"),
		{ global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
	const { data, error: e } = await c.auth.getUser();
	return e || !data.user ? null : data.user;
}

// ------------------------------------------------------------------ Cotización y Cafecito
type Perfil = { id: string; precio: number; oculto: boolean; usuario: string };
let cacheDolar: { valor: number; fecha: string; t: number } | null = null;
let cachePerfil: { p: Perfil; t: number } | null = null;

async function dolarBlue(): Promise<{ valor: number; fecha: string }> {
	if (cacheDolar && Date.now() - cacheDolar.t < 60_000) return cacheDolar;
	const r = await fetch("https://dolarapi.com/v1/dolares/blue", { headers: { Accept: "application/json" } });
	if (!r.ok) throw new Error("cotizacion_http_" + r.status);
	const j = await r.json();
	const valor = Number(j?.venta);
	if (!Number.isFinite(valor) || valor <= 0) throw new Error("cotizacion");
	cacheDolar = { valor, fecha: String(j?.fechaActualizacion ?? ""), t: Date.now() };
	return cacheDolar;
}

async function cuentaCafecito(): Promise<{ usuario: string; activo: boolean }> {
	const { data } = await db.from("config_privada").select("valor").eq("clave", "cafecito").maybeSingle();
	const v = (data?.valor ?? {}) as Record<string, unknown>;
	return { usuario: String(v.usuario ?? ""), activo: v.activo !== false };
}

async function perfilCafecito(forzar = false): Promise<Perfil> {
	if (!forzar && cachePerfil && Date.now() - cachePerfil.t < 120_000) return cachePerfil.p;
	const { usuario } = await cuentaCafecito();
	if (!/^[A-Za-z0-9_.-]{2,40}$/.test(usuario)) throw new Error("cafecito_sin_usuario");
	const r = await fetch(`https://cafecito.app/${usuario}`, { headers: { "User-Agent": "Mozilla/5.0 (Maledicta)" } });
	if (!r.ok) throw new Error("cafecito_perfil_http_" + r.status);
	const html = (await r.text()).replace(/\\+"/g, '"');
	const i = html.indexOf(`"username":"${usuario}"`);
	const id = html.match(/"user":\{"_id":"([a-f0-9]{24})"/)?.[1];
	const tramo = i >= 0 ? html.slice(Math.max(0, i - 4000), i + 4000) : html;
	const precio = Number(tramo.match(/"priceCoffee":(\d+(?:\.\d+)?)/)?.[1]);
	// La verificación usa el historial público de cafecitos ("Mostrar historial cafecitos recibidos" = showCoffeeHistory).
	// "Ocultar totales" (hideCafecitos) solo esconde las cantidades y no afecta.
	const oculto = /"showCoffeeHistory":false/.test(tramo);
	if (!id || !Number.isFinite(precio) || precio <= 0) throw new Error("cafecito_formato");
	const p = { id, precio, oculto, usuario };
	cachePerfil = { p, t: Date.now() };
	return p;
}

type Actividad = { _id: string; name?: string; message?: string; countCoffees?: number; createdAt?: string; activityType?: string };
async function actividades(id: string, pagina: number): Promise<Actividad[]> {
	const r = await fetch(`https://cafecito.app/api/user/activities/${id}/${pagina}`, { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 (Maledicta)" } });
	if (!r.ok) throw new Error("cafecito_no_responde");
	const j = await r.json();
	return Array.isArray(j) ? j : [];
}

const normal = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

function codigoNuevo(): string {
	const b = crypto.getRandomValues(new Uint8Array(5));
	return "MLD-" + [...b].map((x) => ALFABETO[x % ALFABETO.length]).join("");
}

// ------------------------------------------------------------------ Acciones
async function cotizar(req: Request) {
	try {
		const [d, p] = await Promise.all([dolarBlue(), perfilCafecito()]);
		return responder(req, { ok: true, cotizacion: d.valor, fecha: d.fecha, precio_cafecito: p.precio, disponible: !p.oculto });
	} catch (e) {
		console.error("cotizar", e);
		const det = e instanceof Error ? e.message : "";
		return responder(req, { ok: false, error: det.startsWith("cotizacion") ? "No se pudo obtener la cotización del dólar. Probá en un momento."
			: "Mercado Pago no está disponible en este momento. Podés donar con PayPal.", detalle: det.slice(0, 60) }, 503);
	}
}

async function crear(req: Request, uid: string, cuerpo: Record<string, unknown>) {
	if (cuerpo.acepta_terminos !== true || !String(cuerpo.terminos_version ?? "")) {
		return error(req, "Marcá que entendés las condiciones de la donación.");
	}
	const m = Number(String(cuerpo.monto ?? "").replace(",", "."));
	if (!Number.isFinite(m) || m < DON_MIN || m > DON_MAX || Math.round(m * 100) !== Math.round(m * 1000) / 10) {
		return error(req, `El monto tiene que ser de ${DON_MIN} a ${DON_MAX} USD (hasta 2 decimales).`);
	}
	const cuenta = await cuentaCafecito();
	if (!cuenta.activo) return error(req, "Las donaciones con Mercado Pago están en pausa por el momento.", 503);
	let d, p;
	try {
		[d, p] = await Promise.all([dolarBlue(), perfilCafecito(true)]);
	} catch (e) {
		console.error("crear/cotizar", e);
		return error(req, "No se pudo obtener la cotización del dólar. Probá en un momento.", 503);
	}
	if (p.oculto) {
		console.error("Cafecito no muestra el historial de cafecitos: no se pueden verificar donaciones.");
		return error(req, "Las donaciones con Mercado Pago están en pausa por el momento. Podés donar con PayPal.", 503);
	}
	const { count } = await db.from("ordenes_cafecito").select("id", { count: "exact", head: true })
		.eq("usuario", uid).eq("estado", "pendiente").gt("vence", new Date().toISOString());
	if ((count ?? 0) >= MAX_PENDIENTES) {
		return error(req, "Ya tenés donaciones con Mercado Pago esperando confirmación. Terminá esas o esperá a que venzan.", 429);
	}
	const usd = Math.round(m * 100) / 100;
	const ars = Math.round(usd * d.valor * 100) / 100;
	const cafecitos = Math.max(1, Math.ceil(ars / p.precio));
	for (let intento = 0; intento < 4; intento++) {
		const codigo = codigoNuevo();
		const { data, error: e } = await db.from("ordenes_cafecito").insert({
			usuario: uid, codigo, monto_usd: usd, cotizacion: d.valor, precio_cafecito: p.precio, cafecitos,
			monto_ars: cafecitos * p.precio, terminos_version: String(cuerpo.terminos_version).slice(0, 20),
		}).select("id, codigo, vence").single();
		if (!e && data) {
			return responder(req, {
				ok: true, orden: data.id, codigo: data.codigo, vence: data.vence, monto_usd: usd, cotizacion: d.valor,
				precio_cafecito: p.precio, cafecitos, monto_ars: cafecitos * p.precio, url: `https://cafecito.app/${p.usuario}`,
			});
		}
		if (!String(e?.message ?? "").includes("duplicate")) { console.error("crear", e); break; }
	}
	return error(req, "No se pudo registrar la donación. Probá de nuevo.", 500);
}

async function pendientesDe(uid: string) {
	const { data } = await db.from("ordenes_cafecito")
		.select("id, codigo, monto_usd, cafecitos, monto_ars, creada, vence, estado")
		.eq("usuario", uid).eq("estado", "pendiente").gt("vence", new Date().toISOString())
		.order("creada", { ascending: false });
	return data ?? [];
}

async function verificar(req: Request, uid: string) {
	const pend = await pendientesDe(uid);
	if (!pend.length) return responder(req, { ok: true, confirmadas: 0, pendientes: [] });
	let p: Perfil;
	try { p = await perfilCafecito(); } catch (e) {
		console.error("verificar/perfil", e);
		return error(req, "Cafecito no responde. Probá de nuevo en un momento.", 503);
	}
	const masVieja = Math.min(...pend.map((o) => Date.parse(o.creada))) - 5 * 60_000;
	const porCodigo = new Map(pend.map((o) => [normal(o.codigo), o]));
	let confirmadas = 0;
	try {
		for (let pagina = 0; pagina < 6 && porCodigo.size; pagina++) {
			const lista = await actividades(p.id, pagina);
			if (!lista.length) break;
			for (const a of lista) {
				if (a.activityType && a.activityType !== "coffee") continue;
				const texto = normal(`${a.name ?? ""} ${a.message ?? ""}`);
				for (const [cod, o] of porCodigo) {
					if (!texto.includes(cod)) continue;
					if (a.createdAt && Date.parse(a.createdAt) < Date.parse(o.creada) - 5 * 60_000) continue;
					const { data, error: e } = await db.rpc("cafecito_confirmar",
						{ p_orden: o.id, p_actividad: String(a._id), p_cafecitos: Math.max(0, Math.floor(Number(a.countCoffees ?? 0))) });
					if (e) console.error("confirmar", e);
					if (data === "confirmada") confirmadas++;
					porCodigo.delete(cod);
				}
			}
			const ultima = lista[lista.length - 1]?.createdAt;
			if (ultima && Date.parse(ultima) < masVieja) break;
		}
	} catch (e) {
		console.error("verificar/actividades", e);
		return error(req, "Cafecito no responde. Probá de nuevo en un momento.", 503);
	}
	return responder(req, { ok: true, confirmadas, pendientes: await pendientesDe(uid) });
}

Deno.serve(async (req) => {
	if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
	if (req.method !== "POST") return error(req, "Método no permitido", 405);
	let cuerpo: Record<string, unknown> = {};
	try { cuerpo = await req.json(); } catch { return error(req, "Pedido inválido"); }
	const accion = String(cuerpo.accion ?? "");
	if (accion === "cotizar") return cotizar(req);
	const usuario = await usuarioDe(req);
	if (!usuario) return error(req, "Iniciá sesión con Discord para donar.", 401);
	if (accion === "crear") return crear(req, usuario.id, cuerpo);
	if (accion === "verificar") return verificar(req, usuario.id);
	if (accion === "enlace") {
		// Solo para quien tiene una donación pendiente: así el enlace no queda en la web.
		if (!(await pendientesDe(usuario.id)).length) return error(req, "No tenés donaciones pendientes.", 404);
		const { usuario: u } = await cuentaCafecito();
		return responder(req, { ok: true, url: `https://cafecito.app/${u}` });
	}
	if (accion === "pendientes") return responder(req, { ok: true, pendientes: await pendientesDe(usuario.id) });
	return error(req, "Acción desconocida");
});
