// Maledicta · "Alimentar Servidor": donaciones con PayPal, Muro de Mecenas (sin montos)
// y herramientas de rol para donantes. Todo lo importante lo valida el servidor:
// la donación se acredita SOLO cuando PayPal confirma el cobro (luna-capturar-orden),
// y las herramientas son funciones de la base que exigen haber donado.

import { renderHoguera, syncHoguera, celebrarPropia } from './hoguera.js?v=20261213c';

const SITIO = 'https://maledicta.com.ar/';
const MONTOS = [2, 5, 10, 20, 50];
const TERMINOS_DONACION = 'donacion-1';
const CARACTERISTICAS = ['Fuerza', 'Destreza', 'Constitución', 'Inteligencia', 'Sabiduría', 'Carisma'];
const RAZAS = ['Humanos', 'Enanos', 'Elfos', 'Dracónidos', 'Cambiapieles / Yokai', 'Celestiales', 'Elementales',
  'Semi-Gigantes', 'Serpentinos', 'Cirrus', 'Vampiros', 'Licántropos'];
const TIPOS_TIRADA = { habilidad: 'Habilidad', ataque: 'Ataque', salvacion: 'Salvación' };
const RESULTADOS = {
  critico: '¡20 natural! Éxito crítico', pifia: '1 natural: pifia', exito: 'Éxito', fallo: 'Fallo', sin_cd: 'Tirada sin CD'
};

// Al volver de PayPal o de Discord, la web abre esta sección (antes de que la app elija ruta).
const params = new URLSearchParams(location.search);
const retornoDonacion = params.get('donacion');
const tokenPaypal = params.get('token');
if (retornoDonacion || params.has('alimentar')) {
  history.replaceState(null, '', location.pathname + location.search + '#alimentar');
}

let lc = null;            // cuenta/luna-comun.js (Supabase), se carga recién al abrir la sección
let abierto = false;
let cargando = false;
let sesion = null;
let estado = null;        // donante_estado()
let ranking = [];
let aviso = null;         // { texto, ok }
let monto = 5;
let otro = false;          // eligió "Otro monto"
let montoOtro = '';
const DON_MIN = 1, DON_MAX = 500;   // mismo límite que valida el servidor (luna-crear-orden)
let acepta = false;
let visible = true;
let herramienta = 'dados';
let resultado = null;     // último resultado de una herramienta
let verificado = null;
let ocupado = false;
let poll = null;
let retornoHecho = false;
let medio = 'paypal';      // 'paypal' | 'mp' (Mercado Pago vía Cafecito, Argentina)
let cot = null;           // { cotizacion, precio_cafecito, disponible, t } (la da el servidor)
let cotPedida = 0;
let cafe = null;          // orden de Cafecito pendiente { orden, codigo, cafecitos, monto_ars, url, ... }
let verificando = false;
let pollCafe = null;
let cafeError = '';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const iniciales = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

export const renderAlimentarSection = () => `
  <div class="section-intro">
    <p class="eyebrow">SOSTENÉ MALEDICTA</p>
    <h2>Alimentar Servidor</h2>
    <p class="section-subtitle">El servidor vive gracias a su comunidad. Cada donación paga horas de máquina, copias de seguridad y nuevas herramientas para el rol.</p>
  </div>
  <section class="alim" aria-label="Alimentar Servidor">
    ${renderHoguera()}
    <div class="alim-aviso" id="al-aviso" role="status"></div>
    <div class="alim-grid">
      <div class="alim-col">
        <article class="alim-card alim-donar" id="al-donar"><p class="alim-muted">Cargando…</p></article>
        <article class="alim-card alim-tools" id="al-tools"></article>
      </div>
      <aside class="alim-card alim-muro" aria-labelledby="al-muro-t">
        <div class="alim-muro-head">
          <span class="alim-llama" aria-hidden="true"></span>
          <div><h3 id="al-muro-t">Muro de Mecenas</h3><p>Quienes mantienen encendida la hoguera. Nunca mostramos cuánto donó cada uno.</p></div>
        </div>
        <ol class="alim-lista" id="al-muro"><li class="alim-muted">Cargando…</li></ol>
      </aside>
    </div>
    <article class="alim-card alim-verif">
      <h3>Verificar una tirada</h3>
      <p class="alim-muted">Cualquiera puede comprobar una tirada del Oráculo con su código: así nadie inventa resultados en el rol.</p>
      <form class="alim-fila" data-al-form="verificar">
        <input id="al-codigo" maxlength="6" placeholder="Código (ej. 7A3F2C)" autocomplete="off" aria-label="Código de la tirada">
        <button class="secondary-btn" type="submit">Verificar</button>
      </form>
      <div id="al-verif"></div>
    </article>
  </section>
`;

async function cargarLib() {
  if (!lc) lc = await import('../cuenta/luna-comun.js');
  return lc;
}

async function refrescar() {
  if (cargando) return;
  cargando = true;
  try {
    const l = await cargarLib();
    sesion = await l.sesion();
    const [r, e] = await Promise.all([
      l.db.rpc('donantes_ranking'),
      sesion ? l.db.rpc('donante_estado') : Promise.resolve({ data: null })
    ]);
    ranking = Array.isArray(r.data) ? r.data : [];
    estado = e.data ?? null;
    if (estado && typeof estado.visible === 'boolean') visible = estado.visible;
  } catch (err) {
    aviso = { texto: 'No se pudo conectar con el servidor. Reintentá en un momento.', ok: false };
  } finally {
    cargando = false;
  }
  dibujar();
}

async function procesarRetorno() {
  if (retornoHecho || !retornoDonacion) return;
  retornoHecho = true;
  const limpiar = () => history.replaceState(null, '', location.pathname + '#alimentar');
  if (retornoDonacion === 'cancelado') {
    aviso = { texto: 'Cancelaste la donación en PayPal. No se cobró nada.', ok: false };
    limpiar();
    return;
  }
  if (!tokenPaypal) { limpiar(); return; }
  aviso = { texto: 'Confirmando tu donación con PayPal…', ok: true };
  dibujar();
  try {
    const l = await cargarLib();
    const r = await l.servidor('luna-capturar-orden', { paypal_order_id: tokenPaypal });
    if (r?.estado === 'pendiente') {
      aviso = { texto: 'PayPal está revisando el pago. Cuando lo libere, tu nombre aparece en el Muro de Mecenas.', ok: true };
    } else {
      aviso = { texto: '¡Gracias por alimentar el servidor! Tu leño ya arde en la hoguera, tu nombre brilla en el Muro de Mecenas y se desbloquearon las herramientas.', ok: true, fiesta: true };
      celebrarPropia();
    }
  } catch (err) {
    aviso = { texto: err.message || 'No se pudo confirmar la donación.', ok: false };
  }
  limpiar();
}

function dibujarAviso() {
  const el = $('al-aviso');
  if (!el) return;
  el.className = `alim-aviso${aviso ? (aviso.ok ? ' ok' : ' mal') : ''}${aviso?.fiesta ? ' fiesta' : ''}`;
  el.textContent = aviso?.texto ?? '';
}

function dibujarDonar() {
  const el = $('al-donar');
  if (!el) return;
  const donante = estado?.donante;
  const cabeza = `
    <h3>Encendé la hoguera</h3>
    <p class="alim-muted">Donación voluntaria con PayPal o Mercado Pago. No da Lunas ni ventajas en el juego: es un gracias para que Maledicta siga en pie.</p>`;
  if (!sesion) {
    el.innerHTML = `${cabeza}
      <p>Para que tu nombre aparezca en el Muro de Mecenas, entrá con tu cuenta de Discord.</p>
      <button class="action-btn" type="button" data-al="entrar">Entrar con Discord</button>`;
    return;
  }
  if (medio === 'mp' && cafe) { el.innerHTML = cabeza + dibujarCafe(); return; }
  const esMp = medio === 'mp';
  el.innerHTML = `${cabeza}
    <div class="alim-medios" role="tablist" aria-label="Medio de pago">
      <button type="button" role="tab" aria-selected="${!esMp}" class="${!esMp ? 'on' : ''}" data-al-medio="paypal">PayPal <small>Internacional · USD</small></button>
      <button type="button" role="tab" aria-selected="${esMp}" class="${esMp ? 'on' : ''}" data-al-medio="mp">Mercado Pago <small>Argentina · pesos</small></button>
    </div>
    ${donante ? `<p class="alim-sello">Sos Mecenas de Maledicta${estado?.posicion ? ` · puesto #${estado.posicion} en el muro` : ''}. ¡Gracias!</p>` : ''}
    <div class="alim-montos" role="radiogroup" aria-label="Monto de la donación">
      ${MONTOS.map((m) => `<button type="button" role="radio" aria-checked="${!otro && Number(monto) === m}" class="alim-monto${!otro && Number(monto) === m ? ' on' : ''}" data-al-monto="${m}">${m} USD</button>`).join('')}
      <button type="button" role="radio" aria-checked="${otro}" class="alim-monto${otro ? ' on' : ''}" data-al-monto="otro">Otro monto</button>
    </div>
    ${otro ? `<label class="alim-otro">Escribí el monto (de ${DON_MIN} a ${DON_MAX} USD)
      <span><input id="al-monto" type="text" value="${esc(montoOtro)}" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="Ej.: 15"> USD</span>
    </label>
    <p class="alim-error" id="al-monto-error" role="alert"></p>` : ''}
    ${esMp ? `<p class="alim-ars" id="al-ars" aria-live="polite">${textoArs()}</p>` : ''}
    <label class="alim-check"><input type="checkbox" id="al-acepta" ${acepta ? 'checked' : ''}>
      <span>Entiendo que es una donación voluntaria para mantener el servidor, que no da ventajas en el juego y que no se devuelve salvo error de cobro.</span></label>
    <label class="alim-check"><input type="checkbox" id="al-visible" ${visible ? 'checked' : ''}>
      <span>Mostrar mi nombre en el Muro de Mecenas.</span></label>
    <button class="action-btn alim-boton" type="button" data-al="donar" id="al-boton-donar" ${ocupado ? 'disabled' : ''}>${ocupado ? (esMp ? 'Preparando…' : 'Abriendo PayPal…') : (esMp ? 'Donar con Mercado Pago' : 'Donar con PayPal')}</button>
    <p class="alim-error" id="al-donar-error" role="alert"></p>
    <p class="alim-pie">${esMp
      ? 'El cobro lo hace Mercado Pago a través de Cafecito, en pesos argentinos. Tu donación se confirma recién cuando nuestro servidor comprueba que el pago se completó.'
      : 'El cobro lo hace PayPal. Tu donación se confirma recién cuando PayPal avisa que el pago se completó.'}</p>`;
  if (esMp) pedirCotizacion();
  if (otro) revisarMonto(String(montoOtro).trim() !== '');
}

const pesos = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('es-AR');

/** Equivalente en pesos del monto elegido, con el dólar blue del momento (lo informa el servidor). */
function textoArs() {
  if (!cot) return 'Calculando el equivalente en pesos con el dólar blue…';
  if (cot.error) return esc(cot.error);
  if (cot.disponible === false) return 'Las donaciones con Mercado Pago están en pausa por el momento. Podés donar con PayPal.';
  const { m } = montoElegido();
  const base = `Dólar blue hoy: ${pesos(cot.cotizacion)}`;
  if (!m) return base;
  const ars = m * cot.cotizacion;
  const n = Math.max(1, Math.ceil(ars / cot.precio_cafecito));
  return `${m} USD ≈ <b>ARS ${pesos(ars)}</b> · ${base}<br><span>Se paga como ${n} cafecito${n === 1 ? '' : 's'} de ${pesos(cot.precio_cafecito)} = <b>ARS ${pesos(n * cot.precio_cafecito)}</b></span>`;
}

function refrescarArs() {
  const el = $('al-ars');
  if (el) el.innerHTML = textoArs();
}

async function pedirCotizacion(forzar = false) {
  if (!forzar && (Date.now() - cotPedida < 60000)) return;
  cotPedida = Date.now();
  try {
    const l = await cargarLib();
    const r = await l.servidor('donacion-cafecito', { accion: 'cotizar' });
    cot = { cotizacion: Number(r.cotizacion), precio_cafecito: Number(r.precio_cafecito), disponible: r.disponible !== false, t: Date.now() };
  } catch (err) {
    cot = { error: err.message || 'No se pudo obtener la cotización del dólar. Probá en un momento.' };
    cotPedida = Date.now() - 45000;
  }
  refrescarArs();
}

function dibujarCafe() {
  const c = cafe;
  return `
    <div class="alim-cafe">
      <p class="alim-sello">Donación de ${esc(c.monto_usd)} USD · ${c.cafecitos} cafecito${c.cafecitos === 1 ? '' : 's'} = ARS ${pesos(c.monto_ars)}</p>
      <ol class="alim-pasos">
        <li><strong>Copiá tu código</strong>
          <span class="alim-cod">${esc(c.codigo)} <button type="button" class="ghost-btn" data-al-copiar="${esc(c.codigo)}">Copiar</button></span></li>
        <li><strong>Pagá con Mercado Pago</strong>
          <span>En la página de pago elegí <b>${c.cafecitos} cafecito${c.cafecitos === 1 ? '' : 's'}</b> y pegá el código <b>${esc(c.codigo)}</b> en el mensaje. No marques el mensaje como privado.</span>
          <button class="action-btn alim-boton" type="button" data-al="cafe-abrir">Ir a pagar con Mercado Pago</button></li>
        <li><strong>Listo</strong>
          <span>Cuando el pago se complete lo detectamos solos: tu nombre aparece en el Muro de Mecenas y se desbloquean las herramientas.</span></li>
      </ol>
      <p class="alim-estado" role="status">${verificando ? 'Buscando tu pago…' : 'Esperando la confirmación del pago. Revisamos cada 20 segundos.'}</p>
      ${cafeError ? `<p class="alim-error" role="alert">${esc(cafeError)}</p>` : ''}
      <div class="alim-fila">
        <button class="secondary-btn" type="button" data-al="cafe-verificar" ${verificando ? 'disabled' : ''}>Ya pagué, verificar ahora</button>
        <button class="ghost-btn" type="button" data-al="cafe-otra">Volver</button>
      </div>
      <p class="alim-pie">El código vale 48 horas. Si el pago no aparece, escribinos en Discord con tu código.</p>
    </div>`;
}

function seguirCafe() {
  if (pollCafe || !cafe) return;
  pollCafe = setInterval(() => { if (!document.hidden && abierto) verificarCafe(); }, 20000);
}
function pararCafe() { if (pollCafe) { clearInterval(pollCafe); pollCafe = null; } }

async function verificarCafe(manual = false) {
  if (verificando || !cafe) return;
  verificando = true;
  if (manual) { cafeError = ''; dibujarDonar(); }
  try {
    const l = await cargarLib();
    const r = await l.servidor('donacion-cafecito', { accion: 'verificar' });
    cafeError = '';
    if (r?.confirmadas > 0) {
      const sigue = (r.pendientes || []).find((p) => p.id === cafe.orden);
      if (!sigue) {
        cafe = null;
        pararCafe();
        aviso = { texto: '¡Gracias por alimentar el servidor! Tu leño ya arde en la hoguera, tu nombre brilla en el Muro de Mecenas y se desbloquearon las herramientas.', ok: true, fiesta: true };
        celebrarPropia();
        verificando = false;
        refrescar();
        return;
      }
    }
    if (!(r?.pendientes || []).some((p) => p.id === cafe.orden)) { cafe = null; pararCafe(); }
    else if (manual) cafeError = 'Todavía no vemos tu pago en Cafecito. Si ya pagaste, puede tardar unos minutos.';
  } catch (err) {
    if (manual) cafeError = err.message || 'No se pudo verificar ahora. Probá en un momento.';
  } finally {
    verificando = false;
    dibujarDonar();
  }
}

async function retomarCafe() {
  if (!sesion || cafe) return;
  try {
    const l = await cargarLib();
    const r = await l.servidor('donacion-cafecito', { accion: 'pendientes' });
    const p = (r?.pendientes || [])[0];
    if (p && !cafe) {
      cafe = { orden: p.id, codigo: p.codigo, monto_usd: p.monto_usd, cafecitos: p.cafecitos, monto_ars: p.monto_ars, url: null };
      medio = 'mp';
      dibujarDonar();
      seguirCafe();
      verificarCafe();
    }
  } catch { /* sin pendientes */ }
}

async function abrirCafe() {
  if (!cafe) return;
  if (!cafe.url) {   // al retomar no tenemos el enlace: se lo pedimos al servidor sin crear otra orden
    try {
      const l = await cargarLib();
      const r = await l.servidor('donacion-cafecito', { accion: 'enlace' });
      cafe.url = r?.url || null;
    } catch (err) { cafeError = err.message || 'No se pudo abrir la página de pago.'; dibujarDonar(); return; }
  }
  if (cafe.url) window.open(cafe.url, '_blank', 'noopener');
}

function dibujarMuro() {
  const el = $('al-muro');
  if (!el) return;
  if (!ranking.length) {
    el.innerHTML = '<li class="alim-vacio">Todavía no hay mecenas. ¡El primer nombre en el muro puede ser el tuyo!</li>';
    return;
  }
  el.innerHTML = ranking.map((d) => `
    <li class="alim-donante${d.mecenas ? ' top top' + d.pos : ''}">
      <span class="alim-pos">${d.pos <= 3 ? ['', 'I', 'II', 'III'][d.pos] : '#' + d.pos}</span>
      <span class="alim-av">${esc(iniciales(d.nombre))}${d.avatar && /^https:\/\//.test(d.avatar) ? `<img src="${esc(d.avatar)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>
      <span class="alim-dt">
        <strong>${esc(d.nombre)}${d.mecenas ? ' <em>Mecenas</em>' : ''}</strong>
        <small>${esc(d.gracias)}</small>
        <small class="alim-desde">Alimenta el servidor desde ${esc(d.desde)}</small>
      </span>
    </li>`).join('');
}

function formTirada() {
  return `
    <form class="alim-tool" data-al-form="dados">
      <div class="alim-campos">
        <label>Tirada<select id="al-tipo">${Object.entries(TIPOS_TIRADA).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <label>Característica<select id="al-car">${CARACTERISTICAS.map((c) => `<option>${c}</option>`).join('')}</select></label>
        <label>Modificador<input id="al-mod" type="number" min="-10" max="20" value="0"></label>
        <label>Modo<select id="al-modo"><option value="normal">Normal</option><option value="ventaja">Ventaja</option><option value="desventaja">Desventaja</option></select></label>
        <label>CD (opcional)<input id="al-cd" type="number" min="1" max="40" placeholder="—"></label>
        <label class="ancho">Nota<input id="al-nota" maxlength="80" placeholder="Ej.: persuadir al guardia de la puerta"></label>
      </div>
      <button class="action-btn" type="submit" ${ocupado ? 'disabled' : ''}>Lanzar d20</button>
    </form>`;
}

function mostrarResultado() {
  if (!resultado) return '';
  const r = resultado;
  if (r.tipo_h === 'dados') {
    const clase = r.resultado === 'critico' || r.resultado === 'exito' ? 'ok' : r.resultado === 'sin_cd' ? '' : 'mal';
    return `<div class="alim-res dado ${clase}">
      <div class="alim-d20" aria-hidden="true">${esc(r.dado)}</div>
      <div><strong>${esc(RESULTADOS[r.resultado] ?? r.resultado)}</strong>
        <p>${esc(TIPOS_TIRADA[r.tipo])} de ${esc(r.caracteristica)} · dados ${esc((r.dados || []).join(' y '))}${r.modo !== 'normal' ? ` (${esc(r.modo)})` : ''} ${r.mod >= 0 ? '+' : '−'} ${Math.abs(r.mod)} = <b>${esc(r.total)}</b>${r.cd ? ` contra CD ${esc(r.cd)}` : ''}</p>
        ${r.nota ? `<p class="alim-muted">${esc(r.nota)}</p>` : ''}
        <p class="alim-codigo">Código de verificación: <b>${esc(r.codigo)}</b> <button type="button" class="ghost-btn" data-al-copiar="${esc(r.codigo)}">Copiar</button></p></div></div>`;
  }
  if (r.tipo_h === 'nombres') {
    return `<div class="alim-res"><strong>Nombres para ${esc(r.raza)}</strong><ul class="alim-nombres">${(r.nombres || []).map((n) => `<li><button type="button" data-al-copiar="${esc(n)}" title="Copiar">${esc(n)}</button></li>`).join('')}</ul></div>`;
  }
  if (r.tipo_h === 'historia') {
    const filas = [['Origen', r.origen], ['Motivación', r.motivacion], ['Secreto', r.secreto], ['Vínculo', r.vinculo], ['Presagio', r.presagio]];
    return `<div class="alim-res"><dl class="alim-dl">${filas.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`;
  }
  if (r.tipo_h === 'encuentro') {
    return `<div class="alim-res"><dl class="alim-dl">
      <div><dt>Lugar</dt><dd>${esc(r.lugar)}</dd></div><div><dt>Suceso</dt><dd>${esc(r.suceso)}</dd></div>
      <div><dt>Complicación</dt><dd>${esc(r.complicacion)}</dd></div><div><dt>CD sugerida</dt><dd>${esc(r.cd_sugerida)}</dd></div></dl></div>`;
  }
  return '';
}

function dibujarTools() {
  const el = $('al-tools');
  if (!el) return;
  const desbloqueado = !!estado?.donante;
  const tabs = [['dados', 'Oráculo de dados'], ['nombres', 'Forja de nombres'], ['historia', 'Semilla de historia'], ['encuentro', 'Encuentro del Narrador']];
  let cuerpo = '';
  if (herramienta === 'dados') cuerpo = formTirada();
  else if (herramienta === 'nombres') cuerpo = `<form class="alim-tool" data-al-form="nombres"><div class="alim-campos">
      <label>Raza<select id="al-raza">${RAZAS.map((r) => `<option>${esc(r)}</option>`).join('')}</select></label>
      <label>Estilo<select id="al-sexo"><option value="cualquiera">Cualquiera</option><option value="femenino">Femenino</option><option value="masculino">Masculino</option></select></label>
    </div><button class="action-btn" type="submit" ${ocupado ? 'disabled' : ''}>Forjar nombres</button></form>`;
  else if (herramienta === 'historia') cuerpo = `<form class="alim-tool" data-al-form="historia"><div class="alim-campos">
      <label>Raza (opcional)<select id="al-raza-h"><option value="">—</option>${RAZAS.map((r) => `<option>${esc(r)}</option>`).join('')}</select></label>
    </div><button class="action-btn" type="submit" ${ocupado ? 'disabled' : ''}>Sembrar una historia</button></form>`;
  else cuerpo = `<form class="alim-tool" data-al-form="encuentro"><p class="alim-muted">Una escena lista para que el Narrador la juegue: lugar, suceso, complicación y una CD sugerida.</p>
    <button class="action-btn" type="submit" ${ocupado ? 'disabled' : ''}>Invocar un encuentro</button></form>`;
  el.innerHTML = `
    <div class="alim-tools-head"><h3>Herramientas del Mecenas</h3>
      <span class="alim-chip ${desbloqueado ? 'on' : ''}">${desbloqueado ? 'Desbloqueadas' : 'Se desbloquean al donar'}</span></div>
    <p class="alim-muted">Para el rol de Maledicta: dados con el sistema de Redux verificables, nombres por raza, ganchos de historia y escenas para el Narrador.</p>
    <div class="alim-tabs" role="tablist">${tabs.map(([k, v]) => `<button type="button" role="tab" aria-selected="${herramienta === k}" class="${herramienta === k ? 'on' : ''}" data-al-tab="${k}">${v}</button>`).join('')}</div>
    <div class="alim-tool-wrap${desbloqueado ? '' : ' bloq'}">
      ${cuerpo}
      ${desbloqueado ? mostrarResultado() : `<div class="alim-candado"><span aria-hidden="true">🔒</span><p>Cualquier donación desbloquea las cuatro herramientas para siempre.</p></div>`}
    </div>`;
}

function dibujarVerif() {
  const el = $('al-verif');
  if (!el) return;
  if (!verificado) { el.innerHTML = ''; return; }
  if (verificado.error) { el.innerHTML = `<p class="alim-mal">${esc(verificado.error)}</p>`; return; }
  const v = verificado;
  el.innerHTML = `<div class="alim-res dado"><div class="alim-d20" aria-hidden="true">${esc(v.dado)}</div><div>
    <strong>${esc(v.nombre)} · ${esc(RESULTADOS[v.resultado] ?? v.resultado)}</strong>
    <p>${esc(TIPOS_TIRADA[v.tipo] ?? v.tipo)} de ${esc(v.caracteristica)} · dados ${esc((v.dados || []).join(' y '))} ${v.mod >= 0 ? '+' : '−'} ${Math.abs(v.mod)} = <b>${esc(v.total)}</b>${v.cd ? ` contra CD ${esc(v.cd)}` : ''}</p>
    ${v.nota ? `<p class="alim-muted">${esc(v.nota)}</p>` : ''}
    <p class="alim-muted">Tirada ${esc(v.codigo)} · ${esc(new Date(v.fecha).toLocaleString('es-AR'))}</p></div></div>`;
}

function dibujar() {
  if (!abierto) return;
  dibujarAviso();
  dibujarDonar();
  dibujarMuro();
  dibujarTools();
  dibujarVerif();
}

async function usarHerramienta(tipo) {
  if (ocupado) return;
  ocupado = true;
  dibujarTools();
  try {
    const l = await cargarLib();
    let r;
    if (tipo === 'dados') {
      const cd = $('al-cd')?.value;
      r = await l.db.rpc('herramienta_dados', {
        p_tipo: $('al-tipo').value, p_caracteristica: $('al-car').value, p_mod: Number($('al-mod').value || 0),
        p_modo: $('al-modo').value, p_cd: cd ? Number(cd) : null, p_nota: $('al-nota').value
      });
    } else if (tipo === 'nombres') {
      r = await l.db.rpc('herramienta_nombres', { p_raza: $('al-raza').value, p_sexo: $('al-sexo').value });
    } else if (tipo === 'historia') {
      r = await l.db.rpc('herramienta_historia', { p_raza: $('al-raza-h').value });
    } else {
      r = await l.db.rpc('herramienta_encuentro');
    }
    if (r.error) throw new Error(r.error.message);
    resultado = { ...r.data, tipo_h: tipo };
  } catch (err) {
    aviso = { texto: err.message || 'No se pudo usar la herramienta.', ok: false };
    dibujarAviso();
  } finally {
    ocupado = false;
    dibujarTools();
  }
}

/** Monto elegido y, si no sirve, por qué (mismo límite que el servidor). */
function montoElegido() {
  if (!otro) return { m: Number(monto), error: '' };
  const texto = String(montoOtro ?? '').trim().replace(',', '.');
  if (!texto) return { m: null, error: 'Escribí cuánto querés donar.' };
  const m = Number(texto);
  if (!Number.isFinite(m)) return { m: null, error: 'Escribí solo números (por ejemplo 15 o 7.50).' };
  if (m < DON_MIN) return { m: null, error: `El mínimo es ${DON_MIN} USD.` };
  if (m > DON_MAX) return { m: null, error: `El máximo por donación es ${DON_MAX} USD.` };
  if (Math.round(m * 100) !== Math.round(m * 1000) / 10) return { m: null, error: 'Usá como mucho 2 decimales (por ejemplo 7.50).' };
  return { m: Math.round(m * 100) / 100, error: '' };
}

/** Actualiza el mensaje del monto y el botón sin redibujar (no se pierde lo que se está escribiendo). */
function revisarMonto(mostrarError) {
  const { error } = montoElegido();
  const el = $('al-monto-error');
  if (el) el.textContent = mostrarError ? error : '';
  $('al-monto')?.setAttribute('aria-invalid', error ? 'true' : 'false');
  const boton = $('al-boton-donar');
  if (boton && !ocupado) boton.classList.toggle('apagado', !!error);
  return !error;
}

function errorDonar(texto) {
  const el = $('al-donar-error');
  if (el) el.textContent = texto;
}

async function donar() {
  const { m, error } = montoElegido();
  if (error) { revisarMonto(true); errorDonar(error); $('al-monto')?.focus(); return; }
  if (!$('al-acepta')?.checked) { errorDonar('Marcá que entendés las condiciones de la donación.'); return; }
  errorDonar('');
  ocupado = true;
  dibujarDonar();
  try {
    const l = await cargarLib();
    const quiereVisible = !!$('al-visible')?.checked;
    if (quiereVisible !== visible) { await l.db.rpc('donante_visible', { p_visible: quiereVisible }); visible = quiereVisible; }
    if (medio === 'mp') {
      const r = await l.servidor('donacion-cafecito', { accion: 'crear', monto: m, acepta_terminos: true, terminos_version: TERMINOS_DONACION });
      if (!r?.codigo) throw new Error('No se pudo preparar la donación.');
      cafe = { orden: r.orden, codigo: r.codigo, monto_usd: r.monto_usd, cafecitos: r.cafecitos, monto_ars: r.monto_ars, url: r.url };
      ocupado = false;
      cafeError = '';
      dibujarDonar();
      seguirCafe();
      return;
    }
    const r = await l.servidor('luna-crear-orden', { donacion: m, acepta_terminos: true, terminos_version: TERMINOS_DONACION });
    if (!r?.url_pago) throw new Error('PayPal no devolvió el enlace de pago.');
    location.href = r.url_pago;
  } catch (err) {
    ocupado = false;
    aviso = { texto: err.message || 'No se pudo iniciar la donación.', ok: false };
    dibujar();
    errorDonar(aviso.texto);
  }
}

let delegado = false;
function delegar() {
  if (delegado) return;
  delegado = true;
  document.addEventListener('click', async (ev) => {
    const t = ev.target.closest('[data-al],[data-al-monto],[data-al-tab],[data-al-copiar],[data-alh],[data-al-medio]');
    if (!t || !abierto) return;
    if (t.dataset.alh === 'leno') {
      const d = $('al-donar');
      d?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      d?.classList.add('alim-resalta');
      setTimeout(() => d?.classList.remove('alim-resalta'), 1600);
      return;
    }
    if (t.dataset.alMonto) {
      acepta = !!$('al-acepta')?.checked;
      visible = !!($('al-visible')?.checked ?? visible);
      if (t.dataset.alMonto === 'otro') {
        otro = true;
        dibujarDonar();
        const inp = $('al-monto');
        inp?.focus();
        revisarMonto(false);
      } else {
        otro = false;
        monto = Number(t.dataset.alMonto);
        dibujarDonar();
      }
      return;
    }
    if (t.dataset.alMedio) {
      acepta = !!$('al-acepta')?.checked;
      visible = !!($('al-visible')?.checked ?? visible);
      medio = t.dataset.alMedio === 'mp' ? 'mp' : 'paypal';
      dibujarDonar();
      return;
    }
    if (t.dataset.al === 'cafe-abrir') { abrirCafe(); return; }
    if (t.dataset.al === 'cafe-verificar') { verificarCafe(true); return; }
    if (t.dataset.al === 'cafe-otra') { cafe = null; pararCafe(); dibujarDonar(); return; }
    if (t.dataset.alTab) { herramienta = t.dataset.alTab; resultado = null; dibujarTools(); return; }
    if (t.dataset.alCopiar) {
      try { await navigator.clipboard.writeText(t.dataset.alCopiar); t.textContent = 'Copiado'; } catch { /* sin portapapeles */ }
      return;
    }
    if (t.dataset.al === 'entrar') { const l = await cargarLib(); l.entrarConDiscord(SITIO + '?alimentar=1'); }
    if (t.dataset.al === 'donar') donar();
  });
  document.addEventListener('input', (ev) => {
    if (!abierto || ev.target.id !== 'al-monto') return;
    montoOtro = ev.target.value;
    errorDonar('');
    revisarMonto(true);
    refrescarArs();
  });
  document.addEventListener('keydown', (ev) => {
    if (abierto && ev.target.id === 'al-monto' && ev.key === 'Enter') { ev.preventDefault(); donar(); }
  });
  document.addEventListener('change', (ev) => {
    if (!abierto) return;
    if (ev.target.id === 'al-acepta') acepta = ev.target.checked;
    if (ev.target.id === 'al-monto') { montoOtro = ev.target.value; revisarMonto(true); }
    if (ev.target.id === 'al-visible') {
      visible = ev.target.checked;
      if (sesion && estado) cargarLib().then((l) => l.db.rpc('donante_visible', { p_visible: visible })).then(() => refrescar());
    }
  });
  document.addEventListener('submit', async (ev) => {
    const f = ev.target.closest('[data-al-form]');
    if (!f || !abierto) return;
    ev.preventDefault();
    const tipo = f.dataset.alForm;
    if (tipo === 'verificar') {
      const codigo = ($('al-codigo')?.value || '').trim();
      if (!codigo) return;
      const l = await cargarLib();
      const r = await l.db.rpc('dados_verificar', { p_codigo: codigo });
      verificado = r.data ?? { error: 'No se pudo verificar.' };
      dibujarVerif();
      return;
    }
    usarHerramienta(tipo);
  });
}

export function syncAlimentar(isOpen) {
  if (!isOpen) {
    abierto = false;
    if (poll) { clearInterval(poll); poll = null; }
    pararCafe();
    syncHoguera(false);
    return;
  }
  const primeraVez = !abierto;
  abierto = true;
  delegar();
  dibujar();
  cargarLib().then((l) => { if (abierto) syncHoguera(true, l); }).catch(() => {});
  if (primeraVez) {
    procesarRetorno().finally(() => refrescar().then(retomarCafe));
    poll = setInterval(() => { if (!document.hidden) { refrescar(); if (medio === 'mp' && !cafe) pedirCotizacion(); } }, 60000);
  } else if (cafe) {
    seguirCafe();
  }
}
