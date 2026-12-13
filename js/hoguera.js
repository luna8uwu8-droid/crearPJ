// Maledicta · La Hoguera (pestaña "Alimentar Servidor").
// El estado REAL lo decide el servidor (hoguera_estado): cada donación confirmada por PayPal
// echa un leño de 48 h y la hoguera se consume a 1 hora por hora. Acá solo se dibuja y se
// anima; atizar el fuego con el mouse es puramente visual y no cambia nada en el servidor.
// Lunita (mascota.js) escucha los eventos 'maledicta:hoguera' y 'maledicta:lunita-decir'.

const POLL_MS = 20000;
const CHARLA_MS = 16000;

const FRASES = {
  furiosa: [
    ['¡MIRÁ ESE FUEGO! Así sí da gusto vigilar el servidor. Nadie muere hoy.', 'proud'],
    ['Con este calor hasta el Oni se sacó la capa. Gracias a todos los que echaron leña.', 'cheerful'],
    ['La hoguera ruge, el servidor respira y yo me estoy tostando un malvavisco. Vida perfecta.', 'playful'],
    ['Si seguimos así voy a tener que pedir protector solar. ¡Que nunca se apague!', 'grateful'],
    ['Este fuego se ve desde las Montañas del Norte. Los enemigos del reino tiemblan.', 'proud']
  ],
  viva: [
    ['Qué lindo calorcito… mientras arda la hoguera, Maledicta sigue en pie.', 'grateful'],
    ['Yo cuido el fuego, vos cuidás el fuego, todos cuidamos el fuego. Así funciona esto.', 'cheerful'],
    ['Cada leño es una noche más de servidor. No me hagas hacer la cuenta de cuántas nos quedan.', 'curious'],
    ['El fuego está bien… por ahora. Pero los leños no crecen en los árboles. Bueno, sí. Pero vos entendés.', 'playful'],
    ['Me quedo acá pegadita. Si la hoguera se apaga, el servidor se va con ella.', 'proud'],
    ['¿Sabías que esta hoguera es lo único que separa a Maledicta del vacío eterno? Sin presión.', 'curious']
  ],
  debil: [
    ['Eh… ¿alguien más nota que hace frío? ¿No? ¿Solo yo? ¡LA HOGUERA SE ESTÁ ACHICANDO!', 'surprised'],
    ['Las llamas están bajando. Si se apaga, se apaga el servidor. Y si se apaga el servidor… mejor no pensarlo.', 'surprised'],
    ['Tengo frío en los pies, en la espada y en el alma. Un leño, por favor. Uno solito.', 'blushing'],
    ['El Oni dice que no es para tanto. El Oni también dijo que la mudanza iba a ser fácil.', 'curious'],
    ['Estoy soplando con todas mis fuerzas, pero yo sola no alcanzo. ¡Necesitamos leña!', 'dizzy']
  ],
  brasas: [
    ['¡QUEDAN BRASAS! ¡SOLO BRASAS! Si esto se apaga, ¡TODOS MORIREMOS!', 'surprised'],
    ['No quiero alarmar a nadie, pero el servidor está a un suspiro de convertirse en leyenda. Del pasado.', 'surprised'],
    ['Me abrazo al fuego como si fuera lo último que tengo. Porque literalmente lo es.', 'blushing'],
    ['Si se apaga la hoguera, se acaba Maledicta: personajes, historias, todo. ¡Un leño, por los dioses!', 'surprised'],
    ['Escribo mi testamento: le dejo mi espada al primero que eche un leño. Bueno, no, pero échenlo igual.', 'dizzy']
  ],
  apagada: [
    ['…se apagó. Hace frío. Está oscuro. Creo que escucho al servidor llorando.', 'blushing'],
    ['¡NO! ¡La hoguera se apagó! ¡Rápido, una donación antes de que el reino se congele!', 'surprised'],
    ['Sin fuego no hay servidor. Sin servidor no hay Maledicta. Sin Maledicta no hay Lunita. Pensalo.', 'surprised'],
    ['Estoy soplando las cenizas por si queda algo… ¿alguien tiene un leño? ¿Una ramita? ¿Lo que sea?', 'dizzy']
  ],
  atizar: [
    ['¡Eso, atizala! Aunque, entre nos, lo que de verdad la alimenta son los leños.', 'playful'],
    ['¡Chispas! Muy lindo, pero atizar no es lo mismo que alimentar, ¿eh?', 'curious'],
    ['Más fuerte, más fuerte… ¡no, tanto no, que me quemás la melena!', 'dizzy'],
    ['Un poquito de aire ayuda. Un leño ayuda muchísimo más. Solo digo.', 'proud']
  ],
  gracias_otro: [
    ['¡{n} echó un leño a la hoguera! ¡GRACIAS! Hoy nadie muere. ¿Quién sigue?', 'grateful'],
    ['¡Miren eso! {n} alimentó el fuego. El servidor vive un día más. ¡Que no pare la leña!', 'cheerful'],
    ['¡{n}, sos leyenda! Vuelvo a sentir los dedos de los pies. ¡Sigamos así!', 'grateful'],
    ['¡Leño de {n}! El fuego ruge de nuevo. Que los bardos canten tu nombre… y que alguien más se sume.', 'proud']
  ],
  gracias_anon: [
    ['¡Un alma misteriosa echó un leño! No sé quién sos, pero te quiero. ¡Gracias!', 'grateful'],
    ['¡Alguien alimentó la hoguera en secreto! Héroe anónimo, el servidor te debe la vida.', 'cheerful']
  ],
  gracias_propia: [
    ['¡¿FUISTE VOS?! ¡Echaste un leño! ¡Gracias, gracias, gracias! El servidor vive gracias a vos.', 'grateful'],
    ['¡Sentí ese calorcito! Ese leño es tuyo. Volvé siempre: esta hoguera nunca deja de tener hambre.', 'grateful'],
    ['¡Sos oficialmente Guardián del Fuego! Ahora no nos abandones: la hoguera se come un leño cada dos días.', 'proud']
  ],
  lejos: [
    ['¡Ey! ¡Volvé a la hoguera, que sin vos me da miedo!', 'surprised'],
    ['Yo me quedo cuidando el fuego. Vos no tardes, ¿eh?', 'curious']
  ]
};

const DORMILONES = [
  { id: 'jojo', nombre: 'Jojo, el guardián del Discord', corto: 'Jojo', img: './assets/discord-barbarian.webp' },
  { id: 'oni', nombre: 'El Oni', corto: 'el Oni', img: './assets/maledicta/mascota/oni-dormido.svg' },
  { id: 'seth', nombre: 'Seth', corto: 'Seth', img: './assets/maledicta/mascota/seth-dormido.svg' }
];
const SUENIOS = {
  oni: {
    calor: ['Zzz… un leño más… y el tesoro… es todo mío… zzz', 'Mmm… cuatro colas… calentitas… zzz', 'Zzz… gracias… mecenas… el castillo… se queda… zzz'],
    frio: ['Brrr… ¿quién dejó… que se achique… el fuego?… zzz', 'Zzz… tengo frío… en las cuatro colas… brrr…']
  },
  seth: {
    calor: ['Zzz… tirada de sueño… ¡crítico!… jajaja… zzz', 'Zzz… cerveza… junto al fuego… mejor servidor… del mundo… zzz', 'Mmm… otro leño… y armo… una fiesta enana… zzz'],
    frio: ['¡Brrr! Se me… congela… la barba… zzz', 'Zzz… pifia… de calor… alguien… eche leña… brrr…']
  },
  jojo: {
    calor: ['Zzz… @everyone… la hoguera… sigue viva… zzz', 'Zzz… nuevo mensaje… de un mecenas… qué lindo… zzz'],
    frio: ['Brrr… cierren el canal… entra frío… zzz', 'Zzz… servidor… desconectado… no… noooo… brrr…']
  }
};
const SHHH = [
  ['¡Shhh! No los despiertes. Duermen tranquilos mientras el fuego arda.', 'playful'],
  ['Mirá qué tiernos… mientras haya leña, nadie pasa frío esta noche.', 'grateful'],
  ['Yo hago guardia, ellos duermen. Ese es el trato… siempre que no se apague el fuego.', 'proud']
];
// Constelación de la Llama: cada leño enciende una estrella.
const CONSTEL = [[0, 0.95], [0.1, 0.62], [0.04, 0.3], [0.2, 0.48], [0.3, 0.12], [0.4, 0.42], [0.5, 0], [0.6, 0.42], [0.7, 0.12], [0.8, 0.48], [0.96, 0.3], [0.9, 0.62], [1, 0.95]];

let lib = null;
let estado = null;          // respuesta de hoguera_estado
let recibido = 0;           // Date.now() del último estado
let conocidos = null;       // ids de leños ya vistos
let propiaPendiente = false;
let activo = false;
let poll = null;
let charla = null;
let raf = 0;
let reloj = null;
let ultimaFrase = '';
let ultimoAtizar = 0;
let escenaLejos = false;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const reducido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const renderHoguera = () => `
  <article class="alh" id="al-hoguera" aria-labelledby="al-h-t">
    <div class="alh-escena" id="al-h-escena">
      <canvas id="al-fuego" aria-hidden="true"></canvas>
      <span class="alh-ancla" id="al-ancla" aria-hidden="true"></span>
      <div class="alh-durmientes">
        ${DORMILONES.map((d) => `<button type="button" class="alh-dormido alh-${d.id}" data-dormilon="${d.id}" aria-label="${d.nombre} duerme junto al fuego">
          <img src="${d.img}" alt="" draggable="false"><span class="alh-zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span></button>`).join('')}
        <div class="alh-suenio" id="al-suenio" role="status" hidden></div>
      </div>
      <div class="alh-titulo"><p class="eyebrow">LA HOGUERA DE MALEDICTA</p><h3 id="al-h-t">Si se apaga, se apaga el servidor</h3></div>
      <div class="alh-sello" id="al-h-sello" role="status"></div>
      <p class="alh-tip">Tocá el fuego para atizarlo · tocá a los dormilones para escuchar qué sueñan</p>
    </div>
    <div class="alh-panel">
      <div class="alh-medidor" role="meter" aria-label="Combustible de la hoguera" aria-valuemin="0" aria-valuemax="100" id="al-h-medidor">
        <span class="alh-barra" id="al-h-barra"></span>
      </div>
      <div class="alh-datos">
        <div><small>Se apaga en</small><strong id="al-h-cuenta">—</strong></div>
        <div><small>Leños echados</small><strong id="al-h-lenos">—</strong></div>
        <button class="action-btn alh-leno" type="button" data-alh="leno">Echar un leño</button>
      </div>
      <p class="alh-noche" id="al-h-noche"></p>
      <p class="alh-constel" id="al-h-constel"></p>
      <p class="alh-regla">Cada donación, del monto que sea, echa un leño de 48 horas. La hoguera aguanta como mucho 14 días. Atizar el fuego es solo para divertirse: lo único que la alimenta son los leños.</p>
      <ul class="alh-ultimos" id="al-h-ultimos"></ul>
    </div>
  </article>`;

// ---------------------------------------------------------------- tiempo y estado
const horasAhora = () => {
  if (!estado) return 0;
  return Math.max(0, Number(estado.horas) - (Date.now() - recibido) / 3600000);
};
const estadoDe = (h) => (h <= 0 ? 'apagada' : h < 24 ? 'brasas' : h < 72 ? 'debil' : h < 192 ? 'viva' : 'furiosa');
const ETIQUETAS = {
  furiosa: 'Arde con furia', viva: 'Arde tranquila', debil: 'Se está apagando', brasas: '¡Solo quedan brasas!', apagada: 'Apagada'
};
const formatoCuenta = (h) => {
  if (h <= 0) return 'Apagada';
  const s = Math.floor(h * 3600);
  const d = Math.floor(s / 86400);
  const hh = Math.floor((s % 86400) / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return `${d ? `${d} d ` : ''}${p(hh)}:${p(mm)}:${p(ss)}`;
};
const hace = (iso) => {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} días`;
};

function avisarLunita() {
  const h = horasAhora();
  document.dispatchEvent(new CustomEvent('maledicta:hoguera', {
    detail: { activo, estado: estadoDe(h), nivel: estado ? h / Number(estado.max || 336) : 0, ancla: $('al-ancla') }
  }));
}

function decir(clave, nombre, prioridad = false) {
  const lista = FRASES[clave];
  if (!lista) return;
  let elegida = azar(lista);
  if (lista.length > 1 && elegida[0] === ultimaFrase) elegida = lista[(lista.indexOf(elegida) + 1) % lista.length];
  ultimaFrase = elegida[0];
  document.dispatchEvent(new CustomEvent('maledicta:lunita-decir', {
    detail: { text: elegida[0].replace('{n}', nombre || ''), mood: elegida[1], prioridad }
  }));
}

function dibujarPanel() {
  if (!activo) return;
  const h = horasAhora();
  const est = estadoDe(h);
  const max = Number(estado?.max || 336);
  const pct = estado ? Math.max(0, Math.min(100, (h / max) * 100)) : 0;
  const barra = $('al-h-barra');
  if (barra) { barra.style.width = `${pct}%`; barra.dataset.estado = est; }
  $('al-h-medidor')?.setAttribute('aria-valuenow', String(Math.round(pct)));
  const cuenta = $('al-h-cuenta');
  if (cuenta) { cuenta.textContent = estado ? formatoCuenta(h) : '—'; cuenta.dataset.estado = est; }
  const sello = $('al-h-sello');
  if (sello && estado) { sello.textContent = ETIQUETAS[est]; sello.dataset.estado = est; }
  const escena = $('al-h-escena');
  if (escena && escena.dataset.estado !== est) { escena.dataset.estado = est; dibujarNoche(); }
}

function dibujarNoche() {
  if (!estado) return;
  const est = estadoDe(horasAhora());
  const noche = $('al-h-noche');
  if (noche) {
    const n = Number(estado.lenos || 0);
    noche.dataset.estado = est;
    noche.textContent = {
      furiosa: `Esta noche Jojo, el Oni y Seth duermen calentitos gracias a ${n === 1 ? 'un leño' : `${n} leños`} de la comunidad.`,
      viva: 'Jojo, el Oni y Seth duermen tranquilos junto al fuego. Que siga así.',
      debil: 'El fuego baja y los dormilones empiezan a acurrucarse del frío…',
      brasas: 'Jojo, el Oni y Seth tiritan dormidos. Un leño los salvaría.',
      apagada: 'El fuego se apagó y los dormilones se están congelando.'
    }[est];
  }
  const c = $('al-h-constel');
  if (c) {
    const n = Number(estado.lenos || 0);
    const total = CONSTEL.length;
    const comp = Math.floor(n / total);
    const encendidas = n % total;
    const faltan = total - encendidas;
    c.innerHTML = `<span aria-hidden="true">✦</span> Cada leño enciende una estrella de la <b>Constelación de la Llama</b>: ${encendidas}/${total}${comp ? ` · ya se completó ${comp === 1 ? 'una vez' : `${comp} veces`}` : ''}. Faltan ${faltan} para completarla.`;
  }
}

function suenio(btn) {
  const id = btn.dataset.dormilon;
  const est = estadoDe(horasAhora());
  const banco = SUENIOS[id]?.[est === 'furiosa' || est === 'viva' ? 'calor' : 'frio'];
  const el = $('al-suenio');
  if (!banco || !el) return;
  el.textContent = azar(banco);
  el.hidden = false;
  const escena = $('al-h-escena').getBoundingClientRect();
  const b = btn.getBoundingClientRect();
  el.style.left = `${Math.max(8, Math.min(escena.width - 230, b.left - escena.left + b.width / 2 - 110))}px`;
  el.style.top = `${Math.max(56, b.top - escena.top - 64)}px`;
  btn.classList.add('se-mueve');
  setTimeout(() => btn.classList.remove('se-mueve'), 700);
  clearTimeout(suenio.t);
  suenio.t = setTimeout(() => { el.hidden = true; }, 4200);
  if (Math.random() < 0.45) {
    const f = azar(SHHH);
    document.dispatchEvent(new CustomEvent('maledicta:lunita-decir', { detail: { text: f[0], mood: f[1], prioridad: false } }));
  }
}

function dibujarUltimos() {
  const el = $('al-h-ultimos');
  if (!el || !estado) return;
  const lenos = $('al-h-lenos');
  if (lenos) lenos.textContent = String(estado.lenos ?? 0);
  const u = estado.ultimos || [];
  el.innerHTML = u.length
    ? `<li class="alh-ult-t">Últimos leños</li>${u.map((x) => `<li><span class="alh-mini" aria-hidden="true"></span><b>${esc(x.nombre || 'Un alma anónima')}</b><small>${esc(hace(x.creada))}</small></li>`).join('')}`
    : '<li class="alh-ult-t">Todavía nadie echó un leño. ¡El primero puede ser el tuyo!</li>';
}

async function traer() {
  if (!lib) return;
  try {
    const r = await lib.db.rpc('hoguera_estado');
    if (r.error || !r.data) return;
    const antes = estado ? estadoDe(horasAhora()) : null;
    estado = r.data;
    recibido = Date.now();
    const ids = (estado.ultimos || []).map((x) => x.id);
    if (conocidos === null) {
      conocidos = new Set(ids);
      if (propiaPendiente) celebrarPropia();
    } else {
      const nuevos = (estado.ultimos || []).filter((x) => !conocidos.has(x.id)).reverse();
      nuevos.forEach((x) => conocidos.add(x.id));
      nuevos.slice(-3).forEach((x, i) => setTimeout(() => {
        if (propiaPendiente) { celebrarPropia(); return; }
        tirarLeno(x.nombre || '');
        decir(x.nombre ? 'gracias_otro' : 'gracias_anon', x.nombre, true);
      }, i * 2600));
    }
    dibujarUltimos();
    dibujarPanel();
    dibujarNoche();
    const ahora = estadoDe(horasAhora());
    if (antes && antes !== ahora) avisarLunita();
  } catch { /* sin conexión: se reintenta en el próximo ciclo */ }
}

// Al volver de PayPal con la donación confirmada: el leño es del usuario.
export function celebrarPropia() {
  propiaPendiente = true;
  if (!activo || conocidos === null) return;
  propiaPendiente = false;
  if (estado) estado.ultimos?.forEach((x) => conocidos.add(x.id));
  tirarLeno('¡Tu leño!');
  setTimeout(() => decir('gracias_propia', '', true), 500);
}

// ---------------------------------------------------------------- canvas
const F = {
  cv: null, cx: null, w: 0, h: 0, dpr: 1,
  llamas: [], chispas: [], humo: [], lenos: [], textos: [], estrellas: [],
  sprites: null, impulso: 0, intensidad: 0, t0: 0, ultimo: 0,
  fugaces: [], proximaFugaz: 0, luciernagas: [], brillos: [], lenosVistos: null
};

function lanzarFugaz() {
  const desdeIzq = Math.random() < 0.5;
  F.fugaces.push({
    x: desdeIzq ? Math.random() * F.w * 0.4 : F.w * (0.6 + Math.random() * 0.4), y: 20 + Math.random() * F.h * 0.25,
    vx: (desdeIzq ? 1 : -1) * (420 + Math.random() * 260), vy: 140 + Math.random() * 120, vida: 0, max: 0.9 + Math.random() * 0.5
  });
}

function cajaConstel() {
  const ancho = F.w < 620 ? F.w * 0.42 : Math.min(330, F.w * 0.27);
  const x0 = F.w < 620 ? F.w * 0.53 : F.w * 0.6;
  return { x0, y0: F.w < 620 ? 96 : 74, ancho, alto: Math.min(F.h * 0.24, ancho * 0.45) };
}

function sprite(color, r = 32) {
  const c = document.createElement('canvas');
  c.width = c.height = r * 2;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, color.replace('A', '1'));
  gr.addColorStop(0.4, color.replace('A', '.55'));
  gr.addColorStop(1, color.replace('A', '0'));
  g.fillStyle = gr;
  g.fillRect(0, 0, r * 2, r * 2);
  return c;
}

function prepararCanvas() {
  const cv = $('al-fuego');
  if (!cv) return false;
  if (cv !== F.cv) {
    F.cv = cv;
    F.cx = cv.getContext('2d');
    cv.addEventListener('pointerdown', atizar);
  }
  if (!F.sprites) {
    F.sprites = {
      blanco: sprite('rgba(255,250,215,A)'), amarillo: sprite('rgba(255,205,90,A)'), naranja: sprite('rgba(255,120,40,A)'),
      rojo: sprite('rgba(200,40,30,A)'), humo: sprite('rgba(90,80,85,A)'), brillo: sprite('rgba(255,150,60,A)', 64)
    };
  }
  const box = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(box.width));
  const h = Math.max(1, Math.round(box.height));
  if (w !== F.w || h !== F.h || dpr !== F.dpr) {
    F.w = w; F.h = h; F.dpr = dpr;
    cv.width = w * dpr; cv.height = h * dpr;
    F.estrellas = Array.from({ length: Math.round(w / 9) }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.55, r: Math.random() * 1.3 + 0.3, f: Math.random() * 6 }));
  }
  return true;
}

const base = () => ({ x: F.w / 2, y: F.h - 46 });

function objetivo() {
  const hrs = horasAhora();
  if (!estado || hrs <= 0) return 0;
  return Math.min(1, 0.16 + 0.84 * (hrs / Number(estado.max || 336)));
}

function tirarLeno(nombre) {
  F.lenos.push({ x: F.w / 2 + (Math.random() - 0.5) * 40, y: -30, vy: 0, rot: Math.random() * 3, vr: (Math.random() - 0.5) * 0.2, nombre });
}

function estallido(x, y, n, fuerza) {
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const v = (Math.random() * 3 + 1.5) * fuerza;
    F.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0, max: 0.8 + Math.random() * 1.2, r: Math.random() * 1.8 + 0.8 });
  }
}

function atizar(ev) {
  const box = F.cv.getBoundingClientRect();
  const x = ev.clientX - box.left;
  const y = ev.clientY - box.top;
  F.impulso = Math.min(0.45, F.impulso + 0.14);
  estallido(x, Math.max(y, F.h * 0.45), 26, 1.1);
  const ahora = Date.now();
  if (ahora - ultimoAtizar > 9000) { ultimoAtizar = ahora; decir('atizar'); }
}

function cuadro(t) {
  raf = 0;
  if (!activo) return;
  if (document.hidden || !prepararCanvas()) { raf = requestAnimationFrame(cuadro); return; }
  const dt = Math.min(0.05, F.ultimo ? (t - F.ultimo) / 1000 : 0.016);
  F.ultimo = t;
  const { cx, w, h, dpr } = F;
  const { x: bx, y: by } = base();
  F.impulso = Math.max(0, F.impulso - dt * 0.25);
  F.intensidad += (objetivo() - F.intensidad) * Math.min(1, dt * 1.5);
  const I = Math.min(1.25, F.intensidad + F.impulso);
  const parpadeo = 0.9 + Math.sin(t / 90) * 0.04 + Math.sin(t / 37) * 0.03 + Math.random() * 0.03;

  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.globalCompositeOperation = 'source-over';
  const cielo = cx.createLinearGradient(0, 0, 0, h);
  cielo.addColorStop(0, '#07050b');
  cielo.addColorStop(0.65, '#140a12');
  cielo.addColorStop(1, '#1d0e10');
  cx.fillStyle = cielo;
  cx.fillRect(0, 0, w, h);
  for (const s of F.estrellas) {
    cx.globalAlpha = (0.35 + 0.35 * Math.sin(t / 800 + s.f)) * (1 - I * 0.5);
    cx.fillStyle = '#e8dcff';
    cx.fillRect(s.x, s.y, s.r, s.r);
  }
  cx.globalAlpha = 1;

  // Constelación de la Llama: una estrella por leño
  const nLenos = Number(estado?.lenos || 0);
  if (F.lenosVistos === null) F.lenosVistos = nLenos;
  if (nLenos > F.lenosVistos) {
    for (let i = F.lenosVistos; i < nLenos; i += 1) F.brillos.push({ i: i % CONSTEL.length, vida: 0 });
    F.lenosVistos = nLenos;
    for (let i = 0; i < 3; i += 1) setTimeout(lanzarFugaz, i * 350);
  }
  const caja = cajaConstel();
  const total = CONSTEL.length;
  const completa = nLenos > 0 && nLenos % total === 0;
  const encendidas = completa ? total : nLenos % total;
  const pts = CONSTEL.map(([px, py]) => [caja.x0 + px * caja.ancho, caja.y0 + py * caja.alto]);
  cx.lineWidth = 1;
  for (let i = 0; i < total - 1; i += 1) {
    const on = i + 1 < encendidas;
    cx.strokeStyle = on ? 'rgba(255,214,150,.55)' : 'rgba(200,190,230,.12)';
    cx.setLineDash(on ? [] : [3, 5]);
    cx.beginPath(); cx.moveTo(pts[i][0], pts[i][1]); cx.lineTo(pts[i + 1][0], pts[i + 1][1]); cx.stroke();
  }
  cx.setLineDash([]);
  cx.globalCompositeOperation = 'lighter';
  pts.forEach(([px, py], i) => {
    const on = i < encendidas;
    const tw = 0.75 + 0.25 * Math.sin(t / 500 + i * 1.7);
    const r = on ? 11 * tw : 4;
    cx.globalAlpha = on ? 0.9 : 0.45;
    cx.drawImage(on ? F.sprites.amarillo : F.sprites.humo, px - r, py - r, r * 2, r * 2);
    cx.fillStyle = on ? '#fff6d8' : 'rgba(210,200,240,.5)';
    cx.fillRect(px - (on ? 1.5 : 1), py - (on ? 1.5 : 1), on ? 3 : 2, on ? 3 : 2);
  });
  F.brillos = F.brillos.filter((b) => {
    b.vida += dt;
    if (b.vida > 1.6) return false;
    const [px, py] = pts[b.i];
    const r = 14 + b.vida * 50;
    cx.globalAlpha = 1 - b.vida / 1.6;
    cx.drawImage(F.sprites.blanco, px - r, py - r, r * 2, r * 2);
    return true;
  });
  cx.globalAlpha = 0.7;
  cx.font = '600 11px Cinzel, serif';
  cx.textAlign = 'center';
  cx.fillStyle = '#e9d6a8';
  cx.fillText(`${F.w < 620 ? 'LA LLAMA' : 'CONSTELACIÓN DE LA LLAMA'} · ${encendidas}/${total}`, caja.x0 + caja.ancho / 2, caja.y0 + caja.alto + 22);

  // estrellas fugaces
  if (!F.proximaFugaz) F.proximaFugaz = t + 3000 + Math.random() * 6000;
  if (t > F.proximaFugaz && !reducido()) { lanzarFugaz(); F.proximaFugaz = t + 7000 + Math.random() * 9000; }
  F.fugaces = F.fugaces.filter((f) => {
    f.vida += dt;
    if (f.vida > f.max) return false;
    f.x += f.vx * dt; f.y += f.vy * dt;
    const a = Math.sin(Math.PI * (f.vida / f.max));
    const g = cx.createLinearGradient(f.x, f.y, f.x - f.vx * 0.16, f.y - f.vy * 0.16);
    g.addColorStop(0, `rgba(255,250,230,${a})`);
    g.addColorStop(1, 'rgba(255,250,230,0)');
    cx.globalAlpha = 1;
    cx.strokeStyle = g;
    cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(f.x - f.vx * 0.16, f.y - f.vy * 0.16); cx.stroke();
    return true;
  });
  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = 1;

  // resplandor y suelo
  const radio = (60 + 260 * I) * parpadeo;
  cx.globalCompositeOperation = 'lighter';
  cx.globalAlpha = Math.min(1, 0.12 + I * 0.75);
  cx.drawImage(F.sprites.brillo, bx - radio, by - radio * 0.8, radio * 2, radio * 1.6);
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  const suelo = cx.createRadialGradient(bx, by + 18, 10, bx, by + 18, Math.max(w * 0.6, 200));
  suelo.addColorStop(0, `rgba(120,55,30,${0.25 + I * 0.5})`);
  suelo.addColorStop(1, 'rgba(15,8,10,0)');
  cx.fillStyle = suelo;
  cx.beginPath();
  cx.ellipse(bx, by + 22, w * 0.6, 34, 0, 0, Math.PI * 2);
  cx.fill();

  // piedras del círculo
  cx.fillStyle = '#2a2026';
  for (let i = 0; i < 9; i += 1) {
    const a = Math.PI * (i / 8);
    cx.beginPath();
    cx.ellipse(bx + Math.cos(a) * 74, by + 14 + Math.sin(a) * 9, 13, 8, 0, 0, Math.PI * 2);
    cx.fill();
  }
  // leños de la base (las brasas se encienden según la intensidad)
  const brasa = Math.min(1, 0.2 + I);
  [[-0.5, 60], [0.5, 60], [-0.15, 70], [0.2, 66]].forEach(([ang, largo]) => {
    cx.save();
    cx.translate(bx, by + 8);
    cx.rotate(ang);
    cx.fillStyle = '#3b2216';
    cx.fillRect(-largo / 2, -6, largo, 12);
    cx.fillStyle = `rgba(255,${90 + 80 * brasa},40,${0.25 + 0.6 * brasa * parpadeo})`;
    cx.fillRect(-largo / 2 + 6, -2, largo - 12, 4);
    cx.restore();
  });

  // generar partículas
  const nLlamas = I > 0 ? Math.round((reducido() ? 2 : 4) + 18 * I) : 0;
  for (let i = 0; i < nLlamas && F.llamas.length < 650; i += 1) {
    const ancho = 14 + 46 * Math.min(1, I);
    F.llamas.push({
      x: bx + (Math.random() - 0.5) * ancho * 2 * Math.random(), y: by + (Math.random() * 6),
      vx: (Math.random() - 0.5) * 0.5, vy: -(55 + 170 * I) * (0.5 + Math.random() * 0.6),
      vida: 0, max: 0.45 + Math.random() * (0.35 + 0.55 * I), r: 10 + 26 * Math.min(1, I) * (0.6 + Math.random() * 0.5)
    });
  }
  const pHumo = I < 0.35 ? 0.35 : 0.08;
  if (Math.random() < pHumo && F.humo.length < 60) {
    F.humo.push({ x: bx + (Math.random() - 0.5) * 30, y: by - 20 - 120 * I, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 14, vida: 0, max: 4 + Math.random() * 3, r: 16 + Math.random() * 14 });
  }
  if (Math.random() < 0.08 + I * 0.5 && F.chispas.length < 220) estallido(bx + (Math.random() - 0.5) * 40, by - 10, 1, 0.6 + I);

  // humo (debajo del fuego)
  cx.globalCompositeOperation = 'source-over';
  F.humo = F.humo.filter((p) => {
    p.vida += dt; p.x += (p.vx + Math.sin(t / 900 + p.r) * 6) * dt; p.y += p.vy * dt; p.r += 7 * dt;
    const k = p.vida / p.max;
    if (k >= 1) return false;
    cx.globalAlpha = 0.28 * (1 - k) * Math.min(1, k * 4);
    cx.drawImage(F.sprites.humo, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    return true;
  });

  // llamas
  cx.globalCompositeOperation = 'lighter';
  F.llamas = F.llamas.filter((p) => {
    p.vida += dt;
    const k = p.vida / p.max;
    if (k >= 1) return false;
    p.x += (p.vx + (bx - p.x) * 1.4 * dt + Math.sin(t / 120 + p.y / 18) * 0.7) ;
    p.y += p.vy * dt;
    const r = p.r * (1 - k * 0.8);
    const s = k < 0.07 ? F.sprites.amarillo : k < 0.38 ? F.sprites.naranja : F.sprites.rojo;
    cx.globalAlpha = Math.min(1, (1 - k) * 1.2) * (k < 0.38 ? 0.32 : 0.4);
    cx.drawImage(s, p.x - r * 0.75, p.y - r * 1.4, r * 1.5, r * 2.8);
    return true;
  });

  // corazón del fuego
  if (I > 0) {
    const nr = (14 + 30 * Math.min(1, I)) * parpadeo;
    cx.globalAlpha = 0.42;
    cx.drawImage(F.sprites.blanco, bx - nr, by - nr * 1.5, nr * 2, nr * 2.2);
  }

  // chispas
  F.chispas = F.chispas.filter((p) => {
    p.vida += dt;
    const k = p.vida / p.max;
    if (k >= 1 || p.y < -10) return false;
    p.vx += Math.sin(t / 200 + p.x) * 0.02; p.vy -= 0.6 * dt * 60 * 0.03;
    p.x += p.vx; p.y += p.vy;
    cx.globalAlpha = 1 - k;
    cx.fillStyle = k < 0.5 ? '#ffe8a0' : '#ff8a3d';
    cx.fillRect(p.x, p.y, p.r, p.r);
    return true;
  });

  // luciérnagas: aparecen cuando el fuego está bien alimentado
  const quiero = Math.round(Math.max(0, I - 0.3) * 22);
  while (F.luciernagas.length < quiero) F.luciernagas.push({ x: Math.random() * w, y: h * (0.45 + Math.random() * 0.4), f: Math.random() * 10, v: 12 + Math.random() * 18 });
  if (F.luciernagas.length > quiero) F.luciernagas.length = quiero;
  cx.globalCompositeOperation = 'lighter';
  for (const l of F.luciernagas) {
    l.x += Math.cos(t / 1500 + l.f) * l.v * dt; l.y += Math.sin(t / 1100 + l.f * 2) * l.v * 0.6 * dt;
    if (l.x < -10) l.x = w + 10; if (l.x > w + 10) l.x = -10;
    const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 420 + l.f * 3));
    cx.globalAlpha = a;
    cx.drawImage(F.sprites.amarillo, l.x - 6, l.y - 6, 12, 12);
    cx.fillStyle = '#fffbd0';
    cx.fillRect(l.x - 1, l.y - 1, 2, 2);
  }
  cx.globalAlpha = 1;

  // leños que caen (donaciones nuevas)
  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = 1;
  F.lenos = F.lenos.filter((l) => {
    l.vy += 900 * dt; l.y += l.vy * dt; l.rot += l.vr;
    if (l.y >= by) {
      F.impulso = Math.min(0.9, F.impulso + 0.65);
      estallido(bx, by - 6, 90, 1.8);
      F.textos.push({ txt: l.nombre ? `+1 leño · ${l.nombre}` : '+1 leño', y: Math.max(80, by - 235), vida: 0 });
      return false;
    }
    cx.save();
    cx.translate(l.x, l.y);
    cx.rotate(l.rot);
    cx.fillStyle = '#5a3420';
    cx.fillRect(-30, -8, 60, 16);
    cx.fillStyle = '#c99a62';
    cx.beginPath(); cx.ellipse(30, 0, 5, 8, 0, 0, Math.PI * 2); cx.fill();
    cx.restore();
    return true;
  });

  // textos flotantes
  F.textos = F.textos.filter((x) => {
    x.vida += dt;
    if (x.vida > 3.2) return false;
    cx.globalAlpha = Math.min(1, 3.2 - x.vida);
    cx.font = '600 20px Cinzel, serif';
    cx.textAlign = 'center';
    cx.fillStyle = '#ffd89a';
    cx.shadowColor = 'rgba(255,120,40,.9)';
    cx.shadowBlur = 14;
    cx.fillText(x.txt, bx, x.y - x.vida * 26);
    cx.shadowBlur = 0;
    return true;
  });
  cx.globalAlpha = 1;
  raf = requestAnimationFrame(cuadro);
}

// ---------------------------------------------------------------- ciclo de vida
function vigilarEscena() {
  const ancla = $('al-ancla');
  if (!ancla) return;
  const r = ancla.getBoundingClientRect();
  const lejos = r.bottom < 60 || r.top > window.innerHeight - 40;
  if (lejos && !escenaLejos) {
    escenaLejos = true;
    if (Math.random() < 0.5) decir('lejos');
  } else if (!lejos) escenaLejos = false;
}

export function syncHoguera(abierto, libreria) {
  if (libreria) lib = libreria;
  if (!abierto) {
    if (!activo) return;
    activo = false;
    clearInterval(poll); clearInterval(charla); clearInterval(reloj);
    poll = charla = reloj = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    avisarLunita();
    return;
  }
  if (!activo) {
    activo = true;
    F.ultimo = 0;
    traer().then(() => {
      avisarLunita();
      setTimeout(() => decir(estadoDe(horasAhora()), '', true), 900);
    });
    poll = setInterval(() => { if (!document.hidden) traer(); }, POLL_MS);
    charla = setInterval(() => {
      if (document.hidden || !estado) return;
      decir(estadoDe(horasAhora()));
    }, CHARLA_MS);
    reloj = setInterval(() => { dibujarPanel(); vigilarEscena(); }, 1000);
    avisarLunita();
  }
  dibujarPanel();
  dibujarUltimos();
  dibujarNoche();
  const escenaEl = $('al-h-escena');
  if (escenaEl && !escenaEl.dataset.oyente) {
    escenaEl.dataset.oyente = '1';
    escenaEl.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-dormilon]');
      if (b) suenio(b);
    });
  }
  if (!raf) raf = requestAnimationFrame(cuadro);
}
