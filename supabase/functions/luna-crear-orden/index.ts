// POST { paquete: "luna_50" }  (con la sesión de Discord en Authorization)
// POST { donacion: 5.00, acepta_terminos: true, terminos_version: "donacion-1" }  ("Alimentar Servidor")
// Crea la orden en PayPal y devuelve el enlace para que el jugador pague.
// NO acredita nada: eso pasa recién en luna-capturar-orden / el webhook.

import { clienteServidor, error, paypal, responder, cabecerasCors, usuarioDe } from "../_shared/comun.ts";

// Página (oculta mientras se prueba) del Pase de Batalla.
const PAGINA_PASE = "pase-ul0vzi6zum.html";

Deno.serve(async (req) => {
	if (req.method === "OPTIONS") return new Response("ok", { headers: cabecerasCors(req) });
	if (req.method !== "POST") return error(req, "Método no permitido", 405);

	const usuario = await usuarioDe(req);
	if (!usuario) return error(req, "Iniciá sesión con Discord para comprar", 401);

	let paqueteId = "";
	let aceptaTerminos = false;
	let versionTerminos = "";
	let montoDonacion: number | null = null;
	try {
		const cuerpo = await req.json();
		paqueteId = String(cuerpo?.paquete ?? "");
		if (cuerpo?.donacion !== undefined) {
			montoDonacion = Math.round(Number(cuerpo.donacion) * 100) / 100;
			paqueteId = "donacion";
		}
		aceptaTerminos = cuerpo?.acepta_terminos === true;
		versionTerminos = String(cuerpo?.terminos_version ?? "").slice(0, 20);
	} catch {
		return error(req, "Pedido inválido");
	}
	if (!aceptaTerminos || !versionTerminos) {
		return error(req, montoDonacion !== null
			? "Para donar tenés que aceptar las condiciones de la donación"
			: "Para comprar tenés que aceptar los Términos y condiciones de las Monedas Luna", 400);
	}

	const db = clienteServidor();
	const sitio = Deno.env.get("SITIO_URL") ?? "https://maledicta.com.ar";

	// ---- Donación ("Alimentar Servidor"): monto libre entre 1 y 500 USD. No da Lunas ni ventajas.
	if (montoDonacion !== null) {
		if (!Number.isFinite(montoDonacion) || montoDonacion < 1 || montoDonacion > 500) {
			return error(req, "La donación va de 1 a 500 USD.", 400);
		}
		const { data: ordenDon, error: errDon } = await db
			.from("ordenes_paypal")
			.insert({
				usuario: usuario.id,
				paquete: "donacion",
				lunas: 0,
				precio: montoDonacion,
				moneda: "USD",
				terminos_version: versionTerminos,
				terminos_aceptados_en: new Date().toISOString(),
			})
			.select("id")
			.single();
		if (errDon || !ordenDon) {
			console.error("Orden de donación", errDon);
			return error(req, "No se pudo registrar la donación", 500);
		}
		const rDon = await paypal("/v2/checkout/orders", "POST", {
			intent: "CAPTURE",
			purchase_units: [{
				reference_id: "donacion",
				custom_id: ordenDon.id,
				description: "Donación para mantener el servidor de Maledicta",
				amount: { currency_code: "USD", value: montoDonacion.toFixed(2) },
			}],
			payment_source: {
				paypal: {
					experience_context: {
						brand_name: "Maledicta",
						shipping_preference: "NO_SHIPPING",
						user_action: "PAY_NOW",
						return_url: `${sitio}/?donacion=volver`,
						cancel_url: `${sitio}/?donacion=cancelado`,
					},
				},
			},
		}, ordenDon.id);
		if (rDon.estado >= 300 || !rDon.datos?.id) {
			await db.from("ordenes_paypal").update({ estado: "fallida" }).eq("id", ordenDon.id);
			console.error("PayPal crear donación", rDon.estado, JSON.stringify(rDon.datos));
			return error(req, "PayPal no pudo crear la donación. Probá de nuevo en un rato.", 502);
		}
		await db.from("ordenes_paypal").update({ paypal_order_id: rDon.datos.id }).eq("id", ordenDon.id);
		const aprobarDon = (rDon.datos.links ?? []).find((l: any) => l.rel === "payer-action" || l.rel === "approve");
		return responder(req, { ok: true, orden: ordenDon.id, paypal_order_id: rDon.datos.id, url_pago: aprobarDon?.href ?? null });
	}
	const { data: paquete, error: errPaquete } = await db
		.from("paquetes_luna")
		.select("id, nombre, lunas, precio, moneda, activo, producto")
		.eq("id", paqueteId)
		.maybeSingle();
	if (errPaquete) {
		console.error("Leer paquete", errPaquete);
		return error(req, "El servidor no pudo leer la tienda. Avisá a un administrador.", 500);
	}
	if (!paquete || !paquete.activo || paquete.precio === null) {
		return error(req, "Ese paquete no está a la venta", 404);
	}

	// 1) Registramos la orden en nuestra base (estado "creada").
	const { data: orden, error: errOrden } = await db
		.from("ordenes_paypal")
		.insert({
			usuario: usuario.id,
			paquete: paquete.id,
			lunas: paquete.lunas,
			precio: paquete.precio,
			moneda: paquete.moneda,
			terminos_version: versionTerminos,
			terminos_aceptados_en: new Date().toISOString(),
		})
		.select("id")
		.single();
	if (errOrden?.message?.includes("Ya tenés el Pase Premium")) return error(req, "Ya tenés el Pase Premium de esta temporada.", 409);
	if (errOrden || !orden) return error(req, "No se pudo registrar la orden", 500);

	// 2) La creamos en PayPal. El dinero va a la cuenta dueña de las
	//    credenciales PAYPAL_CLIENT_ID / SECRET (WeCraft).
	const precio = Number(paquete.precio).toFixed(2);
	// Productos (Pase de Batalla Premium): descripción y página de regreso propias.
	const esPase = String(paquete.producto ?? "").startsWith("pase_premium:");
	const paginaPase = `${sitio}/cuenta/${PAGINA_PASE}`;
	const descripcion = esPase ? `${paquete.nombre} - Maledicta TCG` : `${paquete.lunas} Lunas - Maledicta TCG`;
	const volverOk = esPase ? `${paginaPase}?pase=volver` : `${sitio}/cuenta/?luna=volver`;
	const volverCancel = esPase ? `${paginaPase}?pase=cancelado` : `${sitio}/cuenta/?luna=cancelado`;
	const r = await paypal("/v2/checkout/orders", "POST", {
		intent: "CAPTURE",
		purchase_units: [{
			reference_id: paquete.id,
			custom_id: orden.id,
			description: descripcion.slice(0, 120),
			amount: { currency_code: paquete.moneda, value: precio },
		}],
		payment_source: {
			paypal: {
				experience_context: {
					brand_name: "Maledicta TCG",
					shipping_preference: "NO_SHIPPING",
					user_action: "PAY_NOW",
					return_url: volverOk,
					cancel_url: volverCancel,
				},
			},
		},
	}, orden.id);

	if (r.estado >= 300 || !r.datos?.id) {
		await db.from("ordenes_paypal").update({ estado: "fallida" }).eq("id", orden.id);
		console.error("PayPal crear orden", r.estado, JSON.stringify(r.datos));
		return error(req, "PayPal no pudo crear la orden. Probá de nuevo en un rato.", 502);
	}

	await db.from("ordenes_paypal").update({ paypal_order_id: r.datos.id }).eq("id", orden.id);

	const aprobar = (r.datos.links ?? []).find((l: any) => l.rel === "payer-action" || l.rel === "approve");
	return responder(req, {
		ok: true,
		orden: orden.id,
		paypal_order_id: r.datos.id,
		url_pago: aprobar?.href ?? null,
	});
});
