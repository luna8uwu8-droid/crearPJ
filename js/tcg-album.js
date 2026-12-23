// Maledicta TCG · Grimorio del Coleccionista (álbum de figuritas) y Salón de Logros.
// Cada jugador ve SOLO su álbum: el servidor responde con auth.uid() (RPC album_mio / logros_mios).
// Las cartas salen del catálogo del servidor, así que cuando se suben cartas nuevas el álbum se
// actualiza solo (si una carta nueva todavía no tiene miniatura, se muestra su reverso con el nombre).

import { abrirSala, cerrarSala, enlazarSala, restaurarSala, salaAbierta, portal } from './tcg-sala.js?v=20261214c';

const IMG = (id) => `./tcg-cartas/${id}.webp`;
const POR_PAGINA = 9;
const RAREZAS = ['Común', 'Rara', 'Épica', 'Legendaria', 'Mítica'];
const TIPOS = { 0: 'Personaje', 1: 'Magia rápida', 2: 'Magia con tiempo', 3: 'Equipamiento', 4: 'Magia', 5: 'Trampa' };
const CAPITULOS = [
  { id: 'heroes', titulo: 'Héroes y Bestias', sub: 'Guerreros, hechiceras y criaturas de leyenda', tipos: [0] },
  { id: 'arsenal', titulo: 'El Arsenal del Herrero', sub: 'Acero forjado en sangre y ceniza', tipos: [3] },
  { id: 'grimorio', titulo: 'Grimorio de los Elementos', sub: 'Conjuros de fuego, hielo, arena y piedra', tipos: [1, 2, 4] },
  { id: 'trampas', titulo: 'Trampas y Maleficios', sub: 'Lo que acecha bajo la tierra', tipos: [5] },
];
const NUMEROS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
// Secciones aparte para las versiones especiales de cada carta (después de los capítulos comunes).
const SECCION_SHINY = { id: 'shiny', titulo: 'Bóveda de los Destellos', sub: 'La versión Shiny de cada carta: brillan con luz propia', num: '✧', clase: 'shiny' };
const SECCION_MITICA = { id: 'miticas', titulo: 'Salón de las Míticas', sub: 'Cartas llevadas a la rareza máxima por evolución · no hacen falta para la medalla', num: 'M', clase: 'mitica', extra: true };
// Estilos visuales especiales (23/12/2026): cada carta + estilo existe una sola vez en todo el juego.
const SECCIONES_ESTILO = [
  { id: 'est:metal', estilo: 'metal', titulo: 'La Forja de los Espejos', sub: 'Acabado metálico tipo espejo: plata, oro, azul o rojo · cada una existe una sola vez en el juego', num: 'Fe', clase: 'est-metal', extra: true, pref: 'Fe' },
  { id: 'est:relieve', estilo: 'relieve', titulo: 'Galería del Relieve', sub: 'Marcos y figuras que se levantan al tacto · cada una existe una sola vez en el juego', num: 'R', clase: 'est-relieve', extra: true, pref: 'R' },
  { id: 'est:fluorescente', estilo: 'fluorescente', titulo: 'La Cripta Fluorescente', sub: 'Absorben la luz y brillan en la oscuridad · cada una existe una sola vez en el juego', num: 'F', clase: 'est-fluorescente', extra: true, pref: 'F' },
  { id: 'est:transparente', estilo: 'transparente', titulo: 'La Vitrina de Acetato', sub: 'Transparentes como el vidrio · cada una existe una sola vez en el juego', num: 'T', clase: 'est-transparente', extra: true, pref: 'T' },
];
const ESTILOS = SECCIONES_ESTILO.map((e) => e.estilo);
const SECCION_HOMENAJE = { titulo: 'El Salón del Homenaje', sub: 'Cromos brillantes de los años 80 · Legendarias que salen con 0,02 % en cualquier sobre y se pueden repetir', num: '★', clase: 'homenaje', especial: true };
const VARIANTE = { normal: 'Versión normal', shiny: 'Versión Shiny', mitica: 'Versión Mítica', metal: 'Versión Metal', relieve: 'Versión Relieve', fluorescente: 'Versión Fluorescente', transparente: 'Versión Transparente' };
// ¿Tiene esta figurita? Normal = tiene la carta en cualquier versión; Shiny, Mítica y los estilos, esa versión.
const tiene = (c) => (c.var === 'shiny' ? c.shiny > 0 : c.var === 'mitica' ? (c.mitica || 0) > 0
  : ESTILOS.includes(c.var) ? (c.estilos?.[c.var] || 0) > 0 : c.normal > 0 || c.shiny > 0);
const tieneCarta = (c) => c.normal > 0 || c.shiny > 0;

let lc = null;
let st = { cargando: false, cargado: false, error: '', sesion: null, album: null, logros: null, filtro: 'todas', buscar: '', hoja: 0, abierto: false, cat: 'todas' };
let activo = false;
let girando = false;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n) => Number(n ?? 0).toLocaleString('es-AR');
const angosto = () => window.matchMedia('(max-width: 860px)').matches;
const cargarLib = async () => (lc ||= await import('../cuenta/luna-comun.js'));

// --------------------------------------------------------------- emblemas (SVG originales)
const EMBLEMA = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <defs><linearGradient id="alb-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#e7bd83"/><stop offset="1" stop-color="#8a5a24"/></linearGradient></defs>
  <g fill="none" stroke="url(#alb-oro)" stroke-width="2.2">
    <circle cx="100" cy="100" r="86"/><circle cx="100" cy="100" r="74" stroke-dasharray="2 6"/>
    ${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const x = 100 + Math.cos(a) * 80, y = 100 + Math.sin(a) * 80;
      return `<path d="M${(x - 3).toFixed(1)} ${(y - 4).toFixed(1)} l3 8 l3 -8 M${(x - 3).toFixed(1)} ${y.toFixed(1)} h6"/>`; }).join('')}
  </g>
  <g fill="url(#alb-oro)">
    <path d="M100 30 L106 52 L104 142 L100 168 L96 142 L94 52 Z"/>
    <path d="M78 140 h44 v6 h-44 z"/><circle cx="100" cy="152" r="5"/>
    <path d="M100 70 C 70 52, 42 58, 30 86 C 48 76, 62 78, 70 88 C 56 92, 48 104, 46 120 C 60 104, 76 102, 92 110 Z" opacity=".95"/>
    <path d="M100 70 C 130 52, 158 58, 170 86 C 152 76, 138 78, 130 88 C 144 92, 152 104, 154 120 C 140 104, 124 102, 108 110 Z" opacity=".95"/>
    <path d="M100 58 c-10 0 -16 8 -16 16 c0 6 4 10 8 12 l8 10 l8 -10 c4 -2 8 -6 8 -12 c0 -8 -6 -16 -16 -16z"/>
  </g>
  <ellipse cx="100" cy="74" rx="4" ry="7" fill="#2a0d12"/>
</svg>`;

export const LIBRO_MEDALLA = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <defs><linearGradient id="lm-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset="1" stop-color="#b9832f"/></linearGradient>
  <linearGradient id="lm-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a1530"/><stop offset="1" stop-color="#3a0714"/></linearGradient></defs>
  <circle cx="32" cy="32" r="30" fill="#1b0b10" stroke="url(#lm-o)" stroke-width="3"/>
  <path d="M12 20 q10 -5 20 1 v26 q-10 -6 -20 -1 z" fill="url(#lm-c)" stroke="url(#lm-o)" stroke-width="1.6"/>
  <path d="M52 20 q-10 -5 -20 1 v26 q10 -6 20 -1 z" fill="url(#lm-c)" stroke="url(#lm-o)" stroke-width="1.6"/>
  <path d="M16 24 q7 -3 13 1 M16 29 q7 -3 13 1 M16 34 q7 -3 13 1 M48 24 q-7 -3 -13 1 M48 29 q-7 -3 -13 1 M48 34 q-7 -3 -13 1" stroke="#f3d9a2" stroke-width="1" fill="none" opacity=".7"/>
  <path d="M32 21 v28" stroke="url(#lm-o)" stroke-width="2"/>
  <path d="M30 46 l2 10 l2 -10" fill="#c22d4c"/><circle cx="32" cy="15" r="4" fill="#9fd7ff" stroke="url(#lm-o)" stroke-width="1.5"/>
</svg>`;

// --------------------------------------------------------------- estructura
export const renderAlbumSection = () => `
  <div class="vit-col">
    <button type="button" class="vit-tile vit-grimorio" id="alb-tile" aria-haspopup="dialog">
      <span class="vit-libro" aria-hidden="true"><span class="alb-tapa cerrada mini">${EMBLEMA}<span class="alb-tapa-tit">Grimorio del<br>Coleccionista</span></span></span>
      <span class="vit-eyebrow">Tu álbum de cartas · privado</span>
      <span class="vit-tit">Grimorio del Coleccionista</span>
      <span class="vit-sub" id="alb-tile-sub">Pegá cada carta del juego en versión normal y Shiny, y ganá la medalla de Coleccionista.</span>
      <span class="vit-cta">Abrir el Grimorio</span>
    </button>
  </div>
  <div class="sala sala-grimorio" id="sala-grimorio" hidden role="dialog" aria-modal="true" aria-labelledby="alb-titulo">
    <div class="sala-caja">
      <button type="button" class="sala-x" data-cerrar-sala aria-label="Cerrar el Grimorio">×</button>
      <section class="alb" id="album" aria-labelledby="alb-titulo">
        <div class="alb-cab">
          <div>
            <p class="eyebrow">Tu colección · solo la ves vos</p>
            <h3 id="alb-titulo">El Grimorio del Coleccionista</h3>
            <p>Cada carta del juego tiene su lugar en estas páginas. Conseguila en <b>versión normal</b> y en <b>versión Shiny</b> para completar el álbum
              y ganar la medalla de <b>Coleccionista de Cartas</b>. Cuando llegan cartas nuevas al juego, aparecen solas acá.</p>
          </div>
        </div>
        <div id="alb-cuerpo" class="alb-cuerpo"><div class="alb-aviso">Abriendo el grimorio…</div></div>
      </section>
    </div>
  </div>
  <div class="alb-modal" id="alb-modal" hidden></div>
`;

const SELLOS = `<svg viewBox="0 0 220 120" aria-hidden="true">
  <defs><linearGradient id="lg-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".55" stop-color="#d6a258"/><stop offset="1" stop-color="#7a4a14"/></linearGradient>
  <linearGradient id="lg-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6ff"/><stop offset=".55" stop-color="#b46be0"/><stop offset="1" stop-color="#4b1a7a"/></linearGradient></defs>
  ${[[40, 70, 'o', 'II', .82], [110, 56, 'v', 'V', 1], [180, 70, 'o', 'IV', .82]].map(([x, y, c, t, k]) => {
    const r = 34 * k; const pts = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    return `<polygon points="${pts}" fill="url(#lg-${c})" stroke="#3a1a08" stroke-width="2"/><text x="${x}" y="${y + 9 * k}" text-anchor="middle" font-family="Cinzel,serif" font-size="${26 * k}" fill="#2a1206">${t}</text>`;
  }).join('')}
</svg>`;

export const renderLogrosSection = () => `
  <div class="vit-col">
    <button type="button" class="vit-tile vit-logros" id="lgr-tile" aria-haspopup="dialog">
      <span class="vit-sellos" aria-hidden="true">${SELLOS}</span>
      <span class="vit-eyebrow">Hazañas · también en el juego</span>
      <span class="vit-tit">Salón de los Logros</span>
      <span class="vit-sub" id="lgr-tile-sub">Desafíos difíciles de verdad, validados por el servidor, con premios de oro y sobres.</span>
      <span class="vit-cta">Ver mis logros</span>
    </button>
  </div>
  <div class="sala sala-logros" id="sala-logros" hidden role="dialog" aria-modal="true" aria-labelledby="lgr-titulo">
    <div class="sala-caja">
      <button type="button" class="sala-x" data-cerrar-sala aria-label="Cerrar el Salón de los Logros">×</button>
      <section class="lgr" id="logros" aria-labelledby="lgr-titulo">
        <div class="alb-cab">
          <div>
            <p class="eyebrow">Hazañas · se ven también en el juego</p>
            <h3 id="lgr-titulo">Salón de los Logros</h3>
            <p>Desafíos difíciles de verdad. Los valida el servidor con tus partidas reales y cada uno da un premio de oro o sobres. Una vez ganados, son tuyos para siempre.</p>
          </div>
        </div>
        <div id="lgr-cuerpo" class="lgr-cuerpo"></div>
      </section>
    </div>
  </div>
`;

// Lista ordenada de cartas del álbum con su número de figurita.
function cartasOrdenadas() {
  const todas = st.album?.cartas || [];
  const base = todas.filter((c) => !c.edicion);
  const out = [];
  let n = 0;
  for (const cap of CAPITULOS) {
    const lista = base.filter((c) => cap.tipos.includes(+c.tipo)).sort((a, b) => a.rareza - b.rareza || a.nombre.localeCompare(b.nombre, 'es'));
    for (const c of lista) out.push({ ...c, cap: cap.id, n: ++n });
  }
  // Cartas de tipos que no estén en ningún capítulo (por si se agregan tipos nuevos).
  for (const c of base) if (!out.some((x) => x.id === c.id)) out.push({ ...c, cap: 'heroes', n: ++n });
  // Mismo orden para las secciones Shiny y Míticas.
  const normales = out.slice();
  for (const c of normales) out[out.indexOf(c)] = { ...c, var: 'normal', key: 'normal:' + c.id };
  for (const c of normales) if (c.shiny_posible) out.push({ ...c, var: 'shiny', key: 'shiny:' + c.id, cap: 'shiny', n: ++n });
  let m = 0;
  for (const c of normales) if (c.mitica_posible ?? [0, 3].includes(+c.tipo)) out.push({ ...c, var: 'mitica', key: 'mitica:' + c.id, cap: 'miticas', n: null, m: ++m });
  for (const sec of SECCIONES_ESTILO) {
    let k = 0;
    for (const c of normales) out.push({ ...c, var: sec.estilo, key: sec.estilo + ':' + c.id, cap: sec.id, n: null, pref: sec.pref, k: ++k });
  }
  const eds = st.album?.ediciones || [];
  for (const e of eds) {
    const lista = todas.filter((c) => c.edicion === e.id).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    for (const c of lista) out.push({ ...c, var: 'normal', key: 'normal:' + c.id, cap: 'ed:' + e.id, n: null });
  }
  return out;
}

function capitulos() {
  const caps = CAPITULOS.map((c, i) => ({ ...c, num: NUMEROS[i] }));
  caps.push(SECCION_SHINY, SECCION_MITICA, ...SECCIONES_ESTILO);
  for (const e of st.album?.ediciones || []) {
    if ((st.album?.cartas || []).some((c) => c.edicion === e.id)) {
      if (e.id === 'homenaje') { caps.push({ id: 'ed:' + e.id, ...SECCION_HOMENAJE }); continue; }
      caps.push({ id: 'ed:' + e.id, titulo: `Páginas del ${e.nombre === 'Navidad' ? 'Solsticio' : e.nombre}`, sub: `Edición limitada ${e.nombre}: no hace falta para completar el álbum`, especial: true, num: '✦' });
    }
  }
  return caps;
}

const pasaFiltro = (c) => {
  if (st.filtro === 'tengo' && !tiene(c)) return false;
  // "Me faltan": cartas que no tenés en ninguna versión (las Shiny y Míticas tienen su propio lugar).
  if (st.filtro === 'faltan' && (c.var !== 'normal' || tiene(c))) return false;
  // "Falta Shiny": cartas que ya tenés pero todavía no en Shiny.
  if (st.filtro === 'shiny' && (c.var !== 'shiny' || tiene(c) || !tieneCarta(c))) return false;
  if (st.buscar && !c.nombre.toLowerCase().includes(st.buscar.toLowerCase())) return false;
  return true;
};

// Cantidad de cartas del álbum (sin ediciones limitadas) que entran en cada filtro.
function cuantasFiltro(k) {
  const prev = st.filtro; const b = st.buscar;
  st.filtro = k; st.buscar = '';
  const n = cartasOrdenadas().filter((c) => !c.edicion && pasaFiltro(c)).length;
  st.filtro = prev; st.buscar = b;
  return n;
}

// Páginas: [ {tipo:'indice'} , {cap, cartas:[...], primera} ... ]
function paginas() {
  const lista = cartasOrdenadas().filter(pasaFiltro);
  const pags = [{ tipo: 'indice' }];
  for (const cap of capitulos()) {
    const delCap = lista.filter((c) => c.cap === cap.id);
    if (!delCap.length) continue;
    for (let i = 0; i < delCap.length; i += POR_PAGINA) pags.push({ tipo: 'cartas', cap, cartas: delCap.slice(i, i + POR_PAGINA), primera: i === 0 });
  }
  if (pags.length % 2 === 1) pags.push({ tipo: 'fin' });
  return pags;
}

function progreso() {
  const base = (st.album?.cartas || []).filter((c) => !c.edicion);
  const normal = base.filter((c) => c.normal > 0 || c.shiny > 0).length;
  const shiny = base.filter((c) => c.shiny > 0).length;
  const shinyTotal = base.filter((c) => c.shiny_posible).length;
  const mitBase = base.filter((c) => c.mitica_posible ?? [0, 3].includes(+c.tipo));
  const mitica = mitBase.filter((c) => (c.mitica || 0) > 0).length;
  const estilos = base.reduce((t, c) => t + ESTILOS.filter((e) => (c.estilos?.[e] || 0) > 0).length, 0);
  return { normal, shiny, total: base.length, shinyTotal, mitica, miticaTotal: mitBase.length, estilos, estilosTotal: base.length * ESTILOS.length, fig: normal + shiny, figTotal: base.length + shinyTotal };
}

// --------------------------------------------------------------- dibujo de páginas
function htmlFigurita(c) {
  const tengo = tiene(c);
  const v = c.var || 'normal';
  // En los capítulos comunes la figurita es la carta; el brillo Shiny y el aura Mítica van en sus secciones.
  const homenaje = c.edicion === 'homenaje';
  const cls = ['alb-fig', `v-${v}`, tengo ? 'si' : 'no', v === 'shiny' && tengo ? 'shiny' : '', homenaje ? 'homenaje' : '', `r${v === 'mitica' ? 4 : c.rareza}`].join(' ');
  const marca = c.n ? '#' + String(c.n).padStart(3, '0') : c.pref ? c.pref + String(c.k).padStart(3, '0') : c.m ? 'M' + String(c.m).padStart(2, '0') : homenaje ? '★' : '✦';
  const sec = SECCIONES_ESTILO.find((x) => x.estilo === v);
  const sello = v === 'shiny' ? `<i class="sh ${tengo ? 'on' : ''}" title="${VARIANTE.shiny}">S</i>`
    : v === 'mitica' ? `<i class="mt ${tengo ? 'on' : ''}" title="${VARIANTE.mitica}">M</i>`
    : sec ? `<i class="es ${tengo ? 'on' : ''}" title="${VARIANTE[v]}">${sec.pref}</i>`
    : homenaje ? `<i class="hm ${tengo ? 'on' : ''}" title="Homenaje">★</i>`
    : `<i class="${tengo ? 'on' : ''}" title="${VARIANTE.normal}">N</i>`;
  return `<button type="button" class="${cls}" data-carta="${esc(c.key || 'normal:' + c.id)}" aria-label="${esc(c.nombre)} · ${VARIANTE[v]}${tengo ? '' : ' (te falta)'}">
    <span class="alb-marco">
      <img src="${IMG(c.id)}" alt="" loading="lazy" onerror="this.closest('.alb-marco').classList.add('sin-img')" />
      <span class="alb-dorso"><b>${esc(c.nombre)}</b></span>
      ${tengo ? '' : `<span class="alb-falta">${marca}</span>`}
    </span>
    <span class="alb-pie">
      <span class="alb-nom">${esc(c.nombre)}</span>
      <span class="alb-sellos">${sello}</span>
    </span>
  </button>`;
}

function htmlPagina(p, lado) {
  if (!p) return `<div class="alb-pag ${lado} vacia"></div>`;
  if (p.tipo === 'fin') {
    return `<div class="alb-pag ${lado} fin"><div class="alb-fin">${EMBLEMA}<p>Aquí terminan las crónicas… por ahora.<br><small>Las cartas nuevas que lleguen al juego se escribirán solas en estas páginas.</small></p></div></div>`;
  }
  if (p.tipo === 'indice') {
    const g = progreso();
    const caps = capitulos();
    const todos = cartasOrdenadas();
    const col = !!st.logros?.coleccionista;
    return `<div class="alb-pag ${lado} indice">
      <h4>Índice de las Crónicas</h4>
      <p class="alb-dueno">Grimorio de <b>${esc(st.album?.nombre || 'aventurero')}</b></p>
      <div class="alb-barras">
        ${barra('Cartas', g.normal, g.total)}${barra('Shiny', g.shiny, g.shinyTotal, false, 'sh')}${barra('Míticas', g.mitica, g.miticaTotal, false, 'mt')}${barra('Estilos únicos', g.estilos, g.estilosTotal, false, 'es')}${barra('Figuritas', g.fig, g.figTotal, true)}
      </div>
      <ol class="alb-caps">${caps.map((c) => {
        const cs = todos.filter((x) => x.cap === c.id);
        const t = cs.filter(tiene).length;
        return `<li class="${c.clase || ''}"><button type="button" data-ir="${esc(c.id)}"><span class="cn">${c.num}</span><span class="ct">${esc(c.titulo)}${c.especial ? ' <em>edición limitada</em>' : c.extra ? ' <em>extra</em>' : ''}</span><span class="cp">${t}/${cs.length}</span></button></li>`;
      }).join('')}</ol>
      <div class="alb-medalla ${col ? 'ganada' : ''}">${LIBRO_MEDALLA}<div><b>Coleccionista de Cartas</b><small>${col ? '¡Completaste el álbum! La medalla brilla en tu perfil del juego.' : `Te faltan ${num(g.figTotal - g.fig)} figuritas para ganarla.`}</small></div></div>
    </div>`;
  }
  const cap = p.cap;
  return `<div class="alb-pag ${lado} ${cap.especial ? 'especial' : ''} ${cap.clase || ''}">
    ${p.primera ? `<header class="alb-capcab"><span class="cn">${cap.clase ? 'Sección especial' : 'Capítulo ' + cap.num}</span><h4>${esc(cap.titulo)}</h4><small>${esc(cap.sub)}</small></header>` : `<header class="alb-capcab chico"><h4>${esc(cap.titulo)}</h4></header>`}
    <div class="alb-grilla">${p.cartas.map(htmlFigurita).join('')}</div>
  </div>`;
}

const barra = (txt, v, t, grande = false, clase = '') => `<div class="alb-barra ${grande ? 'g' : ''} ${clase}"><span>${txt}</span><b>${num(v)} / ${num(t)}</b><i style="--p:${t ? Math.round((v / t) * 1000) / 10 : 0}%"></i></div>`;

// --------------------------------------------------------------- render general
function dibujarCasilla() {
  const sub = $('alb-tile-sub');
  if (!sub) return;
  if (!st.sesion) { sub.textContent = 'Iniciá sesión con Discord para abrir tu álbum y ver cuántas figuritas te faltan.'; return; }
  if (st.cargado) { const g = progreso(); sub.textContent = `${num(g.fig)} de ${num(g.figTotal)} figuritas pegadas · ${num(g.normal)} cartas, ${num(g.shiny)} Shiny y ${num(g.mitica)} Míticas.`; }
}

function dibujar() {
  dibujarCasilla();
  const cuerpo = $('alb-cuerpo');
  const lgr = $('lgr-cuerpo');
  if (!cuerpo) return;
  if (!st.sesion) {
    cuerpo.innerHTML = `<div class="alb-tapa-sola">
      <div class="alb-tapa cerrada">${EMBLEMA}<span class="alb-tapa-tit">Grimorio del<br>Coleccionista</span></div>
      <div class="alb-login"><p>Iniciá sesión con Discord (la misma cuenta del juego) para abrir <b>tu</b> álbum y ver tus logros.</p>
      <button type="button" class="alb-btn" id="alb-entrar">Entrar con Discord</button></div></div>`;
    if (lgr) lgr.innerHTML = `<div class="alb-aviso">Iniciá sesión con Discord para ver tus logros.</div>`;
    $('alb-entrar')?.addEventListener('click', async () => { const l = await cargarLib(); l.entrarConDiscord(location.origin + location.pathname + '#tcg'); });
    return;
  }
  if (st.error) { cuerpo.innerHTML = `<div class="alb-aviso err">${esc(st.error)} <button type="button" class="alb-btn chico" id="alb-reint">Reintentar</button></div>`; $('alb-reint')?.addEventListener('click', () => cargar(true)); return; }
  if (!st.cargado) { cuerpo.innerHTML = `<div class="alb-aviso">Abriendo el grimorio…</div>`; return; }

  const pags = paginas();
  const paso = angosto() ? 1 : 2;
  const maxHoja = Math.max(0, Math.ceil(pags.length / paso) - 1);
  st.hoja = Math.min(st.hoja, maxHoja);
  const caps = capitulos();
  cuerpo.innerHTML = `
    <div class="alb-barra-sup">
      <div class="alb-filtros" role="group" aria-label="Filtrar">
        ${[['todas', 'Todas'], ['tengo', 'Las tengo'], ['faltan', 'Me faltan'], ['shiny', 'Falta Shiny']].map(([k, t]) => `<button type="button" data-filtro="${k}" class="${st.filtro === k ? 'on' : ''}" aria-pressed="${st.filtro === k}">${t}${k !== 'todas' ? ` <small>${cuantasFiltro(k)}</small>` : ''}</button>`).join('')}
      </div>
      <input type="search" id="alb-buscar" placeholder="Buscar carta…" value="${esc(st.buscar)}" aria-label="Buscar carta" />
      <button type="button" class="alb-btn chico sec" id="alb-cerrar">Cerrar el libro</button>
    </div>
    <div class="alb-libro ${paso === 1 ? 'uno' : ''}" id="alb-libro">
      <nav class="alb-cintas" aria-label="Capítulos">${caps.map((c) => `<button type="button" data-ir="${esc(c.id)}" class="${c.especial ? 'esp' : ''} ${c.clase || ''}" title="${esc(c.titulo)}">${c.num}</button>`).join('')}</nav>
      <div class="alb-hojas" id="alb-hojas">${paso === 2 ? htmlPagina(pags[st.hoja * 2], 'izq') + htmlPagina(pags[st.hoja * 2 + 1], 'der') : htmlPagina(pags[st.hoja], 'uno')}</div>
      <button type="button" class="alb-flecha ant" id="alb-ant" aria-label="Página anterior" ${st.hoja === 0 ? 'disabled' : ''}>‹</button>
      <button type="button" class="alb-flecha sig" id="alb-sig" aria-label="Página siguiente" ${st.hoja >= maxHoja ? 'disabled' : ''}>›</button>
    </div>
    ${pags.filter((p) => p.tipo === 'cartas').length === 0 ? `<p class="alb-vacio">${st.buscar ? 'Ninguna carta coincide con la búsqueda.' : st.filtro === 'faltan' ? '¡No te falta ninguna carta! Ahora van por las Shiny.' : st.filtro === 'shiny' ? '¡Tenés en Shiny todas las cartas que ya conseguiste!' : 'No hay cartas para mostrar.'}</p>` : ''}
    <p class="alb-pagnum">${paso === 2 ? `Páginas ${st.hoja * 2 + 1}–${Math.min(pags.length, st.hoja * 2 + 2)} de ${pags.length}` : `Página ${st.hoja + 1} de ${pags.length}`}${pags.length <= 2 && st.filtro !== 'todas' ? ' · ninguna carta con ese filtro' : ''}</p>
  `;
  enlazarLibro(pags, paso, maxHoja);
  dibujarLogros();
}

// Tamaño de las figuritas para que las 3 × 3 de cada página entren sin scroll.
function ajustarTamano() {
  const libro = $('alb-libro');
  const grilla = document.querySelector('#alb-hojas .alb-pag:not(.indice):not(.fin) .alb-grilla') || document.querySelector('#alb-hojas .alb-grilla');
  if (!libro) return;
  if (!grilla) return;
  const est = getComputedStyle(grilla);
  const gapF = parseFloat(est.rowGap) || 8;
  const gapC = parseFloat(est.columnGap) || 8;
  const pie = 22;
  const porAlto = (grilla.clientHeight - gapF * 2) / 3 - pie;
  const porAncho = ((grilla.clientWidth - gapC * 2) / 3) * (350 / 240);
  const alto = Math.max(60, Math.floor(Math.min(porAlto, porAncho)));
  libro.style.setProperty('--fig-h', alto + 'px');
}

let observador = null;
function enlazarLibro(pags, paso, maxHoja) {
  requestAnimationFrame(ajustarTamano);
  // Recalcular si cambia el espacio (pantalla completa, rotar el celular, mostrar la ventana).
  if ('ResizeObserver' in window) {
    observador?.disconnect();
    observador = new ResizeObserver(() => ajustarTamano());
    const h = $('alb-hojas');
    if (h) observador.observe(h);
  }
  $('alb-ant')?.addEventListener('click', () => voltear(-1, pags, paso, maxHoja));
  $('alb-sig')?.addEventListener('click', () => voltear(1, pags, paso, maxHoja));
  $('alb-cerrar')?.addEventListener('click', () => cerrarSala());
  document.querySelectorAll('#alb-cuerpo [data-filtro]').forEach((b) => b.addEventListener('click', () => { st.filtro = b.dataset.filtro; st.hoja = 0; dibujar(); }));
  const bus = $('alb-buscar');
  bus?.addEventListener('input', () => {
    st.buscar = bus.value; st.hoja = 0;
    const pos = bus.selectionStart; dibujar(); const b2 = $('alb-buscar'); b2?.focus(); b2?.setSelectionRange(pos, pos);
  });
  document.querySelectorAll('#alb-cuerpo [data-ir]').forEach((b) => b.addEventListener('click', () => {
    const i = pags.findIndex((p) => p.tipo === 'cartas' && p.cap.id === b.dataset.ir);
    if (i >= 0) { const destino = Math.floor(i / paso); voltear(destino - st.hoja, pags, paso, maxHoja); }
  }));
  document.querySelectorAll('#alb-cuerpo .alb-fig').forEach((b) => b.addEventListener('click', () => abrirFicha(b.dataset.carta)));
  // deslizar en pantallas táctiles
  const hojas = $('alb-hojas');
  let x0 = null;
  hojas?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  hojas?.addEventListener('touchend', (e) => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) voltear(dx < 0 ? 1 : -1, pags, paso, maxHoja);
  });
}

// Vuelta de página con hoja en 3D (en una sola página: deslizamiento suave).
function voltear(delta, pags, paso, maxHoja) {
  if (girando || !delta) return;
  const destino = Math.max(0, Math.min(maxHoja, st.hoja + delta));
  if (destino === st.hoja) return;
  const hojas = $('alb-hojas');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!hojas || reducido) { st.hoja = destino; dibujar(); return; }
  const adelante = destino > st.hoja;
  girando = true;
  if (paso === 1) {
    hojas.classList.add(adelante ? 'sale-izq' : 'sale-der');
    setTimeout(() => { st.hoja = destino; dibujar(); const h = $('alb-hojas'); h?.classList.add(adelante ? 'entra-der' : 'entra-izq'); setTimeout(() => { h?.classList.remove('entra-der', 'entra-izq'); girando = false; }, 260); }, 220);
    return;
  }
  const viejaIzq = htmlPagina(pags[st.hoja * 2], 'izq');
  const viejaDer = htmlPagina(pags[st.hoja * 2 + 1], 'der');
  const nuevaIzq = htmlPagina(pags[destino * 2], 'izq');
  const nuevaDer = htmlPagina(pags[destino * 2 + 1], 'der');
  hojas.innerHTML = adelante ? viejaIzq + nuevaDer : nuevaIzq + viejaDer;
  const hoja = document.createElement('div');
  hoja.className = `alb-giro ${adelante ? 'adelante' : 'atras'}`;
  hoja.innerHTML = `<div class="cara frente">${adelante ? viejaDer : viejaIzq}</div><div class="cara dorso">${adelante ? nuevaIzq : nuevaDer}</div>`;
  hojas.appendChild(hoja);
  requestAnimationFrame(() => requestAnimationFrame(() => hoja.classList.add('vuelta')));
  setTimeout(() => { st.hoja = destino; girando = false; dibujar(); }, 720);
}

// --------------------------------------------------------------- ficha de una carta
function abrirFicha(key) {
  const c = cartasOrdenadas().find((x) => x.key === key);
  const modal = $('alb-modal');
  if (!c || !modal) return;
  const tengo = tiene(c);
  const v = c.var || 'normal';
  const pista = v === 'shiny'
    ? (tengo ? '¡Brilla en tu colección!' : tieneCarta(c) ? 'Ya tenés la carta: te falta conseguirla en Shiny (sale en los sobres o por intercambio).' : 'Todavía no tenés esta carta en ninguna versión.')
    : v === 'mitica'
      ? (tengo ? '¡La llevaste a la rareza máxima!' : 'Se consigue en el juego: juntá copias iguales de esta carta y evolucionala hasta Mítica. No hace falta para la medalla de Coleccionista.')
      : ESTILOS.includes(v)
        ? (tengo ? '¡Es tuya! Esta versión existe una sola vez en todo el juego.' : 'Cada carta de un sobre tiene 0,02 % de salir con un estilo especial, y cada carta + estilo existe una sola vez en el juego. Si alguien ya la tiene, solo se consigue por intercambio. No hace falta para la medalla.')
        : c.edicion === 'homenaje'
          ? (tengo ? '¡Un cromo Homenaje brilla en tu colección!' : 'Las cartas Homenaje salen con 0,02 % de probabilidad en cualquier carta de cualquier sobre. Se pueden repetir.')
          : (tengo ? '¡Figurita pegada!' : 'Todavía no la tenés: puede salir en los sobres o conseguirla en un intercambio.');
  modal.innerHTML = `<div class="alb-ficha v-${v}" role="dialog" aria-modal="true" aria-label="${esc(c.nombre)} · ${VARIANTE[v]}">
    <button type="button" class="alb-x" id="alb-x" aria-label="Cerrar">×</button>
    <div class="alb-ficha-img ${tengo ? '' : 'no'} ${v === 'shiny' && tengo ? 'shiny' : ''} ${v === 'mitica' && tengo ? 'mitica' : ''} ${ESTILOS.includes(v) && tengo ? 'est-' + v : ''} ${c.edicion === 'homenaje' ? 'homenaje' : ''}"><img src="${IMG(c.id)}" alt="${esc(c.nombre)}" onerror="this.style.display='none'" /></div>
    <div class="alb-ficha-txt">
      <p class="eyebrow">${c.n ? 'Figurita #' + String(c.n).padStart(3, '0') : c.pref ? 'Estilo único ' + c.pref + String(c.k).padStart(3, '0') : c.m ? 'Mítica M' + String(c.m).padStart(2, '0') : c.edicion === 'homenaje' ? 'Homenaje' : 'Edición limitada'} · ${VARIANTE[v]}</p>
      <h4>${esc(c.nombre)}</h4>
      <p class="alb-tags"><span class="r r${v === 'mitica' ? 4 : c.rareza}">${RAREZAS[v === 'mitica' ? 4 : c.rareza] || ''}</span><span>${TIPOS[c.tipo] || ''}</span></p>
      <ul class="alb-cuantas">
        <li class="${c.normal > 0 ? 'on' : ''}"><b>${num(c.normal)}</b> en versión normal</li>
        ${c.shiny_posible ? `<li class="sh ${c.shiny > 0 ? 'on' : ''}"><b>${num(c.shiny)}</b> en versión Shiny</li>` : '<li>Esta carta no tiene versión Shiny</li>'}
        ${(c.mitica_posible ?? [0, 3].includes(+c.tipo)) ? `<li class="mt ${(c.mitica || 0) > 0 ? 'on' : ''}"><b>${num(c.mitica || 0)}</b> en versión Mítica</li>` : ''}
        ${ESTILOS.filter((e) => (c.estilos?.[e] || 0) > 0).map((e) => `<li class="es on"><b>${num(c.estilos[e])}</b> en ${VARIANTE[e].toLowerCase()}</li>`).join('')}
      </ul>
      <p class="alb-pista">${pista}</p>
    </div></div>`;
  modal.hidden = false;
  const cerrar = () => { modal.hidden = true; modal.innerHTML = ''; };
  $('alb-x')?.addEventListener('click', cerrar);
  modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); }, { once: true });
  $('alb-x')?.focus();
}

// --------------------------------------------------------------- logros
function dibujarLogros() {
  const sub = $('lgr-tile-sub');
  if (sub && st.logros) sub.textContent = `${num(st.logros.desbloqueados)} de ${num(st.logros.total)} logros desbloqueados.${st.logros.coleccionista ? ' ¡Coleccionista de Cartas!' : ''}`;
  else if (sub && !st.sesion) sub.textContent = 'Iniciá sesión con Discord para ver tus logros y tu progreso.';
  const caja = $('lgr-cuerpo');
  if (!caja) return;
  const L = st.logros;
  if (!L) { caja.innerHTML = ''; return; }
  const lista = L.logros || [];
  const cats = ['todas', ...new Set(lista.map((l) => l.categoria))];
  const vis = lista.filter((l) => st.cat === 'todas' || l.categoria === st.cat);
  caja.innerHTML = `
    <div class="lgr-resumen">
      <div class="lgr-total"><b>${num(L.desbloqueados)}</b><span>de ${num(L.total)} logros</span><i style="--p:${L.total ? (L.desbloqueados / L.total) * 100 : 0}%"></i></div>
      <div class="lgr-cats" role="group" aria-label="Categoría">${cats.map((c) => `<button type="button" data-cat="${esc(c)}" class="${st.cat === c ? 'on' : ''}">${c === 'todas' ? 'Todas' : esc(c)}</button>`).join('')}</div>
    </div>
    <div class="lgr-grilla">${vis.map((l) => {
      const ok = !!l.desbloqueado;
      const pct = l.meta ? Math.min(100, (l.valor / l.meta) * 100) : 0;
      const p = l.premio || {};
      const premio = [p.oro ? `${num(p.oro)} de oro` : '', ...Object.entries(p.sobres || {}).map(([, n]) => `${n} ${n > 1 ? 'sobres' : 'sobre'} Nuevo Ejército`), p.medalla ? 'medalla del libro' : ''].filter(Boolean).join(' + ');
      return `<article class="lgr-item ${ok ? 'ok' : ''} d${l.dificultad} ${l.id === 'coleccionista' ? 'estrella' : ''}">
        <div class="lgr-sello">${l.id === 'coleccionista' ? LIBRO_MEDALLA : `<span>${NUMEROS[l.dificultad - 1]}</span>`}</div>
        <div class="lgr-txt">
          <p class="lgr-cat">${esc(l.categoria)} · <span class="lgr-dif" title="Dificultad ${l.dificultad} de 5">${'<i></i>'.repeat(l.dificultad)}${'<i class="off"></i>'.repeat(5 - l.dificultad)}</span></p>
          <h4>${esc(l.nombre)}</h4>
          <p>${esc(l.descripcion)}</p>
          ${ok ? `<p class="lgr-hecho">Desbloqueado el ${new Date(l.desbloqueado).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>`
            : `<div class="lgr-prog"><i style="--p:${pct}%"></i><span>${num(l.valor)} / ${num(l.meta)}</span></div>`}
          <p class="lgr-premio">Premio: ${esc(premio)}</p>
        </div></article>`;
    }).join('')}</div>`;
  caja.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { st.cat = b.dataset.cat; dibujarLogros(); }));
}

// --------------------------------------------------------------- datos
async function cargar(forzar = false) {
  if (st.cargando || (st.cargado && !forzar)) { dibujar(); return; }
  st.cargando = true; st.error = '';
  try {
    const l = await cargarLib();
    if (!l.configurado) throw new Error('El servidor del juego no está disponible.');
    st.sesion = await l.sesion();
    if (!st.sesion) { st.cargado = false; return; }
    const [a, g] = await Promise.all([l.db.rpc('album_mio'), l.db.rpc('logros_mios', { p_marcar_vistos: false })]);
    if (a.error) throw a.error;
    if (g.error) throw g.error;
    st.album = a.data; st.logros = g.data; st.cargado = true;
  } catch (e) {
    st.error = 'No se pudo abrir el álbum ahora. Probá de nuevo en un momento.';
    console.warn('álbum', e);
  } finally {
    st.cargando = false;
    dibujar();
  }
}

function teclas(e) {
  if (!st.abierto || !$('alb-libro') || !$('alb-modal')?.hidden) {
    if (e.key === 'Escape' && $('alb-modal') && !$('alb-modal').hidden) { e.stopImmediatePropagation(); $('alb-modal').hidden = true; $('alb-modal').innerHTML = ''; }
    return;
  }
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowRight') $('alb-sig')?.click();
  if (e.key === 'ArrowLeft') $('alb-ant')?.click();
}

let anchoPrevio = null;
const alCambiarTamano = () => { const a = angosto(); if (a !== anchoPrevio) { anchoPrevio = a; if (st.abierto) { st.hoja = 0; dibujar(); } } else ajustarTamano(); };

export function syncAlbum(isOpen) {
  const presente = isOpen && Boolean($('album'));
  if (!presente) {
    if (activo) { activo = false; document.removeEventListener('keydown', teclas); window.removeEventListener('resize', alCambiarTamano); }
    return;
  }
  enlazarSala('sala-grimorio');
  enlazarSala('sala-logros');
  restaurarSala('sala-logros');
  portal('alb-modal');
  const tl = $('lgr-tile');
  if (tl && !tl.dataset.b) {
    tl.dataset.b = '1';
    tl.addEventListener('click', () => { abrirSala('sala-logros'); dibujar(); });
  }
  restaurarSala('sala-grimorio');
  const tile = $('alb-tile');
  if (tile && !tile.dataset.b) {
    tile.dataset.b = '1';
    tile.addEventListener('click', () => {
      st.abierto = true;
      abrirSala('sala-grimorio', () => { st.abierto = false; }, { pantallaCompleta: true });
      dibujar();
    });
  }
  dibujar();
  if (!activo) {
    activo = true;
    anchoPrevio = angosto();
    document.addEventListener('keydown', teclas);
    window.addEventListener('resize', alCambiarTamano);
    cargar(true);
  }
}
