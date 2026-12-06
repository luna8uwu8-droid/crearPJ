import { Motor, vista, ROWS, COLS, transformarAccion } from "../functions/combate/motor.ts";
import { DATOS } from "../functions/combate/datos.ts";
const ids = Object.keys(DATOS.cartas);
let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
const contar = (m: Motor, side: number) => {
  const p = m.s.players[side];
  let n = p.deck.length + p.hand.length + p.graveyard.length + p.magic_zone.filter(Boolean).length + p.timed.length;
  for (const u of m.getUnits(side)) n += 1 + u.equipment.length;
  for (const b of m.s.banished) if (b.side === side) n += 1 + b.unit.equipment.length;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (m.s.traps[r][c]?.side === side) n++;
  return n;
};
let partidas = 0, acciones = 0, errores = 0, ganadas = 0, rechazadas = 0;
const tipos: Record<string, number> = {};
for (let g = 0; g < 400; g++) {
  const mazo = () => Array.from({ length: 30 + Math.floor(rnd() * 20) }, () => pick(ids));
  const A = mazo(), B = mazo();
  let m = Motor.crear(A, B, ["Ana", "Beto"], Math.floor(rnd() * 1e9));
  let state = JSON.parse(JSON.stringify(m.s));
  for (let step = 0; step < 600 && state.winner < 0; step++) {
    m = new Motor(state);
    const side = m.s.current_side;
    const p = m.s.players[side];
    const opciones: Record<string, unknown>[] = [];
    for (let i = 0; i < p.hand.length; i++) {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        opciones.push({ type: "place", hand_index: i, row: r, col: c });
        opciones.push({ type: "cast_field", hand_index: i, row: r, col: c, choice: pick(["", "hielo", "fango", "arena"]) });
        opciones.push({ type: "set_trap", hand_index: i, row: r, col: c });
      }
      opciones.push({ type: "sell", hand_index: i }, { type: "cast", hand_index: i }, { type: "set_spell", hand_index: i });
      for (const u of m.getUnits(side)) opciones.push({ type: "equip", hand_index: i, unit_id: u.id });
    }
    for (const u of m.getUnits(side)) {
      for (const [c, r] of m.getMoveTargets(u)) opciones.push({ type: "move", unit_id: u.id, row: r, col: c });
      for (const t of m.getAttackTargets(u)) opciones.push({ type: "attack", unit_id: u.id, target_id: t.id });
      opciones.push({ type: "attack", unit_id: u.id, target_id: -1 });
    }
    for (let s2 = 0; s2 < 5; s2++) opciones.push({ type: "activate", slot: s2 });
    opciones.push({ type: "draw" }, { type: "mulligan" });
    // Preferir acciones válidas: probar varias al azar.
    let hecho = false;
    for (let intento = 0; intento < 25 && !hecho; intento++) {
      const a = pick(opciones);
      const antes = [contar(m, 0), contar(m, 1)];
      const err = m.applyAction(side, a);
      if (err) { rechazadas++; continue; }
      const despues = [contar(m, 0), contar(m, 1)];
      if (antes[0] !== despues[0] || antes[1] !== despues[1]) { console.log("CARTAS CAMBIARON", a, antes, despues); errores++; }
      tipos[String(a.type)] = (tipos[String(a.type)] ?? 0) + 1;
      acciones++; hecho = true;
    }
    if (!hecho || rnd() < 0.15) { m.applyAction(m.s.current_side, { type: "end_turn" }); }
    if (m.s.players[0].mana < 0 || m.s.players[1].mana < 0) { console.log("MANA NEGATIVO"); errores++; }
    for (const u of m.getUnits()) if (u.health <= 0) { console.log("UNIDAD MUERTA EN TABLERO", u.card); errores++; }
    state = JSON.parse(JSON.stringify(m.s));
    // vista: no filtra mano/mazo del rival
    const v1 = vista(m.s, 1, -1, 1);
    if (v1.players[1].hand !== null) { console.log("FILTRA MANO"); errores++; }
    if (JSON.stringify(v1).includes('"deck":')) { console.log("FILTRA MAZO"); errores++; }
  }
  if (state.winner >= 0) ganadas++;
  partidas++;
}
console.log({ partidas, acciones, rechazadas, errores, ganadas, tipos });
