// Maledicta TCG · cartel del evento "Tierra de Nadie" (todos contra todos).
// El estado lo da el servidor del juego: tn_evento_web(). Mientras el evento está en prueba privada, el servidor
// responde { oculto: true } a todos salvo a las cuentas con acceso (si iniciaron sesión en maledicta.com.ar).

const API = 'https://yfbsvhkykqcntlfzpbvn.supabase.co/rest/v1/rpc/tn_evento_web';
const KEY = 'sb_publishable_NRYGsg6B56Wlq0W0G9ja3Q_oF4mvNz6'; // clave "publishable": pública por diseño
const SESION = 'sb-yfbsvhkykqcntlfzpbvn-auth-token';
const POLL_MS = 5 * 60 * 1000;

let ev = null;
let activo = false;
let pollTimer = 0;
let tickTimer = 0;
let desfase = 0;

const $ = (id) => document.getElementById(id);
const dos = (n) => String(n).padStart(2, '0');
const fechaLarga = (iso) => new Date(iso).toLocaleString('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false,
});

export const renderTierraSection = () => `<section class="tcg-tierra" id="tcg-tierra" hidden aria-live="polite"></section>`;

function tokenSesion() {
  try {
    const s = JSON.parse(localStorage.getItem(SESION) || 'null');
    if (s?.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 30000)) return s.access_token;
  } catch { /* sin sesión */ }
  return null;
}

function premiosHtml() {
  const lista = Array.isArray(ev?.premios) ? ev.premios : [];
  if (!lista.length) return '';
  return `<ul class="tt-premios">${lista.map((p) => `<li><b>${p.jugadores}</b><span>${p.jugadores === 1 ? 'jugador' : 'jugadores'}</span><em>${String(p.nombre || '').replace('Cofre ', '')}</em></li>`).join('')}</ul>`;
}

function dibujar() {
  const caja = $('tcg-tierra');
  if (!caja) return;
  if (!ev || ev.oculto) { caja.hidden = true; caja.innerHTML = ''; return; }
  const abierto = !!ev.abierto;
  const objetivo = abierto ? ev.cierra : ev.abre;
  caja.classList.toggle('abierto', abierto);
  const detAbierto = !!caja.querySelector('.ev-detalles')?.open;
  caja.innerHTML = `
    <div class="tt-niebla" aria-hidden="true"></div>
    <div class="tt-chispas" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
    <div class="tt-texto">
      <p class="eyebrow">Evento especial · todos contra todos · de 1 a 6 jugadores${ev.prueba ? ' · <span class="tt-prueba">prueba privada</span>' : ''}</p>
      <h3>Tierra de Nadie</h3>
      <p class="tt-sub">Un trono vacío. Un territorio sin ley. Solo uno puede reinar.</p>
      <div class="tt-contador ${abierto ? 'on' : ''}" role="timer">
        <span class="tt-lbl">${abierto ? 'Abierto · cierra en' : 'Abre en'}</span>
        <span class="tt-num"><b id="tt-d">–</b><small>días</small></span>
        <span class="tt-num"><b id="tt-h">–</b><small>horas</small></span>
        <span class="tt-num"><b id="tt-m">–</b><small>min</small></span>
        <span class="tt-num"><b id="tt-s">–</b><small>seg</small></span>
      </div>
      <details class="ev-detalles"><summary><span>Ver detalles y premios</span><i aria-hidden="true">▾</i></summary>
      <p>Hace mil años el Dominio se partió en pedazos y nadie volvió a reclamarlo. Cada partida crea un mapa nuevo de bosques arcanos, ruinas,
        pantanos y abismos cubierto por la niebla: solo ves lo que tenés al lado. Explorá, derrotá a los <b>trasgos del Dominio</b>, juntá burbujas
        de poder y escapá de la <b>nube verde</b> que devora los bordes. Derrotá al guardián del <b>Trono del centro</b> y completá la
        <b>Consagración</b>: tres sellos en 15 segundos, mientras los demás intentan sabotear tu ritual. En los últimos 30 segundos llega el
        <b>Estado de Eternidad</b>. Si al final nadie se consagra... pierden todos.</p>
      <ul class="tt-datos">
        <li><b>Cuándo</b> ${ev.dias || 'domingos, martes y jueves'} (hora de Argentina)</li>
        <li><b>Duración</b> 20 minutos por partida</li>
        <li><b>Premio</b> un cofre para el ganador: cuantos más jugadores, mejor</li>
      </ul>
      ${premiosHtml()}
      <p class="tt-fin">${objetivo ? (abierto ? 'Cierra el ' : 'Abre el ') + fechaLarga(objetivo) + '.' : ''} Entrá al juego, tocá <b>Jugar</b> y elegí el cartel del evento.</p>
      </details>
    </div>
    <div class="tt-rey"><img src="./tcg-tierra-rey.webp" alt="El Rey Trasgo Dorado, guardián del Trono del Dominio" loading="lazy" /></div>
  `;
  if (detAbierto) caja.querySelector('.ev-detalles').open = true;
  caja.hidden = false;
  tick();
}

function tick() {
  if (!ev || !$('tcg-tierra') || $('tcg-tierra').hidden) return;
  const objetivo = ev.abierto ? ev.cierra : ev.abre;
  if (!objetivo) return;
  const resta = Math.max(0, Math.floor((Date.parse(objetivo) - (Date.now() + desfase)) / 1000));
  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };
  set('tt-d', String(Math.floor(resta / 86400)));
  set('tt-h', dos(Math.floor(resta / 3600) % 24));
  set('tt-m', dos(Math.floor(resta / 60) % 60));
  set('tt-s', dos(resta % 60));
  if (resta === 0) setTimeout(poll, 4000);
}

async function poll() {
  const pedir = (token) => fetch(API, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${token || KEY}`, 'content-type': 'application/json' }, body: '{}', cache: 'no-store' });
  try {
    const token = tokenSesion();
    let r = await pedir(token);
    if (!r.ok && token) r = await pedir(null);   // sesión vencida: se consulta como visitante
    if (!r.ok) throw new Error('http ' + r.status);
    ev = await r.json();
    if (ev?.ahora) desfase = Date.parse(ev.ahora) - Date.now();
  } catch {
    // sin conexión: se mantiene lo último conocido
  }
  dibujar();
}

export function syncTierra(isOpen) {
  const presente = isOpen && Boolean($('tcg-tierra'));
  if (!presente) {
    if (activo) { activo = false; clearInterval(pollTimer); clearInterval(tickTimer); }
    return;
  }
  if (ev) dibujar();
  if (!activo) {
    activo = true;
    poll();
    pollTimer = setInterval(() => { if (!document.hidden) poll(); }, POLL_MS);
    tickTimer = setInterval(tick, 1000);
  }
}
