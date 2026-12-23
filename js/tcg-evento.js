// Maledicta TCG · aviso de ediciones especiales (Navidad) con contador.
// Lee del Supabase del juego la tabla pública ediciones_especiales (solo nombre, probabilidad y fechas).
// El servidor deja de sortear la edición al llegar a "hasta"; este aviso solo lo muestra.

const API = 'https://yfbsvhkykqcntlfzpbvn.supabase.co/rest/v1/ediciones_especiales?select=id,nombre,prob,activa,desde,hasta&activa=eq.true';
const KEY = 'sb_publishable_NRYGsg6B56Wlq0W0G9ja3Q_oF4mvNz6'; // clave "publishable": pública por diseño
const POLL_MS = 5 * 60 * 1000;

const CARTAS = {
  navidad: [
    ['aethelon_el_grunon_navideno', 'Aethelon el Gruñón Navideño'],
    ['lyra_copos_de_nieve', 'Lyra Copos de Nieve'],
    ['noire_noche_de_galletas_y_leche', 'Noire Noche de Galletas y Leche'],
    ['santa_vidar', 'Santa Vidar'],
    ['seth_buenas_intenciones', 'Seth Buenas Intenciones'],
  ],
};

let ediciones = [];
let cargado = false;
let activo = false;
let pollTimer = 0;
let tickTimer = 0;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dos = (n) => String(n).padStart(2, '0');

const fechaLarga = (d) => d.toLocaleString('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false,
});

// Ediciones que están corriendo ahora (con fecha de cierre futura).
const vigentes = () => {
  const ahora = Date.now();
  return ediciones.filter((e) => e.hasta && Date.parse(e.hasta) > ahora && (!e.desde || Date.parse(e.desde) <= ahora));
};

export const renderEventoSection = () => `<section class="tcg-evento" id="tcg-evento" hidden aria-live="polite"></section>`;

function dibujar() {
  const caja = $('tcg-evento');
  if (!caja) return;
  const e = vigentes()[0];
  if (!e) {
    caja.hidden = true;
    caja.innerHTML = '';
    return;
  }
  const fin = new Date(e.hasta);
  const pct = Math.round((+e.prob || 0) * 1000) / 10;
  const cartas = CARTAS[e.id] || [];
  caja.dataset.edicion = e.id;
  const detAbierto = !!caja.querySelector('.ev-detalles')?.open;
  caja.innerHTML = `
    <div class="te-nieve" aria-hidden="true"></div>
    <div class="te-texto">
      <p class="eyebrow">Edición especial · por tiempo limitado</p>
      <h3>Edición ${esc(e.nombre)}</h3>
      <div class="te-contador" role="timer" aria-label="Tiempo restante">
        <span class="te-lbl">Termina en</span>
        <span class="te-num"><b id="te-d">–</b><small>días</small></span>
        <span class="te-num"><b id="te-h">–</b><small>horas</small></span>
        <span class="te-num"><b id="te-m">–</b><small>min</small></span>
        <span class="te-num"><b id="te-s">–</b><small>seg</small></span>
      </div>
      <details class="ev-detalles"><summary><span>Ver qué trae la edición</span><i aria-hidden="true">▾</i></summary>
      <p>Llegaron ${cartas.length ? `<b>${cartas.length} cartas Épicas</b>` : 'cartas especiales'} con marco navideño y nieve animada.
        Cada carta de <b>cualquier sobre</b> tiene <b>${String(pct).replace('.', ',')} %</b> de probabilidad de ser una de ellas.</p>
      <p class="te-fin">Hasta el ${esc(fechaLarga(fin))} (hora de Argentina). Después ya no salen en los sobres; las que tengas son tuyas para siempre.</p>
      </details>
    </div>
    ${cartas.length ? `<div class="te-cartas">${cartas.map(([id, nombre], i) => `
      <img src="./tcg-navidad/${id}.webp" alt="${esc(nombre)}" title="${esc(nombre)}" loading="lazy" style="--r:${(i - 2) * 6}deg;--y:${Math.abs(i - 2) * 10}px;--z:${5 - Math.abs(i - 2)}" />`).join('')}</div>` : ''}
  `;
  if (detAbierto) caja.querySelector('.ev-detalles').open = true;
  caja.hidden = false;
  tick();
}

function tick() {
  const caja = $('tcg-evento');
  if (!caja || caja.hidden) return;
  const e = vigentes()[0];
  if (!e || e.id !== caja.dataset.edicion) { dibujar(); return; }
  const resta = Math.max(0, Math.floor((Date.parse(e.hasta) - Date.now()) / 1000));
  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };
  set('te-d', String(Math.floor(resta / 86400)));
  set('te-h', dos(Math.floor(resta / 3600) % 24));
  set('te-m', dos(Math.floor(resta / 60) % 60));
  set('te-s', dos(resta % 60));
  if (resta === 0) dibujar();
}

async function poll() {
  try {
    const r = await fetch(API, { headers: { apikey: KEY }, cache: 'no-store' });
    if (!r.ok) throw new Error('http ' + r.status);
    const datos = await r.json();
    ediciones = Array.isArray(datos) ? datos : [];
    cargado = true;
  } catch {
    // Sin conexión con el servidor: se mantiene lo último que se supo (o nada si nunca cargó).
  }
  dibujar();
}

export function syncEvento(isOpen) {
  const presente = isOpen && Boolean($('tcg-evento'));
  if (!presente) {
    if (activo) {
      activo = false;
      clearInterval(pollTimer);
      clearInterval(tickTimer);
    }
    return;
  }
  if (cargado) dibujar();
  if (!activo) {
    activo = true;
    poll();
    pollTimer = setInterval(() => { if (!document.hidden) poll(); }, POLL_MS);
    tickTimer = setInterval(tick, 1000);
  }
}
