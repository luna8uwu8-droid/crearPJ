// Maledicta TCG · BAZAR en la portada: una casilla compacta de la vitrina que abre el Bazar en una sala,
// igual que el Grimorio y el Salón de los Logros. Es el mismo Bazar de /cuenta/ y se carga al abrirlo.
import { abrirSala, enlazarSala, restaurarSala } from './tcg-sala.js?v=20261214c';

let montado = false;

export const renderBazarSection = () => `
  <div class="vit-col">
    <button type="button" class="vit-tile vit-bazar" id="bz-tile" aria-haspopup="dialog">
      <span class="vit-bz-arte" aria-hidden="true">
        <img class="c1" src="./cuenta/bazar/zhaerys.webp" alt="" loading="lazy" />
        <img class="c2" src="./cuenta/bazar/vespera_noctis.webp" alt="" loading="lazy" />
        <img class="m1" src="./cuenta/moneda_luna.png" alt="" loading="lazy" />
        <img class="m2" src="./cuenta/moneda_luna.png" alt="" loading="lazy" />
        <img class="m3" src="./cuenta/moneda_luna.png" alt="" loading="lazy" />
      </span>
      <span class="vit-eyebrow">Lunas, sobres y Pase Premium</span>
      <span class="vit-tit">Bazar</span>
      <span class="vit-sub">NUEVO: Caja del presagio y Sobre Presagio Diurno. Monedas Luna con PayPal, Booster Box y el Pase Premium.</span>
      <span class="vit-cta">Entrar al Bazar</span>
    </button>
  </div>
  <div class="sala sala-bazar" id="sala-bazar" hidden role="dialog" aria-modal="true" aria-label="Bazar de Maledicta">
    <div class="sala-caja">
      <button type="button" class="sala-x" data-cerrar-sala aria-label="Cerrar el Bazar">×</button>
      <div data-bazar-portada><p class="bz-cargando">Abriendo el Bazar…</p></div>
    </div>
  </div>
`;

async function montar() {
  const el = document.querySelector('#sala-bazar [data-bazar-portada]');
  if (!el || montado) return;
  montado = true;
  try {
    const { montarBazar } = await import('../cuenta/bazar.js?v=20261220p');
    await montarBazar(el);
  } catch {
    el.innerHTML = '<p class="bz-cargando">No se pudo abrir el Bazar. Probá de nuevo en un rato.</p>';
    montado = false;
  }
}

export function syncBazar(isOpen) {
  if (!isOpen || !document.getElementById('bz-tile')) {
    montado = false;
    return;
  }
  enlazarSala('sala-bazar');
  restaurarSala('sala-bazar');
  const tile = document.getElementById('bz-tile');
  if (tile && !tile.dataset.b) {
    tile.dataset.b = '1';
    tile.addEventListener('click', () => {
      abrirSala('sala-bazar');
      montar();
    });
  }
  if (!document.getElementById('sala-bazar')?.hidden) montar();
}
