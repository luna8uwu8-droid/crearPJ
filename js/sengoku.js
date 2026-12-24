// Maledicta · Evento "Pergaminos Sengoku" (24/12/2026).
// Un libro japonés antiguo (cosido a la vista, papel de arroz, sellos rojos) que se hojea como el
// Grimorio del Coleccionista. Contenido: el primer pergamino, "Tenki No Kami, Señor del Polvo y la Ceniza".
// Las ilustraciones tienen una lluvia lenta y sutil (CSS puro; se apaga con "reducir movimiento").

import { abrirSala, enlazarSala, restaurarSala, cerrarSala } from './tcg-sala.js?v=20261214c';
import { TEXTO } from './sengoku-texto.js?v=20261224a';

const A = (f) => `./assets/sengoku/${f}`;
const KANJI_CAP = ['一', '二', '三', '四', '五', '六', '七', '八'];
let hoja = 0;
let girando = false;
let abierto = false;
let activo = false;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const angosto = () => window.matchMedia('(max-width: 860px)').matches;

// Capa de lluvia que va encima de cada ilustración.
const LLUVIA = '<i class="sg-ll lejos" aria-hidden="true"></i><i class="sg-ll cerca" aria-hidden="true"></i><i class="sg-niebla" aria-hidden="true"></i>';
// width/height fijos: así el alto de la ilustración se conoce antes de que cargue (hace falta para paginar).
const lienzo = (src, alt, extra = '') => { const [w, h] = src.includes('tenki') ? [1000, 1094] : [762, 250];
  return `<figure class="sg-lienzo ${extra}"><img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" />${LLUVIA}</figure>`; };

// Un párrafo: los diálogos (—) y las citas («») van en cursiva, como en el original.
const parrafo = (t) => `<p class="${/^[«—]/.test(t) ? 'voz' : ''}">${esc(t)}</p>`;

const cabecera = (seccion) => `<header class="sg-cab"><span>Crónicas de Maledicta</span><span class="sg-cab-sec">${esc(seccion)}</span></header>`;
const folio = (n) => `<footer class="sg-folio">${String(n).padStart(2, '0')}</footer>`;

// --------------------------------------------------------------- páginas
// Secciones del libro. Las de texto largo se reparten solas en varias hojas según el tamaño de la
// pantalla (paginar), como un libro de verdad: nada de barras de desplazamiento dentro de la página.
function secciones() {
  const s = [];
  s.push({ id: 'guarda', fija: true, clase: 'guarda', html: `
    <div class="sg-guarda">
      <div class="sg-guarda-kanji" aria-hidden="true">戦国絵巻</div>
      <div class="sg-guarda-txt">
        <p class="sg-guarda-eye">Evento · Crónicas de Maledicta</p>
        <h3 id="sg-titulo">Pergaminos Sengoku</h3>
        <p class="sg-guarda-sub">Primer pergamino</p>
        <p class="sg-guarda-nom">Tenki No Kami</p>
        <p class="sg-guarda-cita">«No soy el primero, ni seré el último.»</p>
        <p class="sg-guarda-ayuda">Pasá las hojas con las flechas, con ← → del teclado o deslizando el dedo.</p>
      </div>
      <span class="sg-sello grande" aria-hidden="true">鬼神</span>
    </div>` });
  s.push({ id: 'portada', fija: true, fondo: 'fondo-tapa.webp', clase: 'portada', html: `
    <p class="sg-port-eye">Crónicas de Maledicta</p>
    ${lienzo(A('tenki.webp'), 'Tenki No Kami de pie sobre una nube carmesí, bajo la luna llena', 'retrato')}
    <h4 class="sg-port-tit">Tenki No Kami</h4>
    <p class="sg-port-sub">Señor del Polvo y la Ceniza</p>
    <p class="sg-port-ed">Edición ilustrada</p>` });
  s.push({ id: 'prologo', fondo: 'fondo-p02.webp', fondoSigue: 'fondo-p02.webp', seccion: 'Prólogo',
    cabeza: `<h4 class="sg-tit"><span class="sg-sello">序</span>${esc(TEXTO.prologo.titulo)}</h4>`, parrafos: TEXTO.prologo.p });
  TEXTO.capitulos.forEach((c, i) => {
    const f = `fondo-p${String(i + 3).padStart(2, '0')}.webp`;
    s.push({ id: `cap${i}`, fondo: f, fondoSigue: f, seccion: 'Relato', clase: 'capitulo',
      cabeza: `<h4 class="sg-tit"><span class="sg-sello">${KANJI_CAP[i]}</span><span><small>${c.num}.</small> ${esc(c.titulo)}</span></h4>
        ${lienzo(A(`escena-${i + 1}.webp`), `Escena ${i + 1}: ${c.titulo}`)}
        ${c.leyenda ? `<p class="sg-leyenda">${esc(c.leyenda)}</p>` : ''}`,
      parrafos: c.p });
  });
  s.push({ id: 'epilogo', fija: true, folio: true, fondo: 'fondo-p11.webp', clase: 'epilogo', html: `
    ${cabecera('Epílogo')}
    <h4 class="sg-tit"><span class="sg-sello">終</span>${esc(TEXTO.epilogo.titulo)}</h4>
    <div class="sg-texto">${TEXTO.epilogo.p.map(parrafo).join('')}</div>
    <div class="sg-epi-img">${lienzo(A('tenki.webp'), 'Tenki No Kami', 'retrato chico')}</div>` });
  const mini = (i) => `<button type="button" class="sg-mini" data-cap="${i}" title="Ir a ${esc(TEXTO.capitulos[i].num + '. ' + TEXTO.capitulos[i].titulo)}">
      ${lienzo(A(`escena-${i + 1}.webp`), `Escena ${i + 1}`)}</button>`;
  s.push({ id: 'secuencia', fija: true, par: true, fondo: 'fondo-p12.webp', clase: 'secuencia izq-mitad', html: `
    <h4 class="sg-sec-tit">Secuencia ilustrada <small>Ocho escenas</small></h4>
    <div class="sg-minis">${[0, 1, 2, 3].map(mini).join('')}</div>` });
  s.push({ id: 'secuencia2', fija: true, fondo: 'fondo-p12.webp', clase: 'secuencia der-mitad', html: `
    <h4 class="sg-sec-tit"><small>絵巻 · Fin del primer pergamino</small></h4>
    <div class="sg-minis">${[4, 5, 6, 7].map(mini).join('')}</div>` });
  return s;
}

// Hoja de respeto para que la secuencia ilustrada quede en dos páginas enfrentadas.
const BLANCA = { fondo: 'fondo-p11.webp', clase: 'blanca', html: `<div class="sg-blanca"><span aria-hidden="true">雨</span><p>Aquella noche no anunció lluvia, sino una calamidad.</p></div>` };

let cache = { clave: '', pags: null, inicio: null };

// Se precargan las ilustraciones al abrir el libro, para que no aparezcan en negro al pasar las hojas.
let precargadas = false;
function precargar() {
  if (precargadas) return;
  precargadas = true;
  ['tenki.webp', 'fondo-tapa.webp', 'fondo-p11.webp', 'fondo-p12.webp', ...Array.from({ length: 8 }, (_, i) => `escena-${i + 1}.webp`),
    ...Array.from({ length: 9 }, (_, i) => `fondo-p${String(i + 2).padStart(2, '0')}.webp`)]
    .forEach((f) => { const im = new Image(); im.decoding = 'async'; im.src = A(f); im.decode?.().catch(() => {}); });
}

// Reparte el texto en hojas del tamaño real de la página (ancho × alto en píxeles).
const pHtml = (q) => `<p class="${q.voz ? 'voz' : ''} ${q.sigue ? 'sigue' : ''}">${esc(q.t)}</p>`;
function paginar(w, h) {
  const clave = `${Math.round(w)}x${Math.round(h)}`;
  if (cache.clave === clave && cache.pags) return cache;
  const med = document.createElement('div');
  med.className = 'sala-sengoku sg-medidor';
  med.setAttribute('aria-hidden', 'true');
  med.style.cssText = `position:fixed;left:-99999px;top:0;width:${w}px;height:${h}px;visibility:hidden;pointer-events:none;opacity:1;display:block;padding:0;--pw:${w}px;--ph:${h}px;`;
  document.body.appendChild(med);
  const pags = [];
  const inicio = {};
  let n = 0;   // número de página impreso (la guarda no cuenta)
  const desborda = (t) => t.scrollHeight > t.clientHeight + 1;
  for (const sec of secciones()) {
    if (sec.par && pags.length % 2 === 1) { n++; pags.push({ ...BLANCA }); }
    inicio[sec.id] = pags.length;
    if (sec.fija) {
      if (sec.id !== 'guarda') n++;
      pags.push({ fondo: sec.fondo, clase: sec.clase, html: sec.html + (sec.folio ? folio(n) : '') });
      continue;
    }
    const cola = sec.parrafos.map((t) => ({ t, voz: /^[«—]/.test(t), sigue: false }));
    let primera = true;
    while (cola.length) {
      n++;
      const fondo = primera ? sec.fondo : sec.fondoSigue;
      const clase = `${sec.clase || ''}${primera ? '' : ' sigue'}`;
      const arriba = cabecera(sec.seccion) + (primera ? sec.cabeza : '');
      med.innerHTML = `<div class="sg-pag uno ${clase}" style="width:${w}px;height:${h}px;--fondo:url('${A(fondo)}')">${arriba}<div class="sg-texto"></div>${folio(n)}</div>`;
      const t = med.querySelector('.sg-texto');
      const puestos = [];
      while (cola.length) {
        const q = cola[0];
        t.insertAdjacentHTML('beforeend', pHtml(q));
        if (!desborda(t)) { puestos.push(pHtml(q)); cola.shift(); continue; }
        // No entra entero: se corta por palabras (búsqueda binaria) y el resto pasa a la hoja siguiente.
        t.lastElementChild.remove();
        const pal = q.t.split(' ');
        let lo = 0, hi = pal.length - 1;
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          t.insertAdjacentHTML('beforeend', pHtml({ ...q, t: pal.slice(0, mid).join(' ') }));
          const ok = !desborda(t);
          t.lastElementChild.remove();
          if (ok) lo = mid; else hi = mid - 1;
        }
        if (lo >= 4 && pal.length - lo >= 3) {
          puestos.push(pHtml({ ...q, t: pal.slice(0, lo).join(' ') }));
          cola[0] = { t: pal.slice(lo).join(' '), voz: q.voz, sigue: true };
        } else if (!puestos.length) {   // pantalla diminuta: va igual, aunque no entre
          puestos.push(pHtml(q)); cola.shift();
        }
        break;
      }
      pags.push({ fondo, clase, html: `${arriba}<div class="sg-texto">${puestos.join('')}</div>${folio(n)}` });
      primera = false;
    }
  }
  med.remove();
  cache = { clave, pags, inicio };
  return cache;
}

const htmlPagina = (pg, lado) => pg
  ? `<div class="sg-pag ${lado} ${pg.clase}"${pg.fondo ? ` style="--fondo:url('${A(pg.fondo)}')"` : ''}>${pg.html}</div>`
  : `<div class="sg-pag ${lado} vacia"></div>`;

// --------------------------------------------------------------- sección del sitio
const TAPA = `<span class="sg-tapa" aria-hidden="true">
    <span class="sg-costura">${'<b></b>'.repeat(5)}</span>
    <span class="sg-daisen"><span>戦国絵巻</span><small>Pergaminos Sengoku</small></span>
    <span class="sg-tapa-sello">鬼</span>
  </span>`;

export const renderSengokuSection = () => `
  <div class="section-intro">
    <p class="eyebrow">Eventos</p>
    <h2>Eventos</h2>
    <p class="section-subtitle">Acontecimientos actuales e históricos del servidor.</p>
  </div>
  <div class="sg-evento">
    <button type="button" class="sg-tile" id="sg-tile" aria-haspopup="dialog">
      <span class="sg-tile-libro">${TAPA}</span>
      <span class="sg-tile-txt">
        <span class="sg-tile-eye">Evento · Libro ilustrado</span>
        <span class="sg-tile-tit">Pergaminos Sengoku</span>
        <span class="sg-tile-sub">Los Oni Yōkai despiertan en los confines de Maledicta. Abrí el primer pergamino y leé la caída de
          <b>Tenki No Kami, Señor del Polvo y la Ceniza</b>, en ocho escenas ilustradas.</span>
        <span class="sg-tile-cta">Abrir el pergamino</span>
      </span>
    </button>
  </div>
  <div class="sala sala-sengoku" id="sala-sengoku" hidden role="dialog" aria-modal="true" aria-labelledby="sg-titulo">
    <div class="sala-caja">
      <button type="button" class="sala-x" data-cerrar-sala aria-label="Cerrar el pergamino">×</button>
      <section class="sg" id="sengoku" aria-label="Pergaminos Sengoku"><div id="sg-cuerpo" class="sg-cuerpo"></div></section>
    </div>
  </div>
`;

// --------------------------------------------------------------- libro
// Tamaño de una página según el espacio disponible (A4 vertical, como el PDF).
function tamPagina(paso) {
  const caja = $('sg-cuerpo');
  const anchoDisp = Math.max(240, (caja?.clientWidth || innerWidth) - (paso === 2 ? 150 : 20));
  const altoDisp = Math.max(320, (caja?.clientHeight || innerHeight) - (paso === 2 ? 76 : 110));
  // En el celular la hoja usa todo el alto (el papel se estira un poco) para que la letra se lea cómoda.
  if (paso === 1) { const w1 = Math.min(anchoDisp, 520); return { w: Math.floor(w1), h: Math.floor(Math.min(altoDisp, w1 * 1.9)) }; }
  let h = altoDisp;
  let w = h / 1.4142;
  if (w * paso > anchoDisp) { w = anchoDisp / paso; h = w * 1.4142; }
  return { w: Math.floor(w), h: Math.floor(h) };
}

let ultimo = null;
function dibujar() {
  const cuerpo = $('sg-cuerpo');
  if (!cuerpo) return;
  const paso = angosto() ? 1 : 2;
  const { w, h } = tamPagina(paso);
  const { pags, inicio } = paginar(w, h);
  const maxHoja = Math.ceil(pags.length / paso) - 1;
  hoja = Math.max(0, Math.min(hoja, maxHoja));
  ultimo = { pags, paso, maxHoja };
  const ir = (id) => Math.floor(inicio[id] / paso);
  const marcas = [['序', 'prologo', 'Prólogo'], ...KANJI_CAP.map((k, i) => [k, `cap${i}`, `${TEXTO.capitulos[i].num}. ${TEXTO.capitulos[i].titulo}`]), ['終', 'epilogo', 'Epílogo'], ['絵', 'secuencia', 'Secuencia ilustrada']];
  // La marca encendida es la del último capítulo que empieza en o antes de esta hoja.
  let actual = -1;
  marcas.forEach(([, id], i) => { if (ir(id) <= hoja) actual = i; });
  cuerpo.innerHTML = `
    <div class="sg-libro ${paso === 1 ? 'uno' : ''}" id="sg-libro" style="--pw:${w}px;--ph:${h}px">
      <div class="sg-hojas" id="sg-hojas">${paso === 2 ? htmlPagina(pags[hoja * 2], 'izq') + htmlPagina(pags[hoja * 2 + 1], 'der') : htmlPagina(pags[hoja], 'uno')}</div>
      <button type="button" class="sg-flecha ant" id="sg-ant" aria-label="Página anterior" ${hoja === 0 ? 'disabled' : ''}>‹</button>
      <button type="button" class="sg-flecha sig" id="sg-sig" aria-label="Página siguiente" ${hoja >= maxHoja ? 'disabled' : ''}>›</button>
    </div>
    <nav class="sg-indice" aria-label="Capítulos">
      ${marcas.map(([k, id, t], i) => `<button type="button" data-hoja="${ir(id)}" class="${i === actual ? 'on' : ''}" title="${esc(t)}" aria-label="${esc(t)}">${k}</button>`).join('')}
    </nav>`;
  $('sg-ant')?.addEventListener('click', () => voltear(-1));
  $('sg-sig')?.addEventListener('click', () => voltear(1));
  cuerpo.querySelectorAll('[data-hoja]').forEach((b) => b.addEventListener('click', () => voltear(Number(b.dataset.hoja) - hoja)));
  cuerpo.querySelectorAll('.sg-mini').forEach((b) => b.addEventListener('click', () => voltear(ir(`cap${b.dataset.cap}`) - hoja)));
  const hojas = $('sg-hojas');
  let x0 = null;
  hojas?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  hojas?.addEventListener('touchend', (e) => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) voltear(dx < 0 ? 1 : -1);
  });
}

// Vuelta de hoja en 3D (en una sola página: deslizamiento suave), igual que el Grimorio.
function voltear(delta) {
  if (girando || !delta || !ultimo) return;
  const { pags, paso, maxHoja } = ultimo;
  const destino = Math.max(0, Math.min(maxHoja, hoja + delta));
  if (destino === hoja) return;
  const hojas = $('sg-hojas');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!hojas || reducido) { hoja = destino; dibujar(); return; }
  const adelante = destino > hoja;
  girando = true;
  if (paso === 1) {
    hojas.classList.add(adelante ? 'sale-izq' : 'sale-der');
    setTimeout(() => { hoja = destino; dibujar(); const h = $('sg-hojas'); h?.classList.add(adelante ? 'entra-der' : 'entra-izq'); setTimeout(() => { h?.classList.remove('entra-der', 'entra-izq'); girando = false; }, 300); }, 260);
    return;
  }
  const viejaIzq = htmlPagina(pags[hoja * 2], 'izq');
  const viejaDer = htmlPagina(pags[hoja * 2 + 1], 'der');
  const nuevaIzq = htmlPagina(pags[destino * 2], 'izq');
  const nuevaDer = htmlPagina(pags[destino * 2 + 1], 'der');
  hojas.innerHTML = adelante ? viejaIzq + nuevaDer : nuevaIzq + viejaDer;
  const giro = document.createElement('div');
  giro.className = `sg-giro ${adelante ? 'adelante' : 'atras'}`;
  giro.innerHTML = `<div class="cara frente">${adelante ? viejaDer : viejaIzq}</div><div class="cara dorso">${adelante ? nuevaIzq : nuevaDer}</div>`;
  hojas.appendChild(giro);
  requestAnimationFrame(() => requestAnimationFrame(() => giro.classList.add('vuelta')));
  setTimeout(() => { hoja = destino; girando = false; dibujar(); }, 900);
}

function teclas(e) {
  if (!abierto || !$('sg-libro')) return;
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); $('sg-sig')?.click(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); $('sg-ant')?.click(); }
}

let anchoPrevio = null;
let tRedim = null;
const alCambiarTamano = () => {
  const a = angosto();
  if (a !== anchoPrevio) { anchoPrevio = a; hoja = 0; }
  clearTimeout(tRedim);
  tRedim = setTimeout(() => { if (abierto && !girando) dibujar(); }, 150);
};

export function syncSengoku(isOpen) {
  const presente = isOpen && Boolean($('sg-tile'));
  if (!presente) {
    if (activo) { activo = false; document.removeEventListener('keydown', teclas); window.removeEventListener('resize', alCambiarTamano); }
    if (abierto && !$('sg-tile')) cerrarSala();
    return;
  }
  enlazarSala('sala-sengoku');
  restaurarSala('sala-sengoku');
  const tile = $('sg-tile');
  if (tile && !tile.dataset.b) {
    tile.dataset.b = '1';
    tile.addEventListener('click', () => {
      abierto = true; hoja = 0;
      precargar();
      abrirSala('sala-sengoku', () => { abierto = false; }, { pantallaCompleta: true });
      dibujar();
      // Si la letra termina de cargar después, se vuelve a repartir el texto con sus medidas reales.
      document.fonts?.ready.then(() => { cache.clave = ''; if (abierto && !girando) dibujar(); });
    });
  }
  if (abierto) dibujar();
  if (!activo) {
    activo = true;
    anchoPrevio = angosto();
    document.addEventListener('keydown', teclas);
    window.addEventListener('resize', alCambiarTamano);
  }
}
