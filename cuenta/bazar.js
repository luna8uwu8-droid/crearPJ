// BAZAR de Maledicta (antes "Tienda VIP"), versión web. Se usa en /cuenta/ y en la sección TCG de la portada.
// El navegador solo muestra y pide: el servidor crea la orden de PayPal y acredita las Lunas, el Premium
// o las llaves únicamente cuando PayPal confirma el pago (luna-capturar-orden / webhook).
import { configurado, db, escapar, numero, sesion, entrarConDiscord, servidor, esAdmin } from './luna-comun.js';

const RAIZ = '/cuenta/';
const TERMINOS_VERSION = '2026-12-05';
const PAGINA_PASE = '/cuenta/pase-ul0vzi6zum.html';
const PAGINA_LLAVES = '/cuenta/llaves-4sqy2hc3qc.html';
const CINTAS = { 'Prueba': 'Para empezar', 'Más popular': 'Más popular', 'Nuevo': 'Nuevo', 'Mejor ahorro': 'Mejor ahorro', 'Premium': 'Premium', 'Recomendado': 'Recomendado', 'Popular': 'Popular' };
const usd = (n) => `US$ ${Number(n).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const LUNA = `<img class="bz-luna" src="${RAIZ}moneda_luna.png" alt="" />`;

function pilaLunas(i) {
  const n = Math.min(i + 1, 6);
  return `<span class="bz-pila bz-pila-${n}" aria-hidden="true">${Array.from({ length: n }, () => `<img src="${RAIZ}moneda_luna.png" alt="" />`).join('')}</span>`;
}

function tarjeta({ arte, cantidad, nombre, precio, conLuna, cinta, destacada, accion, ayuda, deshabilitada }) {
  return `
    <button type="button" class="bz-tarjeta ${destacada ? 'bz-destacada' : ''}" ${accion} ${deshabilitada ? 'disabled' : ''} title="${escapar(ayuda ?? '')}">
      ${cinta ? `<span class="bz-cinta">${escapar(cinta)}</span>` : ''}
      <span class="bz-nombre">${escapar(nombre)}</span>
      <span class="bz-arte">${arte}</span>
      ${cantidad ? `<span class="bz-cantidad">${escapar(cantidad)}</span>` : ''}
      <span class="bz-precio ${conLuna ? 'bz-precio-luna' : ''}">${conLuna ? LUNA : ''}${escapar(precio)}</span>
    </button>`;
}

const titulo = (texto, sub) => `<h3 class="bz-titulo"><span>${escapar(texto)}</span>${sub ? `<small>${escapar(sub)}</small>` : ''}</h3>`;

export async function montarBazar(el, { alAviso } = {}) {
  if (!el) return;
  const aviso = (t, tono = '') => (alAviso ? alAviso(t, tono) : (el.querySelector('.bz-aviso').textContent = t, el.querySelector('.bz-aviso').className = `bz-aviso ${tono}`));
  el.innerHTML = `
    <div class="bazar">
      <header class="bz-cartel">
        <img class="bz-campeon izq" src="${RAIZ}bazar/zhaerys.webp" alt="" />
        <div class="bz-placa"><strong>BAZAR</strong><span>— DE MALEDICTA —</span></div>
        <img class="bz-campeon der" src="${RAIZ}bazar/vespera_noctis.webp" alt="" />
        <div class="bz-cuenta" data-bz-cuenta><span class="bz-cargando">Cargando…</span></div>
      </header>
      <p class="bz-aviso" role="status"></p>
      <div data-bz-cuerpo><p class="bz-cargando">Abriendo el Bazar…</p></div>
      <label class="bz-terminos">
        <input type="checkbox" data-bz-terminos />
        <span>Leí y acepto los <a href="${RAIZ}terminos.html" target="_blank" rel="noopener">Términos y condiciones</a>, incluida la política de <strong>no reembolso</strong>.</span>
      </label>
      <p class="bz-nota">Las Lunas, el Premium y las llaves se suman a tu cuenta recién cuando PayPal confirma el pago al servidor.</p>
    </div>`;
  if (!configurado) {
    el.querySelector('[data-bz-cuerpo]').innerHTML = '<p class="bz-cargando">El Bazar todavía no está habilitado.</p>';
    return;
  }
  const s = await sesion();
  const cuenta = el.querySelector('[data-bz-cuenta]');
  let saldo = null;
  let cofres = null;
  if (s) {
    const [{ data: fila }, estado] = await Promise.all([
      db.from('saldos_luna').select('saldo').eq('usuario', s.user.id).maybeSingle(),
      db.rpc('cofres_estado').then((r) => r.data).catch(() => null),
    ]);
    saldo = fila?.saldo ?? 0;
    cofres = estado?.habilitado ? estado : null;
    cuenta.innerHTML = `<span class="bz-saldo">${LUNA}${numero(saldo)}</span><a class="bz-boton-chico" href="${RAIZ}#panel-historial">Mi registro</a>`;
  } else {
    cuenta.innerHTML = '<button type="button" class="bz-boton-chico bz-entrar" data-bz-entrar>Entrar con Discord</button>';
    cuenta.querySelector('[data-bz-entrar]').addEventListener('click', () => entrarConDiscord(location.href.split('#')[0].split('?')[0]));
  }

  const { data: paquetes } = await db.from('paquetes_luna')
    .select('id, nombre, lunas, lunas_base, regalo, etiqueta, precio, moneda')
    .eq('activo', true).is('producto', null).order('orden');
  const { data: sobres } = await db.from('catalogo_sobres').select('id, nombre, precio_lunas').eq('activo', true).not('precio_lunas', 'is', null);

  const lista = paquetes ?? [];
  let html = titulo('MONEDAS LUNA', 'se pagan con PayPal');
  html += `<div class="bz-grilla">${lista.length ? lista.map((p, i) => tarjeta({
    arte: pilaLunas(i), cantidad: `×${numero(p.lunas)}`, nombre: p.nombre || 'Lunas', precio: usd(p.precio), cinta: CINTAS[p.etiqueta] ?? p.etiqueta,
    destacada: p.etiqueta === 'Más popular', accion: `data-bz-comprar="${escapar(p.id)}"`,
    ayuda: Number(p.regalo) > 0 ? `${numero(p.lunas_base ?? p.lunas - p.regalo)} + ${numero(p.regalo)} de regalo` : '',
  })).join('') : '<p class="bz-cargando">La venta de Lunas abre pronto.</p>'}</div>`;

  // PRESAGIO DIURNO (20/12/2026): se compran acá mismo. El servidor cobra las Lunas o el oro y entrega los sobres.
  // Lanzado para todos el 22/12/2026.
  const PRESAGIO_PUBLICO = true;
  const verPresagio = PRESAGIO_PUBLICO || (s ? await esAdmin().catch(() => false) : false);
  if (verPresagio) html += `<div id="presagio"></div>` + titulo('PRESAGIO DIURNO', 'nuevo · las primeras cartas con habilidades');
  if (verPresagio) html += `<div class="bz-grilla bz-grilla-presagio">${tarjeta({
    arte: `<img class="bz-caja" src="${RAIZ}bazar/caja_presagio.webp" alt="" />`, cantidad: '×10', nombre: 'Caja del presagio', precio: '250', conLuna: true,
    cinta: '2 Legendarias + 1 Shiny', destacada: true, accion: 'data-bz-caja-presagio',
    ayuda: '10 Sobres Presagio Diurno, con 2 Legendarias y 1 Shiny aseguradas. Se paga con tus Lunas.',
  })}${tarjeta({
    arte: `<img class="bz-sobre" src="${RAIZ}bazar/sobre_presagio_diurno.webp" alt="" />`, cantidad: '×1', nombre: 'Sobre Presagio Diurno', precio: '345 de oro',
    cinta: 'Nuevo', accion: 'data-bz-sobre-presagio', ayuda: '5 cartas de Presagio Diurno. Se paga con el oro del juego.',
  })}<div class="bz-info"><ul>
      <li><b>24 personajes nuevos</b> con <b>habilidades activas</b> (en tu turno elegís atacar o usar la habilidad) y <b>20 armas del Arsenal</b>.</li>
      <li>El sobre trae 5 cartas: 1 de Presagio Diurno (personaje o arma), 2 de Nuevo Ejército y 2 de Inauguración.</li>
      <li>Los sobres quedan en tu cuenta: abrilos en el juego, en <em>Abrir sobres</em>.</li>
      ${PRESAGIO_PUBLICO ? '' : '<li><b>En prueba:</b> solo vos ves esta sección. El sobre suelto con oro se habilita en el lanzamiento.</li>'}
    </ul></div></div>`;

  const imgSobre = { booster_inauguracion: 'sobre_inauguracion', sobre_nuevo_ejercito: 'sobre_nuevo_ejercito' };
  html += titulo('SOBRES Y CAJAS', 'se compran con Lunas dentro del juego');
  html += `<div class="bz-grilla">${tarjeta({
    arte: `<img class="bz-caja" src="${RAIZ}bazar/booster_box.webp" alt="" />`, cantidad: '×10', nombre: 'Booster Box', precio: '250', conLuna: true,
    cinta: '2 Legendarias + 1 Shiny', destacada: true, accion: 'data-bz-juego', ayuda: '8 Sobres Inauguración + 2 Sobres Nuevo Ejército, con 2 Legendarias y 1 Shiny aseguradas.',
  })}${(sobres ?? []).filter((x) => imgSobre[x.id]).map((x) => tarjeta({
    arte: `<img class="bz-sobre" src="${RAIZ}bazar/${imgSobre[x.id]}.webp" alt="" />`, cantidad: '×1', nombre: x.nombre, precio: String(x.precio_lunas), conLuna: true,
    accion: 'data-bz-juego', ayuda: 'Se compra dentro del juego: Tienda → Bazar.',
  })).join('')}</div>`;

  html += titulo('PASE DE BATALLA', 'Temporada 1');
  html += `<div class="bz-grilla bz-grilla-pase">${tarjeta({
    arte: `<img class="bz-sobre" src="${RAIZ}pase/sobre_pase_t1.webp" alt="" />`, cantidad: 'PREMIUM', nombre: 'Pase Premium', precio: usd(12), cinta: '60 niveles',
    destacada: true, accion: 'data-bz-pase', ayuda: 'La línea Premium suma más oro, Lunas, Sobres Pase y cartas Épicas y Legendarias.',
  })}<div class="bz-info"><ul>
      <li>60 niveles con una línea <b>Gratis</b> y una <b>Premium</b> que avanzan juntas.</li>
      <li>Premium: más oro, Monedas Luna, Sobres Pase Temporada 1 y cartas Épicas y Legendarias.</li>
      <li>Recompensa final del nivel 60: <b>10 Monedas Luna</b>.</li>
      <li>Si lo activás tarde, igual reclamás todo lo Premium de los niveles que ya alcanzaste.</li>
    </ul></div></div>`;

  if (cofres?.tienda?.activo) {
    html += titulo('LLAVES DE COFRE', 'prueba privada');
    html += `<div class="bz-grilla">${tarjeta({
      arte: `<img class="bz-sobre" src="${RAIZ}cofres/llave.webp" alt="" />`, cantidad: '×5', nombre: cofres.tienda.nombre, precio: usd(cofres.tienda.precio),
      cinta: 'Solo vos', destacada: false, accion: 'data-bz-llaves', ayuda: `Tenés ${cofres.llaves} llaves.`,
    })}</div>`;
  }
  el.querySelector('[data-bz-cuerpo]').innerHTML = html;
  if (location.hash === '#presagio') setTimeout(() => el.querySelector('#presagio')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);

  const terminos = el.querySelector('[data-bz-terminos]');
  el.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button.bz-tarjeta');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-bz-juego')) { location.href = '/tcg/'; return; }
    if (b.hasAttribute('data-bz-caja-presagio') || b.hasAttribute('data-bz-sobre-presagio')) {
      if (!verPresagio) return;
      if (!s) { aviso('Entrá con Discord para comprar: los sobres quedan guardados en tu cuenta.', 'error'); return; }
      const caja = b.hasAttribute('data-bz-caja-presagio');
      const texto = caja ? '¿Comprar la CAJA DEL PRESAGIO por 250 Lunas? (10 Sobres Presagio Diurno, 2 Legendarias y 1 Shiny aseguradas)'
        : '¿Comprar 1 Sobre Presagio Diurno por 345 de oro?';
      if (!window.confirm(texto)) return;
      b.disabled = true;
      aviso('Confirmando con el servidor…');
      const ref = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      const { data, error } = caja
        ? await db.rpc('mp_comprar_caja_presagio', { p_referencia: ref })
        : await db.rpc('oro_comprar_sobres', { p_sobre: 'sobre_presagio_diurno', p_cantidad: 1, p_referencia: ref });
      b.disabled = false;
      if (error) {
        const m = String(error.message || '');
        aviso(/saldo_insuficiente|insuficiente|alcanza/i.test(m) ? (caja ? 'No te alcanzan las Lunas.' : 'No te alcanza el oro.') : m || 'No se pudo comprar.', 'error');
        return;
      }
      if (caja && data?.saldo !== undefined) {
        saldo = data.saldo;
        const sal = cuenta.querySelector('.bz-saldo');
        if (sal) sal.innerHTML = `${LUNA}${numero(saldo)}`;
      }
      aviso(caja ? '¡Listo! +10 Sobres Presagio Diurno en tu cuenta. Abrilos en el juego: las 2 Legendarias y la Shiny salen al abrirlos.'
        : `¡Listo! +1 Sobre Presagio Diurno en tu cuenta.${data?.oro !== undefined ? ` Te quedan ${numero(data.oro)} de oro.` : ''}`, 'ok');
      return;
    }
    if (b.hasAttribute('data-bz-pase')) { location.href = PAGINA_PASE; return; }
    if (b.hasAttribute('data-bz-llaves')) { location.href = PAGINA_LLAVES; return; }
    const paquete = b.getAttribute('data-bz-comprar');
    if (!paquete) return;
    if (!s) { aviso('Entrá con Discord para comprar: tus Lunas quedan guardadas en tu cuenta.', 'error'); return; }
    if (!terminos.checked) {
      aviso('Para comprar tenés que aceptar los Términos y condiciones (abajo).', 'error');
      terminos.closest('label').classList.add('resaltar');
      terminos.closest('label').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    b.disabled = true;
    aviso('Abriendo PayPal…');
    try {
      const r = await servidor('luna-crear-orden', { paquete, acepta_terminos: true, terminos_version: TERMINOS_VERSION });
      if (!r?.url_pago) throw new Error('PayPal no devolvió el enlace de pago.');
      location.href = r.url_pago;
    } catch (e) {
      aviso(e.message, 'error');
      b.disabled = false;
    }
  });
  terminos.addEventListener('change', () => terminos.closest('label').classList.remove('resaltar'));
}
