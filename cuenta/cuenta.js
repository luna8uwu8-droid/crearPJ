// Mi cuenta + Tienda VIP.
import { configurado, db, escapar, numero, fecha, TIPOS, sesion, entrarConDiscord, salir, servidor, esAdmin, sincronizarDiscord } from './luna-comun.js';

const $ = (id) => document.getElementById(id);
const mostrar = (id, si = true) => $(id).classList.toggle('luna-oculto', !si);

function aviso(texto, tono = '') {
  const el = $('aviso');
  el.textContent = texto;
  el.className = `luna-aviso ${tono}`;
  mostrar('aviso', Boolean(texto));
  if (texto) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function cargarSaldo(usuarioId) {
  const { data } = await db.from('saldos_luna').select('saldo').eq('usuario', usuarioId).maybeSingle();
  $('saldo').textContent = numero(data?.saldo ?? 0);
}

async function cargarHistorial(usuarioId) {
  const { data, error } = await db
    .from('movimientos_luna')
    .select('cantidad, saldo_resultante, tipo, detalle, creado')
    .eq('usuario', usuarioId)
    .order('creado', { ascending: false })
    .limit(50);
  const cuerpo = $('movimientos');
  if (error) {
    cuerpo.innerHTML = '<tr><td colspan="4">No se pudo cargar el historial.</td></tr>';
    return;
  }
  if (!data.length) {
    cuerpo.innerHTML = '<tr><td colspan="4" class="luna-cargando">Todavía no hay movimientos.</td></tr>';
    return;
  }
  cuerpo.innerHTML = data.map((m) => `
    <tr>
      <td>${escapar(fecha(m.creado))}</td>
      <td>${escapar(TIPOS[m.tipo] ?? m.tipo)}${m.detalle ? `<br><small style="color: var(--soft)">${escapar(m.detalle)}</small>` : ''}</td>
      <td class="num ${m.cantidad > 0 ? 'mas' : 'menos'}">${m.cantidad > 0 ? '+' : ''}${numero(m.cantidad)}</td>
      <td class="num">${numero(m.saldo_resultante)}</td>
    </tr>
  `).join('');
}

// Etiquetas de los paquetes (vienen del servidor) → estilo de la cinta.
const CINTAS = { 'Nuevo': 'nuevo', 'Prueba': 'entrada', 'Para empezar': 'entrada', 'Popular': 'popular', 'Más popular': 'recomendado', 'Recomendado': 'recomendado', 'Mejor ahorro': 'ahorro', 'Premium': 'premium' };

function textoSobres(lunas) {
  const sobres = Math.floor(lunas / LUNAS_POR_SOBRE);
  const sobra = lunas % LUNAS_POR_SOBRE;
  if (sobres === 0) return `Te faltan ${LUNAS_POR_SOBRE - lunas} para tu primer sobre`;
  return `Alcanza para <b>${numero(sobres)} sobre${sobres === 1 ? '' : 's'}</b>${sobra ? ` · sobran ${numero(sobra)}` : ''}`;
}

async function cargarPaquetes() {
  const { data, error } = await db
    .from('paquetes_luna')
    .select('id, nombre, lunas, lunas_base, regalo, etiqueta, precio, moneda, imagen')
    .eq('activo', true)
    .is('producto', null)   // los productos (p. ej. el Pase de Batalla) se venden en su propia página
    .order('orden');
  const caja = $('paquetes');
  if (error) {
    caja.innerHTML = '<p>No se pudo cargar la tienda.</p>';
    return;
  }
  if (!data.length) {
    caja.innerHTML = '<p class="luna-cargando">La tienda abre pronto.</p>';
    return;
  }
  // Ahorro de cada paquete frente al básico (el de precio por Luna más alto).
  const precioBase = Math.max(...data.map((p) => Number(p.precio) / Number(p.lunas)));
  caja.innerHTML = data.map((p) => {
    const cinta = CINTAS[p.etiqueta] ?? '';
    const ahorro = Math.round((1 - (Number(p.precio) / Number(p.lunas)) / precioBase) * 100);
    const regalo = Number(p.regalo) || 0;
    return `
    <div class="luna-paquete ${cinta ? `cinta-${cinta}` : ''} ${p.imagen ? 'con-imagen' : ''}">
      ${p.etiqueta ? `<div class="luna-cinta">${escapar(p.etiqueta === 'Nuevo' ? 'Nuevo paquete' : p.etiqueta)}</div>` : ''}
      ${p.nombre ? `<div class="nombre-paquete">${escapar(p.nombre)}</div>` : ''}
      ${p.imagen && /^[a-z0-9_\/.-]+$/i.test(p.imagen)
        ? `<img class="ilustracion" src="./${escapar(p.imagen)}" alt="${escapar(p.nombre ?? '')}" />`
        : '<img src="./moneda_luna.png" alt="" />'}
      <div class="lunas">${numero(p.lunas)}</div>
      <div style="color: var(--muted); font-size: 0.8rem">Lunas en total</div>
      ${regalo > 0 ? `<div class="regalo">${numero(p.lunas_base ?? p.lunas - regalo)} + <b>${numero(regalo)} de regalo</b></div>` : ''}
      <div class="ahorro ${ahorro > 0 ? '' : 'sin-ahorro'}">${ahorro > 0 ? `${ahorro} % más barato` : 'Precio base'}</div>
      <div class="alcanza">${textoSobres(Number(p.lunas))}</div>
      <div class="precio">US$ ${Number(p.precio).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <button class="action-btn" type="button" data-comprar="${escapar(p.id)}">Comprar</button>
    </div>
  `;
  }).join('');
  actualizarBotonesCompra();
}

const TERMINOS_VERSION = '2026-12-05';
// Precio de referencia del sobre en el juego (solo para mostrar; el cobro lo valida el servidor).
const LUNAS_POR_SOBRE = 22;

function terminosAceptados() {
  return $('acepto-terminos').checked;
}

function actualizarBotonesCompra() {
  document.querySelectorAll('[data-comprar]').forEach((b) => {
    b.classList.toggle('sin-terminos', !terminosAceptados());
    b.title = terminosAceptados() ? '' : 'Primero aceptá los términos y condiciones';
  });
}

async function comprar(paquete, boton) {
  if (!terminosAceptados()) {
    aviso('Para comprar tenés que aceptar los Términos y condiciones de las Monedas Luna.', 'error');
    $('acepto-terminos').closest('label').classList.add('resaltar');
    return;
  }
  boton.disabled = true;
  boton.textContent = 'Abriendo PayPal…';
  try {
    const r = await servidor('luna-crear-orden', { paquete, acepta_terminos: true, terminos_version: TERMINOS_VERSION });
    if (!r?.url_pago) throw new Error('PayPal no devolvió el enlace de pago.');
    location.href = r.url_pago;
  } catch (e) {
    aviso(e.message, 'error');
    boton.disabled = false;
    boton.textContent = 'Comprar';
  }
}

// Al volver de PayPal: ?luna=volver&token=<ID DE ORDEN>&PayerID=...
async function procesarVuelta(usuarioId) {
  const params = new URLSearchParams(location.search);
  const estado = params.get('luna');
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
      aviso('PayPal retuvo el pago para revisarlo. Las Lunas se suman solas cuando lo apruebe; si no ves el cambio, volvé a entrar a Mi cuenta más tarde.');
    } else {
      aviso(`¡Pago confirmado! Tu saldo ahora es de ${numero(r.saldo)} Lunas.`, 'ok');
    }
  } catch (e) {
    aviso(e.message, 'error');
  }
  await cargarSaldo(usuarioId);
  await cargarHistorial(usuarioId);
}


// Compras que quedaron pendientes (PayPal las retuvo o el jugador cerró la
// ventana antes de volver): se le pregunta al servidor si ya se completaron.
// El servidor solo acredita si PayPal confirma; esto no suma nada por sí solo.
async function revisarPendientes(usuarioId) {
  const desde = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  const { data } = await db
    .from('ordenes_paypal')
    .select('paypal_order_id')
    .eq('usuario', usuarioId)
    .eq('estado', 'creada')
    .not('paypal_order_id', 'is', null)
    .gte('creado', desde)
    .limit(10);
  let acreditadas = 0;
  for (const orden of data ?? []) {
    try {
      const r = await servidor('luna-capturar-orden', { paypal_order_id: orden.paypal_order_id });
      if (r?.estado === 'acreditada') acreditadas += 1;
    } catch { /* sin aprobar o abandonada: se ignora */ }
  }
  if (acreditadas) {
    aviso(`¡PayPal confirmó ${acreditadas === 1 ? 'un pago pendiente' : `${acreditadas} pagos pendientes`}! Ya tenés tus Lunas.`, 'ok');
    await cargarSaldo(usuarioId);
    await cargarHistorial(usuarioId);
  }
}

// Si se llegó desde el juego, después del login se vuelve a la página del juego.
// Solo se aceptan rutas de este mismo sitio ("/algo/"), nunca otro dominio.
const volverParam = new URLSearchParams(location.search).get('volver') ?? '';
const volverRuta = volverParam === 'tcg' ? '/tcg/'
  : (/^\/[A-Za-z0-9_\-\/]*$/.test(volverParam) && !volverParam.startsWith('//') ? volverParam : '');
const volverAlJuego = volverRuta !== '';

async function iniciar() {
  if (!configurado) {
    aviso('La cuenta de Maledicta TCG todavía no está habilitada.');
    return;
  }

  $('btn-entrar').addEventListener('click', () =>
    entrarConDiscord(volverAlJuego ? `${location.origin}${location.pathname}?volver=${encodeURIComponent(volverRuta)}` : undefined));
  $('btn-salir').addEventListener('click', () => salir());
  $('acepto-terminos').addEventListener('change', () => {
    $('acepto-terminos').closest('label').classList.remove('resaltar');
    actualizarBotonesCompra();
  });
  $('paquetes').addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-comprar]');
    if (boton) comprar(boton.dataset.comprar, boton);
  });

  const s = await sesion();
  if (!s) {
    mostrar('panel-entrar');
    if (new URLSearchParams(location.search).get('luna')) {
      aviso('Iniciá sesión con el mismo Discord con el que compraste para confirmar el pago.');
    }
    return;
  }

  if (volverAlJuego) {
    aviso('¡Sesión iniciada! Volviendo al juego…', 'ok');
    await sincronizarDiscord(s);
    location.replace(volverRuta);
    return;
  }

  const u = s.user;
  const meta = u.user_metadata ?? {};
  $('nombre').textContent = meta.full_name || meta.name || 'Jugador';
  $('sub').textContent = 'Conectado con Discord';
  if (meta.avatar_url) $('avatar').src = meta.avatar_url;
  else $('avatar').classList.add('luna-oculto');

  ['panel-cuenta', 'panel-tienda', 'panel-usar', 'panel-historial'].forEach((id) => mostrar(id));

  await Promise.all([cargarSaldo(u.id), cargarHistorial(u.id), cargarPaquetes()]);
  await procesarVuelta(u.id);
  await revisarPendientes(u.id);
  const discord = await sincronizarDiscord(s);
  if (discord?.unido) aviso('¡Bienvenido! Te sumamos al servidor de Discord de Maledicta con el rol TCG adict.', 'ok');
  else if (discord && discord.rol === false) $('sub').textContent = 'Conectado con Discord · entrá al servidor de Maledicta para recibir tu rol';
  if (await esAdmin()) mostrar('link-admin');
}

iniciar();
