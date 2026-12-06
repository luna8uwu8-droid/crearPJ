import { Motor } from "./motor.ts";
import { DATOS } from "./datos.ts";
const ids = Object.keys(DATOS.cartas);
const personaje = ids.find((id) => (DATOS.cartas as any)[id].t === 0 || (DATOS.cartas as any)[id].tipo === 0) ?? ids[0];
const mazo = (n: number) => Array.from({ length: n }, () => personaje);
let ok = true;
const check = (nombre: string, cond: boolean) => { console.log((cond ? "OK   " : "FALLA") + " " + nombre); if (!cond) ok = false; };

// 1) Mazo diminuto: tras robar la mano inicial queda sin mazo y sin campo -> pierde.
let m = Motor.crear(mazo(3), mazo(40), ["Ana", "Beto"], 7);
m.checkWinner();
check("mazo de 3 cartas pierde al quedar sin mazo y sin campo", m.s.winner === 1);

// 2) Mazo normal: no pierde.
m = Motor.crear(mazo(40), mazo(40), ["Ana", "Beto"], 7);
m.checkWinner();
check("mazos de 40 siguen en juego", m.s.winner === -1);

// 3) Sin mazo pero con un personaje en el campo: no pierde.
m = Motor.crear(mazo(40), mazo(40), ["Ana", "Beto"], 7);
const p0 = m.s.players[0];
p0.deck = [];
m.s.units[0][2] = { ...JSON.parse(JSON.stringify({})), id: 999, card: personaje, side: 0, row: 0, col: 2, health: 5, max_health: 5,
  placed_turn: 1, attacked_this_turn: false, moved_this_turn: false, equipment: [], bonus_attack: 0, bonus_defense: 0, shield: 0,
  defense_penalty: 0, stunned_turn: -1, frozen_turn: -1, poison_turns: 0, burn_turns: 0, bleed_turns: 0, has_attacked: false,
  rooted_until: -1, trapped_until: -1, attack_penalty: 0, last_move_dir: [0, 0] };
m.checkWinner();
check("sin mazo pero con personaje en el campo sigue", m.s.winner === -1);

// 4) Se le saca el personaje: pierde.
m.s.units[0][2] = null;
m.checkWinner();
check("sin mazo y sin campo pierde", m.s.winner === 1);

// 5) Trampa escondida cuenta como carta en el campo.
m = Motor.crear(mazo(40), mazo(40), ["Ana", "Beto"], 7);
m.s.players[1].deck = [];
m.s.traps[4][1] = { card: personaje, side: 1, revealed: false };
m.checkWinner();
check("sin mazo pero con trampa escondida sigue", m.s.winner === -1);
m.s.traps[4][1] = null;
m.checkWinner();
check("sin mazo, sin personajes ni trampas pierde (gana el otro)", m.s.winner === 0);
if (!ok) throw new Error("fallaron pruebas");
