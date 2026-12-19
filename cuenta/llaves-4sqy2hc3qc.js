// Pack de 5 llaves de cofre (prueba privada: solo cuentas con acceso a los cofres).
// El navegador solo pide: el servidor crea la orden de PayPal y acredita las llaves
// únicamente cuando PayPal confirma el pago (luna-capturar-orden / webhook).
// Que esta página no se vea para los demás es comodidad: el servidor rechaza la orden a quien no tiene acceso.
import { configurado, db, sesion, entrarConDiscord, servidor } from './luna-comun.js';

const PAQUETE = 'llaves_5';
const TERMINOS_VERSION = '2026-12-05';
const $ = (id) => document.getElementById(id);
const mostrar = (id, si = true) => $(id).classList.toggle('luna-oculto', !si);

function aviso(texto, tono = '') {
  const el = $('aviso');
  el.textContent = texto;
  el.className = `luna-aviso ${tono}`;
  mostrar('aviso', Boolean(texto));
}

async function cargarEstado() {
  const { data, error } = await db.rpc('cofres_estado');
  if (error) {
    aviso('No se pudo leer tu cuenta.', 'error');
    return;
  }
  if (!data?.habilitado) {
    mostrar('sin-acceso');
    return;
  }
  const t = data.tienda;
  if (t?.precio) $('precio').textContent = `US$ ${Number(t.precio).toFixed(2).replace('.', ',')}`;
  $('mis-llaves').textContent = `Tenés ${data.llaves} llave${data.llaves === 1 ? '' : 's'}.`;
  mostrar('mis-llaves');
  mostrar('zona-compra', Boolean(t?.activo));
  if (!t?.activo) aviso('El pack de llaves está fuera de venta por ahora.');
}

async function comprar() {
  if (!$('acepto-terminos').checked) {
    aviso('Para comprar tenés que aceptar los Términos y condiciones.', 'error');
    return;
  }
  const boton = $('btn-comprar');
  boton.disabled = true;
  boton.textContent = 'Abriendo PayPal…';
  try {
    const r = await servidor('luna-crear-orden', { paquete: PAQUETE, acepta_terminos: true, terminos_version: TERMINOS_VERSION });
    if (!r?.url_pago) throw new Error('PayPal no devolvió el enlace de pago.');
    location.href = r.url_pago;
  } catch (e) {
    aviso(e.message, 'error');
    boton.disabled = false;
    boton.textContent = 'COMPRAR 5 LLAVES CON PAYPAL';
  }
}

// Al volver de PayPal: ?llaves=volver&token=<ID DE ORDEN>
async function procesarVuelta() {
  const params = new URLSearchParams(location.search);
  const estado = params.get('llaves');
  if (!estado) return;
  history.replaceState(null, '', location.pathname);
  if (estado === 'cancelado') {
    aviso('Cancelaste el pago. No se cobró nada.');
    return;
  }
  const token = params.get('token');
  if (estado !== 'volver' || !token) return;
  aviso('Confirmando el pago con PayPal…');
  try {
    const r = await servidor('luna-capturar-orden', { paypal_order_id: token });
    if (r.estado === 'pendiente') {
      aviso('PayPal retuvo el pago para revisarlo. Las llaves se suman solo cuando PayPal lo apruebe.');
    } else {
      aviso('¡Pago confirmado! Tus 5 llaves ya están en tu cuenta. Volvé al juego y abrí tus cofres.', 'ok');
    }
  } catch (e) {
    aviso(e.message, 'error');
  }
}

async function iniciar() {
  if (!configurado) {
    aviso('La cuenta de Maledicta TCG todavía no está habilitada.');
    return;
  }
  $('btn-entrar').addEventListener('click', () => entrarConDiscord());
  $('btn-comprar').addEventListener('click', comprar);
  const s = await sesion();
  if (!s) {
    mostrar('btn-entrar');
    if (new URLSearchParams(location.search).get('llaves')) {
      aviso('Iniciá sesión con el mismo Discord con el que pagaste para confirmar el pago.');
    }
    return;
  }
  await procesarVuelta();
  await cargarEstado();
}

iniciar();
