// Conexión con el servidor de la Moneda Luna (Supabase).
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const configurado = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const db = configurado
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } })
  : null;

export const escapar = (texto) => String(texto ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

export const numero = (n) => Number(n ?? 0).toLocaleString('es-AR');

export const fecha = (iso) => new Date(iso).toLocaleString('es-AR', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
});

export const TIPOS = {
  compra_paypal: 'Compra con PayPal',
  reembolso_paypal: 'Reembolso de PayPal',
  ajuste_admin: 'Ajuste de administración',
  gasto: 'Gasto en el juego',
  premio_pase: 'Premio del Pase de Batalla',
  intercambio: 'Intercambio entre jugadores'
};

export async function sesion() {
  if (!db) return null;
  const { data } = await db.auth.getSession();
  return data.session;
}

export async function entrarConDiscord(volverA = location.href.split('?')[0]) {
  await db.auth.signInWithOAuth({
    provider: 'discord',
    options: { redirectTo: volverA, scopes: 'identify guilds.join' }
  });
}

export async function salir() {
  await db.auth.signOut();
  location.reload();
}

// Llama a una función del servidor con la sesión actual.
export async function servidor(nombre, cuerpo) {
  const { data, error } = await db.functions.invoke(nombre, { body: cuerpo });
  if (error) {
    let mensaje = 'No se pudo completar la operación.';
    try {
      const detalle = await error.context?.json?.();
      if (detalle?.error) mensaje = detalle.error;
    } catch { /* respuesta sin JSON */ }
    throw new Error(mensaje);
  }
  return data;
}

export async function esAdmin() {
  const { data } = await db.rpc('es_admin');
  return data === true;
}

// Suma al jugador al servidor de Discord de Maledicta y le da el rol del TCG.
// provider_token solo existe justo después de iniciar sesión con Discord.
export async function sincronizarDiscord(s) {
  if (!s) return null;
  const clave = `ml-discord-rol-${s.user.id}`;
  const hoy = new Date().toISOString().slice(0, 10);
  if (!s.provider_token) {
    try { if (localStorage.getItem(clave) === hoy) return null; } catch { /* sin almacenamiento */ }
  }
  try {
    const r = await servidor('discord-rol', s.provider_token ? { provider_token: s.provider_token } : {});
    if (r?.rol) { try { localStorage.setItem(clave, hoy); } catch { /* sin almacenamiento */ } }
    return r;
  } catch (e) {
    console.warn('Discord:', e.message);
    return null;
  }
}
