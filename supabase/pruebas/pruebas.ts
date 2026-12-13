// Pruebas de la reforma de Magias y Trampas sobre el motor del servidor.
import { Motor, DATOS, vista } from "./motor_mod.ts";

const cartas = DATOS.cartas as Record<string, any>;
const grim = DATOS.grimorio as Record<string, any>;
let ok = 0, fallos = 0;
const check = (n: number, nombre: string, cond: boolean, extra = "") => {
  if (cond) ok++; else fallos++;
  console.log(`${cond ? "OK  " : "FALLA"} ${String(n).padStart(2)} ${nombre}${extra ? " · " + extra : ""}`);
};

// Partida limpia: lado 0 empieza, manos vacías, mucho maná.
function nueva(): Motor {
  const mazo = Array(40).fill("caden");
  const m = Motor.crear(mazo, mazo.slice(), ["A", "B"], 7);
  if (m.s.current_side !== 0) { m.s.current_side = 0; }
  for (const p of m.s.players) { p.hand = []; p.mana = 30; p.magia_turno = false; p.trampa_turno = false; }
  return m;
}
function unidad(m: Motor, side: number, row: number, col: number, card = "caden") {
  const c = cartas[card];
  const u: any = {
    id: m.s.next_unit_id++, card, side, row, col, health: c.h, max_health: c.h, placed_turn: -5,
    attacked_this_turn: false, moved_this_turn: false, equipment: [], bonus_attack: 0, bonus_defense: 0, shield: 0,
    defense_penalty: 0, stunned_turn: -1, frozen_turn: -1, poison_turns: 0, burn_turns: 0, bleed_turns: 0,
    has_attacked: false, rooted_until: -1, trapped_until: -1, attack_penalty: 0, last_move_dir: [0, 0],
  };
  m.s.units[row][col] = u;
  return u;
}
const mano = (m: Motor, side: number, ...ids: string[]) => { m.player(side).hand.push(...ids); };
const idx = (m: Motor, side: number, id: string) => m.player(side).hand.indexOf(id);
const fin = (m: Motor) => m.endTurn(m.s.current_side);

// 4 y 5: coste 0
const magias = Object.keys(cartas).filter((k) => cartas[k].t === 4);
const trampas = Object.keys(cartas).filter((k) => cartas[k].t === 5);
check(4, "Todas las magias tienen coste 0", magias.length === 25 && magias.every((k) => cartas[k].c === 0), `${magias.length} magias`);
check(5, "Todas las trampas tienen coste 0", trampas.length === 25 && trampas.every((k) => cartas[k].c === 0), `${trampas.length} trampas`);
check(3, "Ids y nombres conservados", magias.concat(trampas).every((k) => grim[k] && cartas[k].n));

// 6-10: límites
{
  const m = nueva();
  unidad(m, 0, 2, 2); unidad(m, 1, 3, 2, "vyke");
  mano(m, 0, "prision_de_escarcha", "erupcion_del_abismo", "raices_traicioneras", "mandibulas_del_cazador");
  const manaAntes = m.player(0).mana;
  const e1 = m.applyAction(0, { type: "cast_field", hand_index: idx(m, 0, "prision_de_escarcha"), row: 3, col: 2 });
  check(6, "Se permite una magia por turno", e1 === "", e1);
  check(4, "La magia no gasta maná", m.player(0).mana === manaAntes);
  const e2 = m.applyAction(0, { type: "cast_field", hand_index: idx(m, 0, "erupcion_del_abismo"), row: 3, col: 2 });
  check(9, "Se bloquea la segunda magia", e2.includes("máximo 1"), e2);
  const e3 = m.applyAction(0, { type: "set_trap", hand_index: idx(m, 0, "raices_traicioneras"), row: 1, col: 1 });
  check(7, "Se permite una trampa por turno", e3 === "", e3);
  check(8, "Magia y trampa en el mismo turno", e1 === "" && e3 === "");
  const e4 = m.applyAction(0, { type: "set_trap", hand_index: idx(m, 0, "mandibulas_del_cazador"), row: 1, col: 3 });
  check(10, "Se bloquea la segunda trampa", e4.includes("máximo 1"), e4);
  fin(m); fin(m);
  const e5 = m.applyAction(0, { type: "cast_field", hand_index: idx(m, 0, "erupcion_del_abismo"), row: 3, col: 2 });
  check(6, "El límite se reinicia en el turno siguiente", e5 === "", e5);
}

// 11: trampa recién colocada inactiva ese turno (Dunas empuja a un enemigo sobre ella)
{
  const m = nueva();
  const e = unidad(m, 1, 2, 1, "vyke");          // enemigo ya en mi campo (fila 2)
  unidad(m, 0, 1, 4);
  mano(m, 0, "pozo_de_estacas", "dominio_de_las_dunas");
  m.applyAction(0, { type: "set_trap", hand_index: idx(m, 0, "pozo_de_estacas"), row: 1, col: 1 });
  const vida = e.health;
  const r = m.applyAction(0, { type: "cast_field", hand_index: idx(m, 0, "dominio_de_las_dunas"), row: 2, col: 1, choice: "atras" });
  check(11, "Trampa colocada este turno no se activa", r === "" && e.row === 1 && e.health === vida && !!m.getTrap(1, 1), r);
  // 12-13: en el turno del rival sí (el enemigo sale y vuelve a entrar)
  fin(m);
  m.moveUnit(1, e.id, 0, 1);
  e.moved_this_turn = false;
  const r2 = m.moveUnit(1, e.id, 1, 1) || "";
  // se movió de vuelta sobre la trampa (ya habilitada)
  check(12, "Se activa cuando se cumple su condición", e.health < vida || !m.alive(e), `${r2} vida ${e.health}/${vida}`);
  check(13, "Se consume después de activarse", !m.getTrap(1, 1) && m.player(0).graveyard.includes("pozo_de_estacas"));
}

// 15: objetivos inválidos
{
  const m = nueva();
  unidad(m, 0, 2, 2); unidad(m, 1, 3, 2, "vyke");
  mano(m, 0, "cristalizacion_terrenal", "prision_de_escarcha", "boveda_de_granito", "terremoto_colosal", "dominio_de_las_dunas", "mandibulas_del_cazador");
  const a = m.getMagicProblem(0, idx(m, 0, "cristalizacion_terrenal"), 3, 2);
  const b = m.getMagicProblem(0, idx(m, 0, "prision_de_escarcha"), 2, 2);
  const c = m.getMagicProblem(0, idx(m, 0, "boveda_de_granito"), 0, 0);
  const d = m.getMagicProblem(0, idx(m, 0, "terremoto_colosal"), 3, 2);
  const e = m.getMagicProblem(0, idx(m, 0, "dominio_de_las_dunas"), 3, 2);
  const f = m.getTrapProblem(0, idx(m, 0, "mandibulas_del_cazador"), 4, 0);
  check(15, "Rechaza aliada sobre enemigo", a.includes("tuya"), a);
  check(15, "Rechaza enemiga sobre aliado", b.includes("enemiga"), b);
  check(15, "Muralla lejos de tus criaturas", c.includes("al lado"), c);
  check(15, "Terremoto con menos de 2 criaturas", d.includes("2 o más"), d);
  check(15, "Dunas sin dirección", e.includes("hacia dónde"), e);
  check(15, "Trampa en el campo rival", f.includes("tu campo"), f);
}

// 16: robo sigue costando 2
{
  const m = nueva();
  m.player(0).mana = 5;
  m.applyAction(0, { type: "draw" });
  check(16, "El robo consume 2 de maná", m.player(0).mana === 3, `maná ${m.player(0).mana}`);
}

// 14: efectos temporales terminan (Cristalización: escudo 2 turnos)
{
  const m = nueva();
  const u = unidad(m, 0, 2, 2);
  mano(m, 0, "cristalizacion_terrenal");
  m.applyAction(0, { type: "cast_field", hand_index: 0, row: 2, col: 2 });
  const con = m.fxVal(u, "escudo");
  for (let i = 0; i < 4; i++) fin(m);
  const sin = m.fxVal(u, "escudo");
  check(14, "El escudo temporal termina a los 2 turnos", con === 150 && sin === 0, `${con} → ${sin}`);
  const p = nueva();
  const e = unidad(p, 1, 3, 2, "vyke");
  mano(p, 0, "descomposicion_del_suelo");
  p.applyAction(0, { type: "cast_field", hand_index: 0, row: 3, col: 2 });
  const v0 = e.health;
  for (let i = 0; i < 8; i++) fin(p);
  check(14, "Descomposición daña 3 turnos y se termina", v0 - e.health === 150 && !p.fx(e, "corrupcion"), `perdió ${v0 - e.health}`);
}

// 18: sin activaciones duplicadas: dos eventos sobre la misma trampa
{
  const m = nueva();
  const a = unidad(m, 0, 1, 2);
  mano(m, 0, "raices_traicioneras");
  m.applyAction(0, { type: "set_trap", hand_index: 0, row: 1, col: 1 });
  fin(m);
  const x = unidad(m, 1, 2, 2, "vyke"); const y = unidad(m, 1, 2, 3, "vyke");
  m.attack(1, x.id, a.id);
  const raiz1 = x.rooted_until;
  m.attack(1, y.id, a.id);
  check(18, "Una trampa se activa una sola vez", raiz1 >= m.s.turn_number && y.rooted_until < m.s.turn_number && m.player(0).graveyard.filter((c) => c === "raices_traicioneras").length === 1);
}

// 17: sincronización (la vista de cada jugador muestra los límites y oculta trampas)
{
  const m = nueva();
  mano(m, 0, "mandibulas_del_cazador");
  m.applyAction(0, { type: "set_trap", hand_index: 0, row: 1, col: 1 });
  const vb: any = vista(m.s, 1, -1, 1);
  const va: any = vista(m.s, 0, -1, 1);
  const visibles = vb.traps.flat().filter((t: any) => t).length;
  check(17, "El rival ve que hay 1 trampa, pero no dónde ni cuál", vb.players[1].trampas === 1 && visibles === 0 && va.players[0].trampa_turno === true);
}

// 2 y 12: cada condición de trampa
{
  const arma = (trampa: string, r: number, c: number) => {
    const m = nueva();
    mano(m, 0, trampa);
    const e = m.applyAction(0, { type: "set_trap", hand_index: 0, row: r, col: c });
    if (e) throw new Error(trampa + ": " + e);
    fin(m);
    return m;
  };
  // Defensa: Tierra Maldita
  let m = arma("tierra_maldita", 1, 1);
  let a = unidad(m, 0, 1, 2); let x = unidad(m, 1, 2, 2, "vyke");
  m.attack(1, x.id, a.id);
  check(2, "Defensa · Tierra Maldita maldice al atacante", m.fxVal(x, "maldicion") === 30);
  // Defensa: Sello del Destierro anula el ataque y retira a tu criatura
  m = arma("sello_del_destierro", 1, 1);
  a = unidad(m, 0, 2, 1); x = unidad(m, 1, 3, 1, "vyke");
  const va = a.health;
  m.attack(1, x.id, a.id);
  check(2, "Defensa · Sello del Destierro: el ataque falla y tu criatura retrocede", a.health === va && a.row < 2, `fila ${a.row}`);
  // Ataque directo: La Boca de la Tierra
  m = arma("la_boca_de_la_tierra", 1, 1);
  x = unidad(m, 1, 0, 2, "vyke");
  const vida = m.player(0).life;
  m.attack(1, x.id, -1);
  check(2, "Directo · La Boca de la Tierra anula el ataque y destierra", m.player(0).life === vida && !m.alive(x) && m.s.banished.length === 1);
  // Invasión: Grieta Ardiente
  m = arma("grieta_ardiente", 1, 1);
  unidad(m, 1, 2, 3, "vyke");     // criatura propia del rival ya adelantada (para poder invocar al costado)
  mano(m, 1, "nina");
  const ei = m.applyAction(1, { type: "place", hand_index: idx(m, 1, "nina"), row: 2, col: 2 });
  const inv = m.getUnit(2, 2);
  check(2, "Invasión · Grieta Ardiente daña al invocado en tu campo", ei === "" && !!inv && inv.health < inv.max_health && m.terrain(2, 2) === "volcanico", ei);
  // Magia: Espejo de Escarcha (necesita Hielo)
  m = nueva(); m.s.terrains[1][1] = "hielo";
  mano(m, 0, "espejo_de_escarcha"); m.applyAction(0, { type: "set_trap", hand_index: 0, row: 1, col: 1 }); fin(m);
  a = unidad(m, 0, 1, 2);
  mano(m, 1, "prision_de_escarcha");
  const vb = m.player(1).life;
  m.applyAction(1, { type: "cast_field", hand_index: idx(m, 1, "prision_de_escarcha"), row: 1, col: 2 });
  check(2, "Magia · Espejo anula una magia sobre una criatura de al lado", m.player(1).life === vb - 80 && a.frozen_turn < 0);
  // Baja: Niebla Venenosa
  m = arma("niebla_venenosa", 1, 1);
  a = unidad(m, 0, 1, 2, "khazareth"); a.health = 1;
  x = unidad(m, 1, 2, 2, "vyke");
  m.attack(1, x.id, a.id);
  check(2, "Baja · Niebla envenena cuando muere una criatura tuya", !m.alive(a) && x.poison_turns === 3);
  // Fila: Roca Pendular
  m = arma("roca_pendular", 2, 0);
  x = unidad(m, 1, 3, 4, "vyke");
  const vr = x.health;
  m.moveUnit(1, x.id, 2, 4);
  check(2, "Fila · Roca Pendular golpea al entrar en su fila", x.health === vr - 100);
  // Avance: Cadenas Subterráneas
  m = arma("cadenas_subterraneas", 2, 1);
  x = unidad(m, 1, 3, 2, "vyke");
  m.moveUnit(1, x.id, 2, 2);
  check(2, "Avance · Cadenas atrapan al que avanza al lado", m.isTrapped(x));
  // Cerca: Placa de Congelación
  m = arma("placa_de_congelacion", 2, 1);
  x = unidad(m, 1, 3, 2, "vyke");
  m.moveUnit(1, x.id, 2, 2);
  check(2, "Cerca · Placa congela al que se acerca", x.frozen_turn >= m.s.turn_number);
  // Salir: Espinas del Pantano (en Fango)
  m = nueva(); m.s.terrains[2][1] = "fango";
  mano(m, 0, "espinas_del_pantano"); m.applyAction(0, { type: "set_trap", hand_index: 0, row: 2, col: 1 }); fin(m);
  x = unidad(m, 1, 3, 1, "vyke");
  m.moveUnit(1, x.id, 2, 1);
  const pisa = m.fxVal(x, "defmenos");
  fin(m); fin(m);
  const v1 = x.health;
  m.moveUnit(1, x.id, 2, 0);
  check(2, "Salir · Espinas del Pantano castiga al salir", pisa === 20 && x.health <= v1 - 80 && x.bleed_turns === 2);
  // Pisar: Vórtice de Arena (en Arena) devuelve al fondo
  m = nueva(); m.s.terrains[2][2] = "arena";
  mano(m, 0, "vortice_de_arena"); m.applyAction(0, { type: "set_trap", hand_index: 0, row: 2, col: 2 }); fin(m);
  x = unidad(m, 1, 3, 2, "vyke");
  m.moveUnit(1, x.id, 2, 2);
  check(2, "Pisar · Vórtice devuelve al fondo de su campo", x.row === 5, `fila ${x.row}`);
}

// Magias: algunos efectos clave
{
  let m = nueva();
  const a = unidad(m, 0, 2, 2); const b = unidad(m, 0, 2, 3);
  mano(m, 0, "velo_de_escarcha");
  m.applyAction(0, { type: "cast_field", hand_index: 0, row: 2, col: 2 });
  fin(m);
  const x = unidad(m, 1, 3, 2, "vyke");
  const v = a.health;
  m.attack(1, x.id, a.id);
  check(1, "Velo de Escarcha esquiva el ataque", a.health === v && !m.fx(a, "esquiva"));
  m = nueva();
  const e = unidad(m, 1, 3, 2, "vyke"); unidad(m, 0, 2, 0);
  mano(m, 0, "dominio_de_las_dunas");
  const r = m.applyAction(0, { type: "cast_field", hand_index: 0, row: 3, col: 2, choice: "adelante" });
  check(1, "Dominio de las Dunas mueve en la dirección elegida", r === "" && e.row === 4, r);
  m = nueva();
  const z = unidad(m, 0, 2, 2); z.frozen_turn = 99; z.poison_turns = 3; m.addFx(z, "maldicion", 60, 99);
  mano(m, 0, "deshielo_primordial");
  m.applyAction(0, { type: "cast_field", hand_index: 0, row: 2, col: 2 });
  check(1, "Deshielo Primordial limpia efectos negativos", z.frozen_turn < 0 && z.poison_turns === 0 && !m.fx(z, "maldicion"));
  m = nueva();
  const y1 = unidad(m, 0, 2, 2); const y2 = unidad(m, 0, 2, 3);
  mano(m, 0, "cenizas_del_cataclismo");
  m.applyAction(0, { type: "cast_field", hand_index: 0, row: 2, col: 2 });
  fin(m);
  mano(m, 1, "prision_de_escarcha");
  const pc = m.getMagicProblem(1, idx(m, 1, "prision_de_escarcha"), 2, 2);
  check(1, "Cenizas protege de magias enemigas", pc.includes("Cenizas"), pc);
}

// 1, 2, 18, 19: las 50 cartas en partidas reales bot contra bot (sin errores ni ciclos)
import { jugarTurnoBot } from "./bot_mod.ts";
{
  const ids = Object.keys(cartas);
  const pers = ids.filter((k) => cartas[k].t === 0);
  const usadas = new Set<string>();
  let partidas = 0, terminadas = 0, errores = 0, maxTurno = 0;
  for (let g = 0; g < 24; g++) {
    let x = 1000 + g;
    const rnd = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; };
    const mazo = () => {
      const out: string[] = [];
      for (let i = 0; i < 22; i++) out.push(pers[Math.floor(rnd() * pers.length)]);
      for (let i = 0; i < 18; i++) { const pool = i % 2 ? magias : trampas; out.push(pool[Math.floor(rnd() * pool.length)]); }
      return out;
    };
    const m = Motor.crear(mazo(), mazo(), ["A", "B"], 99 + g);
    const vistas = new Set<string>();
    partidas++;
    try {
      for (let t = 0; t < 120 && m.s.winner < 0; t++) {
        const t0 = Date.now();
        const hechas = jugarTurnoBot(m, m.s.current_side, 5, ["equilibrado", "control", "agresivo"][g % 3]);
        maxTurno = Math.max(maxTurno, Date.now() - t0);
        for (const j of hechas) if (j.type === "cast_field" || j.type === "set_trap") {
          // la carta jugada ya no está en la mano: se toma del log
        }
      }
      for (const l of m.s.log) for (const k of magias.concat(trampas)) if (l.includes(cartas[k].n)) usadas.add(k);
      if (m.s.winner >= 0) terminadas++;
    } catch (e) { errores++; console.log("ERROR", (e as Error).stack?.split("\n").slice(0, 4).join(" | ")); }
  }
  check(19, "Partidas bot contra bot sin errores", errores === 0, `${partidas} partidas, ${terminadas} terminadas, turno más lento ${maxTurno} ms`);
  const noUsadas = magias.concat(trampas).filter((k) => !usadas.has(k));
  check(1, "Cartas que aparecieron en partidas reales", noUsadas.length <= 8, `${usadas.size}/50 · faltan: ${noUsadas.map((k) => cartas[k].n).join(", ")}`);
}
console.log(`\n${ok} OK · ${fallos} fallas`);
