// Panel GESTIÓN MONEDA LUNA. La página solo muestra datos; los permisos
// reales los controla el servidor (reglas de la base + luna-admin-ajustar).
import { configurado, db, escapar, numero, fecha, TIPOS, sesion, entrarConDiscord, servidor, esAdmin } from './luna-comun.js';

const $ = (id) => document.getElementById(id);
const mostrar = (id, si = true) => $(id).classList.toggle('luna-oculto', !si);
let seleccionado = null;
const nombres = new Map();

function aviso(texto, tono = '') {
  const el = $('aviso');
  el.textContent = texto;
  el.className = `luna-aviso ${tono}`;
  mostrar('aviso', Boolean(texto));
  if (texto) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

const ESTADOS = {
  creada: 'Sin pagar',
  completada: 'Pagada',
  fallida: 'Fallida',
  reembolsada: 'Reembolsada',
  reembolso_parcial: 'Reembolso parcial'
};

// Balance de Lunas: lo calcula el servidor (admin_lunas_resumen) sobre TODOS los
// saldos y movimientos, y comprueba que cuadren entre sí.
const ORDEN_BALANCE = ['compra_paypal', 'premio_pase', 'ajuste_admin', 'gasto', 'reembolso_paypal', 'intercambio'];
const firmado = (n) => `${n > 0 ? '+' : ''}${numero(n)}`;

async function cargarResumen() {
  const { data: r, error } = await db.rpc('admin_lunas_resumen');
  if (error || !r) {
    // Respaldo: suma simple de saldos (sin la comprobación del servidor).
    const { data } = await db.from('saldos_luna').select('saldo');
    const lista = data ?? [];
    $('total-circulacion').textContent = numero(lista.reduce((t, s) => t + Number(s.saldo), 0));
    $('total-jugadores').textContent = numero(lista.length);
    $('balance-lunas').innerHTML = `<small>No se pudo calcular el balance: ${escapar(error?.message ?? 'sin respuesta')}</small>`;
    return;
  }
  const circ = Number(r.circulacion);
  $('total-circulacion').textContent = numero(circ);
  $('total-jugadores').textContent = `${numero(r.con_saldo)} con saldo de ${numero(r.cuentas)}`;
  const tipos = r.por_tipo ?? {};
  const claves = [...ORDEN_BALANCE.filter((t) => tipos[t]), ...Object.keys(tipos).filter((t) => !ORDEN_BALANCE.includes(t))];
  const filas = claves.map((t) => {
    const x = tipos[t];
    const neto = Number(x.neto);
    const detalle = Number(x.entradas) && Number(x.salidas)
      ? `<small style="color: var(--soft)"> (${firmado(Number(x.entradas))} / ${firmado(Number(x.salidas))})</small>` : '';
    return `<tr><td>${escapar(TIPOS[t] ?? t)}${detalle}</td>
      <td class="num ${neto > 0 ? 'mas' : neto < 0 ? 'menos' : ''}">${firmado(neto)}</td></tr>`;
  }).join('');
  const suma = Number(r.suma_movimientos);
  const problemas = [];
  if (suma !== circ) problemas.push(`La suma de todos los movimientos (${numero(suma)}) no es igual a las Lunas en circulación (${numero(circ)}).`);
  const descuadres = r.descuadres ?? [];
  if (descuadres.length) {
    problemas.push(`${numero(descuadres.length)} cuenta(s) tienen un saldo distinto a la suma de su historial: `
      + descuadres.slice(0, 10).map((d) => `${escapar(d.jugador)} (saldo ${numero(d.saldo)}, historial ${numero(d.suma_movimientos)})`).join(', ')
      + (descuadres.length > 10 ? '…' : ''));
  }
  const neto_trade = Number(tipos.intercambio?.neto ?? 0);
  if (neto_trade !== 0) problemas.push(`Los intercambios deberían sumar 0 y suman ${firmado(neto_trade)}.`);
  const compradas = Number(tipos.compra_paypal?.entradas ?? 0);
  const ordenes = Number(r.paypal_ordenes_lunas ?? 0);
  if (compradas !== ordenes) problemas.push(`Las Lunas acreditadas por PayPal (${numero(compradas)}) no coinciden con las órdenes pagadas (${numero(ordenes)}).`);
  if (Number(r.saldos_negativos)) problemas.push(`${numero(r.saldos_negativos)} cuenta(s) con saldo negativo.`);
  const estado = problemas.length
    ? `<div class="estado error"><b>El balance NO cuadra:</b><ul>${problemas.map((p) => `<li>${p}</li>`).join('')}</ul></div>`
    : `<div class="estado ok">✓ El balance cuadra: cada saldo coincide con su historial, los intercambios suman 0 y las compras de PayPal coinciden con las órdenes pagadas (${numero(r.paypal_ordenes)}).</div>`;
  $('balance-lunas').innerHTML = `
    <table>
      ${filas || '<tr><td colspan="2"><small>Todavía no hay movimientos.</small></td></tr>'}
      <tr class="total"><td>= Total según el historial</td><td class="num">${numero(suma)}</td></tr>
      <tr><td>Lunas en circulación (suma de saldos)</td><td class="num">${numero(circ)}</td></tr>
    </table>${estado}`;
}

async function cargarNombres(ids) {
  const faltan = ids.filter((id) => !nombres.has(id));
  if (!faltan.length) return;
  const { data } = await db.from('perfiles').select('id, nombre, discord_id').in('id', faltan);
  (data ?? []).forEach((p) => nombres.set(p.id, p.nombre || p.discord_id || p.id));
}

async function buscar(texto) {
  const t = texto.trim();
  let consulta = db.from('perfiles').select('id, nombre, discord_id').limit(25);
  if (/^\d{5,25}$/.test(t)) consulta = consulta.eq('discord_id', t);
  else if (t) consulta = consulta.ilike('nombre', `%${t.replace(/[%_]/g, '')}%`);
  const { data: perfiles, error } = await consulta.order('creado', { ascending: false });
  const cuerpo = $('resultados');
  if (error) {
    cuerpo.innerHTML = '<tr><td colspan="4">Error al buscar.</td></tr>';
    return;
  }
  if (!perfiles.length) {
    cuerpo.innerHTML = '<tr><td colspan="4" class="luna-cargando">Sin resultados. El jugador tiene que haber entrado al menos una vez.</td></tr>';
    return;
  }
  const { data: saldos } = await db.from('saldos_luna').select('usuario, saldo').in('usuario', perfiles.map((p) => p.id));
  const saldoDe = new Map((saldos ?? []).map((s) => [s.usuario, s.saldo]));
  perfiles.forEach((p) => nombres.set(p.id, p.nombre || p.discord_id || p.id));
  cuerpo.innerHTML = perfiles.map((p) => `
    <tr>
      <td>${escapar(p.nombre || '—')}</td>
      <td>${escapar(p.discord_id || '—')}</td>
      <td class="num">${numero(saldoDe.get(p.id) ?? 0)}</td>
      <td><button class="ghost-btn" type="button" data-elegir="${escapar(p.id)}">Gestionar</button></td>
    </tr>
  `).join('');
}

async function cargarHistorialJugador() {
  const { data } = await db
    .from('movimientos_luna')
    .select('cantidad, saldo_resultante, tipo, detalle, creado, admin')
    .eq('usuario', seleccionado)
    .order('creado', { ascending: false })
    .limit(100);
  const lista = data ?? [];
  await cargarNombres(lista.map((m) => m.admin).filter(Boolean));
  $('historial-jugador').innerHTML = lista.length
    ? lista.map((m) => `
      <tr>
        <td>${escapar(fecha(m.creado))}</td>
        <td>${escapar(TIPOS[m.tipo] ?? m.tipo)}</td>
        <td>${escapar(m.detalle || '')}${m.admin ? `<br><small style="color: var(--soft)">por ${escapar(nombres.get(m.admin) ?? '')}</small>` : ''}</td>
        <td class="num ${m.cantidad > 0 ? 'mas' : 'menos'}">${m.cantidad > 0 ? '+' : ''}${numero(m.cantidad)}</td>
        <td class="num">${numero(m.saldo_resultante)}</td>
      </tr>`).join('')
    : '<tr><td colspan="5" class="luna-cargando">Sin movimientos.</td></tr>';
}

// Pase de Batalla del jugador elegido (lo decide y lo registra el servidor).
let paseActual = null;
async function cargarPaseJugador() {
  const estado = $('pase-admin-estado');
  const { data, error } = await db.rpc('admin_pase_estado', { p_usuario: seleccionado });
  paseActual = error ? null : data;
  if (error || !data?.activa) {
    estado.innerHTML = `<small>${error ? 'No se pudo leer el pase.' : 'No hay una temporada del Pase activa.'}</small>`;
    mostrar('form-pase', false);
    return;
  }
  mostrar('form-pase');
  const origen = data.premium ? (data.pagado ? ' (pagado con PayPal)' : ' (otorgado por administración)') : '';
  estado.innerHTML = `${escapar(data.temporada)} · Nivel <b>${data.nivel}</b> · ${numero(data.xp)} XP · ${data.reclamadas} recompensas reclamadas<br>`
    + `Pase: <b>${data.premium ? 'PREMIUM' : 'GRATIS'}</b>${escapar(origen)}`;
  mostrar('btn-pase-otorgar', !data.premium);
  mostrar('btn-pase-quitar', data.premium);
}

async function cambiarPase(activar) {
  const motivo = $('pase-motivo').value.trim();
  if (!motivo) {
    aviso('Escribí un motivo para el Pase (queda registrado).', 'error');
    return;
  }
  const nombre = nombres.get(seleccionado);
  const extra = !activar && paseActual?.pagado ? '\nOJO: este jugador lo PAGÓ con PayPal.' : '';
  if (!confirm(`¿Seguro que querés ${activar ? 'OTORGAR' : 'QUITAR'} el Pase Premium a ${nombre}?\nMotivo: ${motivo}${extra}`)) return;
  const { data, error } = await db.rpc('admin_pase_premium', { p_usuario: seleccionado, p_activar: activar, p_motivo: motivo });
  if (error) {
    aviso(error.message, 'error');
    return;
  }
  const textos = { activado: 'ya tiene el Pase Premium', ya_premium: 'ya tenía el Pase Premium', desactivado: 'ya no tiene el Pase Premium', no_era_premium: 'no tenía el Pase Premium' };
  aviso(`Listo: ${nombre} ${textos[data.resultado] ?? data.resultado}.`, 'ok');
  $('pase-motivo').value = '';
  await Promise.all([cargarPaseJugador(), cargarPases()]);
}

// Testers del combate contra bots (mientras está en prueba privada).
let esTester = false;
async function cargarTester() {
  const { data } = await db.from('pve_testers').select('usuario').eq('usuario', seleccionado);
  esTester = (data ?? []).length > 0;
  $('pve-admin-estado').innerHTML = esTester
    ? '<b>Es tester</b>: puede entrar al combate contra bots (con cartera de oro de prueba).'
    : 'No es tester. La cuenta administradora siempre puede entrar.';
  $('btn-pve-tester').textContent = esTester ? 'Quitar de testers' : 'Habilitar como tester';
}

async function cambiarTester() {
  const nombre = nombres.get(seleccionado);
  if (!confirm(`¿${esTester ? 'Quitar' : 'Habilitar'} a ${nombre} como tester del combate contra bots?`)) return;
  const { error } = await db.rpc('admin_pve_tester', { p_usuario: seleccionado, p_activo: !esTester });
  if (error) {
    aviso(error.message, 'error');
    return;
  }
  aviso(`Listo: ${nombre} ${esTester ? 'ya no es' : 'ahora es'} tester.`, 'ok');
  await cargarTester();
}

async function elegir(id) {
  seleccionado = id;
  $('ajuste-nombre').textContent = nombres.get(id) ?? '';
  mostrar('panel-ajuste');
  await Promise.all([cargarHistorialJugador(), cargarPaseJugador(), cargarTester()]);
  $('panel-ajuste').scrollIntoView({ behavior: 'smooth' });
}

async function ajustar(ev) {
  ev.preventDefault();
  const cantidad = Number($('ajuste-cantidad').value);
  const motivo = $('ajuste-motivo').value.trim();
  if (!seleccionado || !Number.isInteger(cantidad) || cantidad === 0) {
    aviso('Poné una cantidad entera distinta de 0.', 'error');
    return;
  }
  const accion = cantidad > 0 ? `sumar ${numero(cantidad)}` : `restar ${numero(-cantidad)}`;
  if (!confirm(`¿Seguro que querés ${accion} Lunas a ${nombres.get(seleccionado)}?\nMotivo: ${motivo}`)) return;
  try {
    const r = await servidor('luna-admin-ajustar', { usuario: seleccionado, cantidad, motivo });
    aviso(`Listo. ${r.jugador} ahora tiene ${numero(r.saldo)} Lunas.`, 'ok');
    $('form-ajuste').reset();
    await Promise.all([cargarHistorialJugador(), cargarResumen(), buscar($('buscar-texto').value)]);
  } catch (e) {
    aviso(e.message, 'error');
  }
}

// Registro de Pases de Batalla: compras con PayPal, reembolsos y los otorgados
// o quitados por administración (lo arma el servidor: admin_pase_registro).
const PASE_ESTADOS = {
  creada: 'Sin pagar', completada: 'Pagado', fallida: 'Fallido', reembolsada: 'Reembolsado',
  reembolso_parcial: 'Reembolso parcial', activado: 'Activado', ya_premium: 'Ya lo tenía',
  desactivado: 'Desactivado', no_era_premium: 'No lo tenía'
};
async function cargarPases() {
  const { data, error } = await db.rpc('admin_pase_registro', { p_limite: 300 });
  const cuerpo = $('pases');
  if (error || !data) {
    $('pases-resumen').innerHTML = '<small>No se pudo cargar el registro.</small>';
    cuerpo.innerHTML = '';
    return;
  }
  const r = data.resumen ?? {};
  $('pases-resumen').innerHTML = `Pagados: <b>${numero(r.pagados)}</b> · Recaudado: <b>US$ ${Number(r.recaudado ?? 0).toFixed(2)}</b>`
    + ` · Reembolsados: <b>${numero(r.reembolsados)}</b> · Pendientes de pago: <b>${numero(r.pendientes)}</b>`
    + ` · Otorgados por administración: <b>${numero(r.otorgados_admin)}</b> · Premium activos ahora: <b>${numero(r.premium_activos)}</b>`;
  const eventos = data.eventos ?? [];
  if (!eventos.length) {
    cuerpo.innerHTML = '<tr><td colspan="7" class="luna-cargando">Todavía no hay Pases de Batalla registrados.</td></tr>';
    return;
  }
  const movimiento = { compra: 'Compra (PayPal)', otorgado: 'Otorgado por admin', quitado: 'Quitado por admin' };
  cuerpo.innerHTML = eventos.map((e) => {
    const monto = e.precio == null ? '—'
      : `${Number(e.precio).toFixed(2)} ${escapar(e.moneda ?? '')}${Number(e.monto_reembolsado) > 0 ? `<br><small>reemb. ${Number(e.monto_reembolsado).toFixed(2)}</small>` : ''}`;
    const detalle = e.tipo === 'compra'
      ? (e.paypal_capture_id ? `<small>${escapar(e.paypal_capture_id)}</small>` : '')
      : `<small>${escapar(e.motivo ?? '')}${e.admin ? ` · por ${escapar(e.admin)}` : ''}</small>`;
    return `<tr>
      <td>${escapar(fecha(e.fecha))}</td>
      <td>${escapar(e.jugador ?? '')}</td>
      <td>${escapar(movimiento[e.tipo] ?? e.tipo)}</td>
      <td>${escapar((e.temporada ?? '').toUpperCase())}</td>
      <td class="num">${monto}</td>
      <td>${escapar(PASE_ESTADOS[e.estado] ?? e.estado ?? '')}</td>
      <td>${detalle}</td>
    </tr>`;
  }).join('');
}

async function cargarOrdenes() {
  const { data } = await db
    .from('ordenes_paypal')
    .select('usuario, paquete, lunas, precio, moneda, estado, paypal_capture_id, creado')
    .order('creado', { ascending: false })
    .limit(50);
  const lista = data ?? [];
  await cargarNombres([...new Set(lista.map((o) => o.usuario))]);
  $('ordenes').innerHTML = lista.length
    ? lista.map((o) => `
      <tr>
        <td>${escapar(fecha(o.creado))}</td>
        <td>${escapar(nombres.get(o.usuario) ?? '')}</td>
        <td>${numero(o.lunas)} Lunas</td>
        <td class="num">${escapar(o.moneda)} ${Number(o.precio).toFixed(2)}</td>
        <td>${escapar(ESTADOS[o.estado] ?? o.estado)}</td>
        <td><small>${escapar(o.paypal_capture_id || '—')}</small></td>
      </tr>`).join('')
    : '<tr><td colspan="6" class="luna-cargando">Todavía no hay compras.</td></tr>';
}

const RAREZAS = ['Común', 'Rara', 'Épica', 'Legendaria'];

// Control de Shiny: cuáles salieron (y quién las tiene hoy) y cuáles faltan.
// Los datos los da el servidor solo a la cuenta administradora.
async function cargarShinys() {
  const { data, error } = await db.rpc('admin_shinys');
  if (error) {
    $('shinys').innerHTML = `<tr><td colspan="6" class="luna-cargando">${escapar(error.message)}</td></tr>`;
    return;
  }
  const lista = data ?? [];
  const salidas = lista.filter((c) => c.salio).length;
  $('shinys-resumen').textContent = `Salieron ${numero(salidas)} de ${numero(lista.length)} · faltan ${numero(lista.length - salidas)}.`;
  $('shinys').innerHTML = lista.map((c) => `
      <tr>
        <td>${escapar(c.nombre)}</td>
        <td>${escapar(RAREZAS[c.rareza] ?? c.rareza)}</td>
        <td>${c.salio ? '✦ Salió' : 'Falta'}</td>
        <td>${c.salio ? escapar(fecha(c.fecha)) : '—'}</td>
        <td>${escapar(c.salio ? (c.primer_dueno ?? '—') : '—')}</td>
        <td>${escapar(c.salio ? (c.dueno_actual ?? 'vendida') : '—')}</td>
      </tr>`).join('');
}

async function iniciar() {
  if (!configurado) {
    aviso('El servidor de la Moneda Luna todavía no está configurado.');
    return;
  }
  const s = await sesion();
  if (!s) {
    aviso('Iniciá sesión con Discord para entrar al panel.');
    await entrarConDiscord(location.href.split('?')[0]);
    return;
  }
  if (!(await esAdmin())) {
    aviso('No tenés permisos de administrador.', 'error');
    return;
  }
  ['panel-admin', 'panel-buscar', 'panel-pases', 'panel-ordenes', 'panel-shinys'].forEach((id) => mostrar(id));

  $('form-buscar').addEventListener('submit', (ev) => {
    ev.preventDefault();
    buscar($('buscar-texto').value);
  });
  $('resultados').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-elegir]');
    if (b) elegir(b.dataset.elegir);
  });
  $('form-ajuste').addEventListener('submit', ajustar);
  $('form-pase').addEventListener('submit', (ev) => { ev.preventDefault(); cambiarPase(true); });
  $('btn-pase-quitar').addEventListener('click', () => cambiarPase(false));
  $('btn-pve-tester').addEventListener('click', cambiarTester);

  await Promise.all([cargarResumen(), buscar(''), cargarPases(), cargarOrdenes(), cargarShinys()]);
}

iniciar();
