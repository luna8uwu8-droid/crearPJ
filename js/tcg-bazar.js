// Maledicta TCG · BAZAR en la portada (sección especial dentro de #tcg).
// Es el mismo Bazar de /cuenta/: se carga recién cuando se abre la sección TCG.
let montado = false;

export const renderBazarSection = () => `
  <section class="bazar-portada" id="bazar" aria-label="Bazar de Maledicta">
    <div data-bazar-portada><p class="bz-cargando">Abriendo el Bazar…</p></div>
  </section>
`;

export async function syncBazar(isOpen) {
  if (!isOpen) {
    montado = false;
    return;
  }
  const el = document.querySelector('[data-bazar-portada]');
  if (!el || montado) return;
  montado = true;
  try {
    const { montarBazar } = await import('../cuenta/bazar.js?v=20261219a');
    await montarBazar(el);
  } catch (e) {
    el.innerHTML = '<p class="bz-cargando">No se pudo abrir el Bazar. Probá de nuevo en un rato.</p>';
    montado = false;
  }
}
