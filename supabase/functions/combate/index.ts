// =============================================================================
// Maledicta TCG · Edge Function "combate" (Supabase)
//
// Única autoridad de las partidas online. Pedido (POST, con la sesión del jugador):
//   { partida: uuid, desde?: número de versión que ya tiene el juego,
//     accion?: { type: "place" | "move" | "attack" | ... }, tiempo?: true }
// Respuesta: { ok, error?, vista, partida }  (la vista solo trae lo que ese jugador puede ver)
//
// Secretos: la clave de servicio la pone Supabase como variable de entorno del
// servidor (SUPABASE_SERVICE_ROLE_KEY). Nunca sale de acá.
// =============================================================================
import { createClient } from "npm:@supabase/supabase-js@2";
import { Motor, vista, transformarAccion, type Estado } from "./motor.ts";
import { DATOS } from "./datos.ts";

const VERSION_PROTOCOLO = 1;
const GRACIA_TURNO_MS = 5000;
const MAX_HISTORIAL = 40;
const ACCIONES = new Set(["sell", "mulligan", "place", "cast", "set_spell", "activate", "move", "attack", "equip",
  "cast_field", "set_trap", "draw", "end_turn"]);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responder = (cuerpo: unknown, estado = 200) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Sesiones ya verificadas con el servidor de autenticación (token -> usuario),
// hasta que vence el token. Evita una consulta extra en cada jugada.
const SESIONES = new Map<string, { uid: string; vence: number }>();
function venceToken(token: string): number {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(atob(parte + "=".repeat((4 - parte.length % 4) % 4))).exp) * 1000 || 0;
  } catch {
    return 0;
  }
}
async function usuarioDe(token: string): Promise<string | null> {
  const guardada = SESIONES.get(token);
  if (guardada && guardada.vence > Date.now() + 5000) return guardada.uid;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return null;
  const vence = Math.min(venceToken(token), Date.now() + 10 * 60 * 1000);
  if (SESIONES.size > 2000) SESIONES.clear();
  SESIONES.set(token, { uid: data.user.id, vence });
  return data.user.id;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder({ ok: false, error: "Método no permitido." }, 405);
  try {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token) return responder({ ok: false, error: "Tenés que iniciar sesión." }, 401);
    const uid = await usuarioDe(token);
    if (!uid) return responder({ ok: false, error: "Tu sesión venció. Volvé a iniciar sesión." }, 401);

    let cuerpo: Record<string, unknown>;
    try {
      cuerpo = await req.json();
    } catch {
      return responder({ ok: false, error: "Pedido inválido." }, 400);
    }
    if (cuerpo.protocolo !== undefined && Number(cuerpo.protocolo) !== VERSION_PROTOCOLO)
      return responder({ ok: false, error: "Versión incompatible: actualizá el juego." }, 409);
    const partidaId = String(cuerpo.partida ?? "");
    if (!UUID.test(partidaId)) return responder({ ok: false, error: "Partida inválida." }, 400);
    const desde = Number.isFinite(Number(cuerpo.desde)) ? Math.trunc(Number(cuerpo.desde)) : -1;
    const accion = (cuerpo.accion && typeof cuerpo.accion === "object") ? cuerpo.accion as Record<string, unknown> : null;
    if (accion && !ACCIONES.has(String(accion.type ?? ""))) return responder({ ok: false, error: "Acción desconocida." }, 400);

    // Hasta 3 intentos si otra jugada se guardó al mismo tiempo.
    for (let intento = 0; intento < 3; intento++) {
      const { data: fila, error } = await admin.rpc("mp_partida_leer", { p_partida: partidaId });
      if (error) throw error;
      if (!fila) return responder({ ok: false, error: "La partida no existe." }, 404);
      const partida = fila.partida as Record<string, unknown>;
      const guardado = fila.estado as Record<string, unknown>;
      const lado = partida.jugador_a === uid ? 0 : partida.jugador_b === uid ? 1 : -1;
      if (lado < 0) return responder({ ok: false, error: "No participás de esta partida." }, 403);
      const uids = [String(partida.jugador_a), String(partida.jugador_b)];
      const version = Number(partida.version);
      const enCurso = partida.estado === "en_curso";

      let motor: Motor;
      let cambio = false;
      let error_accion = "";
      const eventos: { kind: string; data: Record<string, unknown> }[] = [];
      const logs: string[] = [];
      if (!guardado.estado_juego) {
        const mazo = (m: unknown) => (Array.isArray(m) ? m : []).map((x: Record<string, unknown>) => String(x.carta));
        motor = Motor.crear(mazo(guardado.mazo_a), mazo(guardado.mazo_b),
          [String(partida.nombre_a), String(partida.nombre_b)], Number(guardado.semilla) | 0);
        cambio = true;
      } else {
        motor = new Motor(guardado.estado_juego as Estado);
      }
      const recolectar = () => {
        eventos.push(...motor.events);
        logs.push(...motor.logs);
        motor.events = [];
        motor.logs = [];
      };
      recolectar();

      if (enCurso && motor.s.winner < 0) {
        // Tiempo de turno vencido: el servidor termina el turno.
        const limite = motor.s.turn_started + DATOS.config.turn_time_seconds * 1000 + GRACIA_TURNO_MS;
        if (Date.now() > limite) {
          motor.log(`Se acabó el tiempo de ${motor.name(motor.s.current_side)}.`);
          motor.endTurn(motor.s.current_side);
          recolectar();
          cambio = true;
        }
        if (accion) {
          error_accion = motor.applyAction(lado, transformarAccion(accion, lado));
          if (!error_accion) cambio = true;
          recolectar();
        }
        // Revisa el final de la partida después de cualquier cambio (incluida la
        // regla de quedarse sin mazo y sin cartas en el campo).
        if (motor.s.winner < 0) {
          motor.checkWinner();
          if (motor.s.winner >= 0) cambio = true;
          recolectar();
        }
      } else if (accion) {
        error_accion = "La partida ya terminó.";
      }

      let versionFinal = version;
      if (cambio && enCurso) {
        const nueva = version + 1;
        motor.s.historial.push({ v: nueva, events: eventos, logs });
        if (motor.s.historial.length > MAX_HISTORIAL) motor.s.historial.splice(0, motor.s.historial.length - MAX_HISTORIAL);
        const ganador = motor.s.winner >= 0 ? uids[motor.s.winner] : null;
        const { data: v, error: e2 } = await admin.rpc("mp_partida_guardar", {
          p_partida: partidaId, p_version: version, p_estado: motor.s,
          p_turno_de: motor.s.winner >= 0 ? null : uids[motor.s.current_side], p_usuario: uid,
          p_accion: accion ? { lado, ...accion } : null, p_ganador: ganador,
        });
        if (e2) throw e2;
        if (Number(v) < 0) continue;      // conflicto: se vuelve a leer y a intentar
        versionFinal = Number(v);
      }
      // Solo hace falta volver a leer la fila si la partida terminó (ganador, resultado...).
      let actual: Record<string, unknown> = { ...partida, version: versionFinal };
      if (!enCurso || motor.s.winner >= 0) {
        const { data } = await admin.from("partidas")
          .select("id,estado,ganador,perdedor,resultado,nombre_a,nombre_b,jugador_a,jugador_b,version").eq("id", partidaId).single();
        if (data) actual = data;
      }
      return responder({
        ok: !error_accion, error: error_accion || undefined,
        vista: vista(motor.s, lado, desde, versionFinal),
        partida: actual,
      });
    }
    return responder({ ok: false, error: "El servidor está ocupado, probá de nuevo." }, 409);
  } catch (e) {
    console.error("combate:", e);
    try {
      await admin.from("mp_errores").insert({ contexto: "edge:combate", mensaje: String((e as Error)?.message ?? e).slice(0, 1000) });
    } catch { /* sin registro */ }
    return responder({ ok: false, error: "Error del servidor de combate." }, 500);
  }
});
