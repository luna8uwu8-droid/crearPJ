// Maledicta TCG · "salas": ventanas grandes que se abren desde las casillas de la vitrina
// (Salón de las Medallas y Grimorio del Coleccionista). Cierre con ×, clic afuera o Esc.

let abierta = null;
let alCerrar = null;
let foco = null;
let entreAPantallaCompleta = false;

export const LEGENDARIAS = ['lyra_de_aelthiriel', 'seth_darkheart', 'hermana_sofia', 'lucce_prime', 'lucien_valtor', 'fang_modo_lycan',
  'noire_gata_yokai', 'lago_prime', 'naomi_prime', 'noire'];
export const fondoLegendarias = (cuantas = 10, desde = 0) => LEGENDARIAS.concat(LEGENDARIAS).slice(desde, desde + cuantas)
  .map((id, i) => `<img src="./tcg-cartas/${id}.webp" alt="" loading="lazy" style="--i:${i}" />`).join('');

function teclas(e) {
  if (e.key !== 'Escape' || !abierta) return;
  const modal = document.getElementById('alb-modal');
  if (modal && !modal.hidden) return;   // primero se cierra la ficha de la carta
  cerrarSala();
}

export function abrirSala(id, cerrar = null, opciones = {}) {
  const sala = document.getElementById(id);
  if (!sala) return;
  // Pantalla completa del navegador (si se puede: en iPhone no existe y queda a toda la ventana).
  sala.classList.toggle('sala-completa', !!opciones.pantallaCompleta);
  entreAPantallaCompleta = false;
  if (opciones.pantallaCompleta && !document.fullscreenElement && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { entreAPantallaCompleta = true; }).catch(() => {});
  }
  if (abierta && abierta !== id) cerrarSala();
  foco = document.activeElement;
  abierta = id;
  alCerrar = cerrar;
  sala.hidden = false;
  document.documentElement.classList.add('sala-abierta');
  document.addEventListener('keydown', teclas);
  requestAnimationFrame(() => sala.classList.add('visible'));
  sala.querySelector('[data-cerrar-sala]')?.focus({ preventScroll: true });
}

export function cerrarSala() {
  if (!abierta) return;
  const sala = document.getElementById(abierta);
  const fn = alCerrar;
  abierta = null;
  alCerrar = null;
  document.documentElement.classList.remove('sala-abierta');
  document.removeEventListener('keydown', teclas);
  if (sala) { sala.classList.remove('visible'); sala.hidden = true; }
  if (entreAPantallaCompleta && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  entreAPantallaCompleta = false;
  fn?.();
  foco?.focus?.({ preventScroll: true });
}

export const salaAbierta = (id) => abierta === id;

// Las salas (y la ficha de carta) se mueven al <body>: dentro de la sección del sitio un ancestro con
// transformación encierra a los elementos "fijos". En cada render queda solo la versión nueva.
export function portal(id) {
  const todas = [...document.querySelectorAll(`[id="${id}"]`)];
  if (!todas.length) return null;
  const nueva = todas.find((el) => el.parentElement !== document.body) || todas[todas.length - 1];
  for (const el of todas) if (el !== nueva) el.remove();
  if (nueva.parentElement !== document.body) document.body.appendChild(nueva);
  return nueva;
}

// Conecta botones de cierre y el clic en el fondo (se llama tras cada render).
export function enlazarSala(id) {
  const sala = portal(id);
  if (!sala || sala.dataset.enlazada) return;
  sala.dataset.enlazada = '1';
  sala.addEventListener('click', (e) => {
    if (e.target === sala || e.target.closest('[data-cerrar-sala]')) cerrarSala();
  });
}

// Si el sitio se re-renderizó con la sala abierta, se vuelve a mostrar.
export function restaurarSala(id) {
  const sala = document.getElementById(id);
  if (sala && abierta === id) { sala.hidden = false; sala.classList.add('visible'); document.documentElement.classList.add('sala-abierta'); }
}
