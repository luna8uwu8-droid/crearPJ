// Maledicta TCG · cartel del evento "La Resurrección del Liche" (Kaiser el Liche).
// El estado (abierto / cuándo abre / cuándo cierra) lo da el servidor del juego: raid_evento_estado().

const API = 'https://yfbsvhkykqcntlfzpbvn.supabase.co/rest/v1/rpc/raid_evento_estado';
const KEY = 'sb_publishable_NRYGsg6B56Wlq0W0G9ja3Q_oF4mvNz6'; // clave "publishable": pública por diseño
const POLL_MS = 5 * 60 * 1000;

let ev = null;
let activo = false;
let pollTimer = 0;
let tickTimer = 0;
let desfase = 0;   // reloj del servidor - reloj local (ms)

const $ = (id) => document.getElementById(id);
const dos = (n) => String(n).padStart(2, '0');
const fechaLarga = (iso) => new Date(iso).toLocaleString('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false,
});

export const renderLicheSection = () => `<section class="tcg-liche" id="tcg-liche" hidden aria-live="polite"></section>`;

function dibujar() {
  const caja = $('tcg-liche');
  if (!caja) return;
  if (!ev || ev.oculto) { caja.hidden = true; caja.innerHTML = ''; return; }
  const abierto = !!ev.abierto;
  const objetivo = abierto ? ev.cierra : ev.abre;
  caja.classList.toggle('abierto', abierto);
  const detAbierto = !!caja.querySelector('.ev-detalles')?.open;
  caja.innerHTML = `
    <div class="tl-niebla" aria-hidden="true"></div>
    <div class="tl-almas" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
    <div class="tl-texto">
      <p class="eyebrow">Evento cooperativo · de 2 a 6 jugadores</p>
      <h3>La Resurrección del Liche</h3>
      <p class="tl-sub">Kaiser el Liche, el Emperador de los Muertos, ha despertado.</p>
      <div class="tl-contador ${abierto ? 'on' : ''}" role="timer">
        <span class="tl-lbl">${abierto ? 'Abierto · cierra en' : 'Abre en'}</span>
        <span class="tl-num"><b id="tl-d">–</b><small>días</small></span>
        <span class="tl-num"><b id="tl-h">–</b><small>horas</small></span>
        <span class="tl-num"><b id="tl-m">–</b><small>min</small></span>
        <span class="tl-num"><b id="tl-s">–</b><small>seg</small></span>
      </div>
      <details class="ev-detalles"><summary><span>Ver detalles y premios</span><i aria-hidden="true">▾</i></summary>
      <p>Durante siglos durmió bajo las criptas selladas del reino, esperando que la última vela se apagara. Ahora su corona de hueso vuelve a brillar
        y sus legiones de esqueletos, caballeros malditos y espectros marchan sobre los vivos. <b>Ningún héroe puede vencerlo solo</b>:
        reuní de 2 a 6 aventureros, cada uno con su propio mazo, y enfrenten juntos su tablero de 7 × 7. Cuantos más sean, más poderoso se vuelve el Liche.</p>
      <ul class="tl-datos">
        <li><b>Cuándo</b> de jueves a sábado (hora de Argentina)</li>
        <li><b>Cuánto</b> una batalla cada 12 horas</li>
        <li><b>Premio</b> secreto para cada vencedor, y una Tirada del Destino con dado de 20 caras</li>
      </ul>
      <p class="tl-fin">${objetivo ? (abierto ? 'Cierra el ' : 'Abre el ') + fechaLarga(objetivo) + '.' : ''} Entrá al juego, tocá <b>Jugar</b> y elegí el cartel del evento.</p>
      </details>
    </div>
    <div class="tl-kaiser"><div class="tl-chispas" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><img src="./tcg-kaiser.webp?v=2" alt="Kaiser el Liche, un esqueleto gigante con corona dorada y ojos de fuego verde" loading="lazy" /></div>
  `;
  if (detAbierto) caja.querySelector('.ev-detalles').open = true;
  caja.hidden = false;
  tick();
}

function tick() {
  if (!ev || !$('tcg-liche') || $('tcg-liche').hidden) return;
  const objetivo = ev.abierto ? ev.cierra : ev.abre;
  if (!objetivo) return;
  const resta = Math.max(0, Math.floor((Date.parse(objetivo) - (Date.now() + desfase)) / 1000));
  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };
  set('tl-d', String(Math.floor(resta / 86400)));
  set('tl-h', dos(Math.floor(resta / 3600) % 24));
  set('tl-m', dos(Math.floor(resta / 60) % 60));
  set('tl-s', dos(resta % 60));
  if (resta === 0) setTimeout(poll, 4000);
}

async function poll() {
  try {
    const r = await fetch(API, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }, body: '{}', cache: 'no-store' });
    if (!r.ok) throw new Error('http ' + r.status);
    ev = await r.json();
    if (ev?.ahora) desfase = Date.parse(ev.ahora) - Date.now();
  } catch {
    // sin conexión: se mantiene lo último conocido
  }
  dibujar();
}

export function syncLiche(isOpen) {
  const presente = isOpen && Boolean($('tcg-liche'));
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
