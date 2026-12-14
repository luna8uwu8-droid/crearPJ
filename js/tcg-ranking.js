// Maledicta TCG · Salón de las Medallas: clasificación en vivo (online + VS la Maledict-IA).
// Datos: función pública ranking_publico() del Supabase del juego. Solo entrega nombre de perfil,
// avatar, medalla y victorias/derrotas; el id es un hash, nunca el id real de la cuenta.

import { abrirSala, enlazarSala, restaurarSala, fondoLegendarias } from './tcg-sala.js?v=20261214c';

const API = 'https://yfbsvhkykqcntlfzpbvn.supabase.co/rest/v1/rpc/ranking_publico';
const KEY = 'sb_publishable_NRYGsg6B56Wlq0W0G9ja3Q_oF4mvNz6'; // clave "publishable": pública por diseño

// Medallas del juego (scripts/ui/medalla_pve.gd): -1 Unranked · 0 Bronce · 1 Plata · 2 Oro · 3 Platino · 4 Diamante · 5 Maestro
const TIERS = [
  { lvl: 5, name: 'Maestro', c: '#d175ff', g: ['#f1d9ff', '#b35cf0', '#3d1557'] },
  { lvl: 4, name: 'Diamante', c: '#7ab8ff', g: ['#e3f1ff', '#5c9ef0', '#173761'] },
  { lvl: 3, name: 'Platino', c: '#6be0d1', g: ['#e0fffa', '#4fc7b8', '#134a44'] },
  { lvl: 2, name: 'Oro', c: '#ffcc4d', g: ['#fff3cc', '#f2b632', '#6a4610'] },
  { lvl: 1, name: 'Plata', c: '#ccd1e0', g: ['#ffffff', '#b5bacb', '#4a4e5c'] },
  { lvl: 0, name: 'Bronce', c: '#d18042', g: ['#ffd9b8', '#c06a2e', '#4f2610'] },
  { lvl: -1, name: 'Unranked', c: '#8f8a99', g: ['#e4e1ea', '#7d7888', '#2c2933'] }
];
const ORO_LVL = 2;   // desde Oro solo cuenta Ranked
const TOP = 10;   // cada medalla muestra solo sus 10 primeros
const POLL_MS = 15000;
// Puntos en décimas (evita errores de redondeo): victoria online/Ranked +1,5 · victoria VS bot Ranked +1 ·
// victoria VS IA +0,5 · derrota −0,3. Desde Oro la IA común queda oculta (no suma ni resta).
const PTS_ONLINE = 15, PTS_BOT = 10, PTS_IA = 5, PTS_LOSS = 3;

const tierOf = (l) => TIERS.find((t) => t.lvl === Math.max(-1, Math.min(5, l | 0)));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => Math.max(0, +v || 0);

function stats(p) {
  const wins = p.online.wins + p.rb.wins + p.ia.wins;
  const games = p.online.wins + p.online.losses + p.rb.wins + p.rb.losses + p.ia.wins + p.ia.losses;
  return {
    ...p, wins, games, losses: games - wins,
    pts: (p.online.wins * PTS_ONLINE + p.rb.wins * PTS_BOT + p.ia.wins * PTS_IA - (games - wins) * PTS_LOSS) / 10,
    on: p.online.wins + p.online.losses + p.rb.wins + p.rb.losses,
    vs: p.ia.wins + p.ia.losses,
    tier: tierOf(p.medalla),
  };
}

const medal = (t, uid) => `<svg viewBox="0 0 64 76" aria-hidden="true"><defs><linearGradient id="rk${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.g[0]}"/><stop offset=".45" stop-color="${t.g[1]}"/><stop offset="1" stop-color="${t.g[2]}"/></linearGradient></defs>
<path d="M16 2h12l6 22-9 4z" fill="#6b1328"/><path d="M48 2H36l-6 22 9 4z" fill="#8c1b35"/>
<circle cx="32" cy="46" r="26" fill="url(#rk${uid})" stroke="${t.g[2]}" stroke-width="2"/>
<circle cx="32" cy="46" r="19" fill="none" stroke="${t.g[0]}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="2 3"/>
<path d="M32 31l4.4 9 9.9 1.4-7.2 7 1.7 9.8L32 53.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="${t.g[0]}" stroke="${t.g[2]}" stroke-width="1.5" stroke-linejoin="round"/>
<ellipse cx="25" cy="34" rx="9" ry="4" fill="#fff" opacity=".22" transform="rotate(-25 25 34)"/></svg>`;

const hue = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const sorters = {
  rate: (a, b) => b.pts - a.pts || a.losses - b.losses || b.games - a.games,
  games: (a, b) => b.games - a.games || b.pts - a.pts,
  name: (a, b) => a.name.localeCompare(b.name, 'es')
};
const fmtPts = (v) => v.toLocaleString('es-AR', { minimumFractionDigits: Number.isInteger(v) ? 0 : 1, maximumFractionDigits: 1 });
const plural = (n, s, pl) => `${n.toLocaleString('es-AR')} ${n === 1 ? s : pl}`;

// ------------------------------------------------ estado (sobrevive a los re-render del sitio)
let players = [];
let loaded = false;
let failed = false;
let prev = new Map();
let filter = null;
let query = '';
let sortBy = 'rate';
let paused = false;
let lastUpdate = 0;
let active = false;
let pollTimer = null;
let tickTimer = null;
let inflight = false;
try { const s = localStorage.getItem('tcg-ranking-orden'); if (s && sorters[s]) sortBy = s; } catch { /* sin almacenamiento */ }

const $ = (id) => document.getElementById(id);

export const renderRankingSection = () => `
  <div class="vit-col">
    <button type="button" class="vit-tile vit-medallas" id="rk-abrir" aria-haspopup="dialog">
      <span class="vit-fondo" aria-hidden="true">${fondoLegendarias(6)}</span>
      <span class="vit-medallas-fila" aria-hidden="true">${TIERS.slice(0, 6).map((t, i) => medal(t, `v${i}`)).join('')}</span>
      <span class="vit-eyebrow">Clasificación en vivo</span>
      <span class="vit-tit">Salón de las Medallas</span>
      <span class="vit-sub" id="rk-tile-sub">Los mejores de cada medalla: Bronce, Plata, Oro, Platino, Diamante y Maestro.</span>
      <span class="vit-cta">Entrar al salón</span>
    </button>
  </div>
  <div class="sala sala-medallas" id="sala-medallas" hidden role="dialog" aria-modal="true" aria-labelledby="rk-title">
    <div class="sala-fondo" aria-hidden="true">${fondoLegendarias(10)}</div>
    <div class="sala-caja">
      <button type="button" class="sala-x" data-cerrar-sala aria-label="Cerrar el salón">×</button>
  <section class="rank" id="clasificacion" aria-labelledby="rk-title">
    <div class="rank-head">
      <div>
        <p class="eyebrow">Clasificación · online, Ranked y VS la Maledict-IA</p>
        <h3 id="rk-title">Salón de las Medallas</h3>
        <p>Los jugadores se agrupan por la medalla que les da el juego. Dentro de cada medalla se ordenan por <b>puntos</b>: cada victoria <b>online o Ranked suma 1,5</b>, contra el <b>bot Ranked suma 1</b>, <b>VS la Maledict-IA suma 0,5</b> y cada <b>derrota resta 0,3</b>. <b>Desde Oro</b> solo cuenta Ranked: la Maledict-IA queda oculta. Para <b>ascender desde Oro</b> hay que estar en el <b>top 10</b>, y quien queda <b>por debajo del top 15</b> de su medalla desciende.</p>
      </div>
      <span class="live" id="rk-live"><i></i><span id="rk-live-txt">Conectando…</span><button type="button" id="rk-pause">${paused ? 'Reanudar' : 'Pausar'}</button></span>
    </div>
    <p class="sample" id="rk-src">Datos reales del juego, en vivo.</p>
    <div class="champs" id="rk-champs" role="group" aria-label="Filtrar por medalla"></div>
    <div class="tools">
      <input id="rk-q" type="search" placeholder="Buscar jugador…" aria-label="Buscar jugador" autocomplete="off" value="${esc(query)}">
      <label>Ordenar por
        <select id="rk-sort">
          <option value="rate"${sortBy === 'rate' ? ' selected' : ''}>Clasificación (puntos)</option>
          <option value="games"${sortBy === 'games' ? ' selected' : ''}>Partidas jugadas</option>
          <option value="name"${sortBy === 'name' ? ' selected' : ''}>Nombre</option>
        </select>
      </label>
    </div>
    <div id="rk-tiers"><p class="empty">Cargando la clasificación…</p></div>
    <details>
      <summary>¿Cómo se arma la clasificación?</summary>
      <div>
        <p><b>Medalla</b>: la que tiene cada jugador en el juego (Unranked, Bronce, Plata, Oro, Platino, Diamante y Maestro). El servidor del juego la evalúa cada 3 días.</p>
        <p><b>Unranked</b>: todos los jugadores nuevos empiezan sin medalla y tienen que ganarse el ascenso a Bronce.</p>
        <p><b>Top 10 para ascender</b>: desde Oro en adelante, para subir de medalla no alcanza con el avance: hay que estar sí o sí dentro del top 10 de tu medalla. Fuera del top 10 no se asciende.</p>
        <p><b>Top 15 para mantenerse</b>: quien está por debajo del puesto 15 de su medalla desciende un rango en su próxima evaluación. Un Bronce por debajo del top 15 vuelve a Unranked.</p>
        <p><b>Puntos</b>: cada victoria online o Ranked contra un jugador suma 1,5 puntos, cada victoria contra el bot Ranked (Maledict-IA · Maestro) suma 1, cada victoria VS la Maledict-IA común suma 0,5 y cada derrota resta 0,3.</p>
        <p><b>Regla de Oro</b>: desde Oro, las batallas contra la Maledict-IA común ya no surten efecto. Sus resultados se ocultan (también los anteriores) y no generan puntos: la medalla y los puntos solo cambian con partidas Ranked. Las partidas online casuales jugadas desde Oro tampoco cuentan.</p>
        <p><b>Orden</b>: dentro de cada medalla, de más a menos puntos. Si dos jugadores empatan, va antes quien perdió menos; si también empatan, quien jugó más. Quien todavía no jugó ninguna partida queda detrás de todos. Rendirse o abandonar cuenta como derrota.</p>
        <p><b>Top 10</b>: cada medalla muestra solo sus 10 mejores jugadores. Del puesto 11 para abajo no aparecen en la web hasta entrar al top.</p>
      </div>
    </details>
  </section>
    </div>
  </div>
`;

const normalize = (list) => (Array.isArray(list) ? list : []).map((p) => ({
  id: String(p.id),
  name: String(p.name ?? 'Jugador'),
  avatar: typeof p.avatar === 'string' && /^https:\/\//.test(p.avatar) ? p.avatar : null,
  medalla: Math.max(-1, Math.min(5, Math.trunc(+p.medalla) || 0)),
  pos: Number.isInteger(p.pos) ? p.pos : null,
  online: { wins: num(p.online?.wins), losses: num(p.online?.losses) },
  rb: { wins: num(p.ranked_bot?.wins), losses: num(p.ranked_bot?.losses) },
  iaOculta: p.ia_oculta === true,
  ia: p.ia_oculta === true ? { wins: 0, losses: 0 } : { wins: num(p.ia?.wins), losses: num(p.ia?.losses) }
}));

async function poll() {
  if (inflight) return;
  inflight = true;
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'content-type': 'application/json' },
      body: '{}',
      cache: 'no-store'
    });
    if (!r.ok) throw new Error(String(r.status));
    players = normalize(await r.json());
    loaded = true;
    failed = false;
    lastUpdate = Date.now();
  } catch {
    failed = true;
  } finally {
    inflight = false;
  }
  if (active) draw();
}

function draw() {
  const champsEl = $('rk-champs');
  const tiersEl = $('rk-tiers');
  if (!champsEl || !tiersEl) return;
  if (!loaded) {
    tiersEl.innerHTML = `<p class="empty">${failed ? 'No se pudo conectar con el servidor del juego. Reintentando…' : 'Cargando la clasificación…'}</p>`;
    updLive();
    return;
  }
  // Todos tienen puesto (por puntos). Cada medalla muestra solo su top 10.
  const all = players.map(stats);
  const global = [...all].sort((a, b) => b.tier.lvl - a.tier.lvl || sorters.rate(a, b));
  const gpos = new Map(global.map((p, i) => [p.id, i + 1]));
  const tpos = new Map();
  // El puesto lo calcula el servidor (es el mismo que decide ascensos y descensos); si no viene, se calcula acá.
  for (const t of TIERS) all.filter((p) => p.tier === t).sort(sorters.rate).forEach((p, i) => tpos.set(p.id, p.pos ?? i + 1));
  const visibles = all.filter((p) => tpos.get(p.id) <= TOP);
  if (filter === null || !TIERS.some((t) => t.lvl === filter)) {
    filter = (TIERS.find((t) => visibles.some((p) => p.tier === t)) || TIERS[TIERS.length - 1]).lvl;
  }
  const sub = $('rk-tile-sub');
  if (sub) {
    const mejor = TIERS.find((t) => visibles.some((p) => p.tier === t));
    const campeon = mejor && visibles.filter((p) => p.tier === mejor).sort(sorters.rate)[0];
    sub.textContent = campeon ? `Campeón actual: ${campeon.name} (${mejor.name}) · ${plural(all.length, 'jugador', 'jugadores')} en el salón.` : sub.textContent;
  }

  champsEl.innerHTML = TIERS.map((t, i) => {
    const top = visibles.filter((p) => p.tier === t).sort(sorters.rate)[0];
    const count = visibles.filter((p) => p.tier === t).length;
    return `<button type="button" class="champ${filter === t.lvl ? ' on' : ''}" data-rk-tier="${t.lvl}" style="--tc:${t.c}" aria-pressed="${filter === t.lvl}">${medal(t, `c${i}`)}
      <span class="tn">${t.name}</span><span class="who">${top ? `<small>Campeón</small>${esc(top.name)}` : 'Sin campeón aún'}</span><span class="cnt">${plural(count, 'jugador', 'jugadores')}</span></button>`;
  }).join('');

  const before = new Map([...tiersEl.querySelectorAll('tr[data-id]')].map((r) => [r.dataset.id, r.getBoundingClientRect().top]));
  const q = query.trim().toLowerCase();
  const empties = [];
  tiersEl.innerHTML = TIERS.filter((t) => filter === null || filter === t.lvl).map((t, i) => {
    const list = visibles
      .filter((p) => p.tier === t && (!q || p.name.toLowerCase().includes(q)))
      .sort(sorters[sortBy]);
    if (!list.length && filter === null && !q) { if (t.lvl >= 0) empties.push(t.name); return ''; }
    const conIa = t.lvl < ORO_LVL;   // desde Oro solo cuenta Ranked: no se muestran las columnas Online / Ranked ni VS Maledict-IA
    const rows = list.map((p, k) => `<tr data-id="${esc(p.id)}" style="--tc:${t.c}">
        <td class="pos" data-l="Pos.">#${tpos.get(p.id)}<small>global #${gpos.get(p.id)}</small></td>
        <td data-l="Jugador"><div class="pl"><span class="av" style="background:hsl(${hue(p.id)} 45% 72%)">${esc(initials(p.name))}${p.avatar ? `<img src="${esc(p.avatar)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span><span><span class="nm">${esc(p.name)}</span></span></div></td>
        ${conIa ? `<td class="num mode" data-l="Online">${p.on.toLocaleString('es-AR')}</td>` : ''}
        ${conIa ? `<td class="num mode" data-l="VS Maledict-IA">${p.vs.toLocaleString('es-AR')}</td>` : ''}
        <td class="num" data-l="Total">${p.games.toLocaleString('es-AR')}</td>
        <td class="num wins" data-l="Puntos">${fmtPts(p.pts)}</td></tr>`).join('');
    return `<div class="tier-block" style="--tc:${t.c}"><div class="tier-top">${medal(t, `h${i}`)}<b>${t.name}</b><span class="n">${plural(list.length, 'jugador', 'jugadores')}</span></div>
      ${list.length
        ? `<div class="scroll"><table class="stack"><thead><tr><th>Pos.</th><th>Jugador</th>${conIa ? '<th class="num" title="Online y Ranked (jugadores y bot Ranked)">Online / Ranked</th>' : ''}${conIa ? '<th class="num">VS Maledict-IA</th>' : ''}<th class="num">Total</th><th class="num" title="Victoria online/Ranked +1,5 · bot Ranked +1 · VS Maledict-IA +0,5 · derrota −0,3">Puntos</th></tr></thead><tbody>${rows}</tbody></table></div>`
        : `<p class="empty">${q ? 'Nadie con ese nombre en esta medalla.' : 'Todavía no hay jugadores en esta medalla.'}</p>`}</div>`;
  }).join('');
  if (empties.length) {
    tiersEl.insertAdjacentHTML('beforeend', `<p class="empty-tiers">${esc(empties.join(', ').replace(/, ([^,]*)$/, ' y $1'))}: todavía nadie alcanzó ${empties.length === 1 ? 'esta medalla' : 'estas medallas'}.</p>`);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const r of tiersEl.querySelectorAll('tr[data-id]')) {
    const y0 = before.get(r.dataset.id);
    if (y0 == null) continue;
    const dy = y0 - r.getBoundingClientRect().top;
    if (Math.abs(dy) > 2 && r.animate && !reduce) {
      r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    const p = all.find((x) => x.id === r.dataset.id);
    const old = prev.get(r.dataset.id);
    if (old != null && p && old !== p.games) {
      r.classList.add('flash');
      setTimeout(() => r.classList.remove('flash'), 900);
    }
  }
  prev = new Map(all.map((p) => [p.id, p.games]));
  updLive();
}

function updLive() {
  const t = $('rk-live-txt');
  const live = $('rk-live');
  if (!t || !live) return;
  live.classList.toggle('paused', paused || !loaded);
  if (!loaded) { t.textContent = failed ? 'Sin conexión · reintentando' : 'Conectando…'; return; }
  const s = Math.round((Date.now() - lastUpdate) / 1000);
  if (paused) t.textContent = 'En pausa';
  else if (failed) t.textContent = 'Sin conexión · reintentando';
  else t.textContent = s < 3 ? 'En vivo · recién actualizado' : `En vivo · hace ${s} s`;
}

function bind() {
  const root = $('clasificacion');
  if (!root || root.dataset.rkBound) return;
  root.dataset.rkBound = '1';
  root.addEventListener('click', (e) => {
    const champ = e.target.closest('[data-rk-tier]');
    if (champ) {
      e.stopPropagation();
      const l = +champ.dataset.rkTier;
      filter = l;
      draw();
      return;
    }
    if (e.target.closest('#rk-pause')) {
      e.stopPropagation();
      paused = !paused;
      $('rk-pause').textContent = paused ? 'Reanudar' : 'Pausar';
      if (!paused) poll();
      updLive();
    }
  });
  $('rk-q')?.addEventListener('input', (e) => { query = e.target.value; draw(); });
  $('rk-sort')?.addEventListener('change', (e) => {
    sortBy = sorters[e.target.value] ? e.target.value : 'rate';
    try { localStorage.setItem('tcg-ranking-orden', sortBy); } catch { /* sin almacenamiento */ }
    draw();
  });
}

const onVisibility = () => { if (active && !document.hidden && !paused) poll(); };

// Llamar después de cada render del sitio: isOpen = se está mostrando la sección TCG.
export function syncRanking(isOpen) {
  const present = isOpen && Boolean($('clasificacion'));
  if (!present) {
    if (active) {
      active = false;
      clearInterval(pollTimer);
      clearInterval(tickTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    }
    return;
  }
  bind();
  enlazarSala('sala-medallas');
  restaurarSala('sala-medallas');
  const tile = $('rk-abrir');
  if (tile && !tile.dataset.rkBound) {
    tile.dataset.rkBound = '1';
    tile.addEventListener('click', () => { abrirSala('sala-medallas'); draw(); });
  }
  draw();
  if (!active) {
    active = true;
    if (!loaded || Date.now() - lastUpdate > POLL_MS) poll();
    pollTimer = setInterval(() => { if (!paused && !document.hidden) poll(); }, POLL_MS);
    tickTimer = setInterval(updLive, 1000);
    document.addEventListener('visibilitychange', onVisibility);
  }
}
