// Pase de Batalla Premium (página oculta mientras se prueba).
// El navegador solo pide: el servidor crea la orden de PayPal y activa el Premium
// únicamente cuando PayPal confirma el pago (luna-capturar-orden / webhook).
import { configurado, db, numero, sesion, entrarConDiscord, servidor } from './luna-comun.js';

const PAQUETE = 'pase_premium_t1';
const TERMINOS_VERSION = '2026-12-05';
const $ = (id) => document.getElementById(id);
const mostrar = (id, si = true) => $(id).classList.toggle('luna-oculto', !si);

function aviso(texto, tono = '') {
  const el = $('aviso');
  el.textContent = texto;
  el.className = `luna-aviso ${tono}`;
  mostrar('aviso', Boolean(texto));
}

function tiempoRestante(fin) {
  const resta = Math.max(0, new Date(fin).getTime() - Date.now()) / 1000;
  if (resta <= 0) return 'Terminada';
  const dias = Math.floor(resta / 86400);
  const horas = Math.floor((resta % 86400) / 3600);
  return dias > 0 ? `${dias} días ${horas} h` : `${horas} h ${Math.floor((resta % 3600) / 60)} min`;
}

async function cargarEstado() {
  const { data, error } = await db.rpc('pase_estado');
  if (error || !data?.activa) {
    aviso(error ? 'No se pudo leer tu Pase.' : 'No hay una temporada activa.', 'error');
    return null;
  }
  const t = data.temporada;
  $('nombre-temporada').textContent = t.nombre;
  $('precio').textContent = `US$ ${Number(t.precio_usd).toFixed(2).replace('.', ',')}`;
  $('dato-nivel').textContent = `${data.nivel} de ${t.niveles}`;
  $('dato-xp').textContent = `${numero(data.xp)} XP`;
  $('dato-tipo').textContent = data.premium ? 'PREMIUM' : 'GRATIS';
  $('dato-reclamadas').textContent = `${data.reclamadas} de ${(data.recompensas ?? []).length}`;
  $('dato-tiempo').textContent = tiempoRestante(t.fin);
  $('barra').style.width = `${Math.round((100 * data.xp) / Math.max(data.xp_maxima, 1))}%`;
  mostrar('panel-estado');
  mostrar('zona-compra', !data.premium);
  mostrar('ya-premium', data.premium);
  return data;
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
    boton.textContent = 'ACTIVAR PREMIUM CON PAYPAL';
  }
}

// Al volver de PayPal: ?pase=volver&token=<ID DE ORDEN>
async function procesarVuelta() {
  const params = new URLSearchParams(location.search);
  const estado = params.get('pase');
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
      aviso('PayPal retuvo el pago para revisarlo. El Premium se activa solo cuando PayPal lo apruebe.');
    } else {
      aviso('¡Pago confirmado! Tu Pase Premium ya está activo. Volvé al juego y reclamá tus recompensas.', 'ok');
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
    if (new URLSearchParams(location.search).get('pase')) {
      aviso('Iniciá sesión con el mismo Discord con el que pagaste para confirmar el pago.');
    }
    return;
  }
  await procesarVuelta();
  await cargarEstado();
}

iniciar();
