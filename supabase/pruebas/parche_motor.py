"""Reforma de Magias y Trampas (13/12/2026) sobre el motor del servidor (motor.ts)."""
import sys, re

p = sys.argv[1]
s = open(p, encoding='utf-8').read()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:120])
    s = s.replace(a, b)


def rep_between(start, end, new):
    """Reemplaza desde `start` (incluido) hasta `end` (excluido)."""
    global s
    i = s.index(start)
    j = s.index(end, i)
    s = s[:i] + new + s[j:]


# ----------------------------------------------------------------- tipos
rep('''  rooted_until: number; trapped_until: number; attack_penalty: number; last_move_dir: [number, number];
};''', '''  rooted_until: number; trapped_until: number; attack_penalty: number; last_move_dir: [number, number];
  /** Estados temporales de magias y trampas (reforma 13/12/2026): k = tipo, v = valor, until = último turno activo. */
  fx?: Fx[];
};
export type Fx = { k: string; v: number; until: number };''')
rep('''  turns_taken: number; played_card_this_turn: boolean; mulligan_this_turn: boolean;
};''', '''  turns_taken: number; played_card_this_turn: boolean; mulligan_this_turn: boolean;
  /** Límites por turno de la reforma: 1 magia y 1 trampa (independientes). */
  magia_turno?: boolean; trampa_turno?: boolean;
};''')
rep('''export type Trap = { card: string; side: number; revealed: boolean; stepped?: boolean };''',
    '''export type Trap = { card: string; side: number; revealed: boolean; stepped?: boolean;
  /** Turno en que se colocó: se habilita desde el turno siguiente. */
  puesta?: number; activada?: boolean };''')

rep('''const BLOCKING = ["muralla", "agujero"];''', '''const BLOCKING = ["muralla", "agujero"];
/** Condición de activación de cada trampa (reforma 13/12/2026). */
const TRAMPA_CONDICION: Record<string, string> = {
  losa: "pisar", fosa: "pisar", hielo_quebradizo: "pisar", sepulcro: "pisar", fragmentos: "pisar",
  mandibulas: "pisar", arenas: "pisar", vortice: "pisar", estacas: "pisar",
  corrosivo: "cerca", placa: "cerca", cristales: "cerca", runa: "cerca",
  espinas_pantano: "salir", ladera: "avance", cadenas: "avance", roca: "fila",
  raices_trampa: "defensa", maldita: "defensa", destierro: "defensa", boca: "directo",
  grieta: "invasion", emboscada: "invasion", espejo: "magia", niebla: "baja",
};
/** Objetivo de cada magia: aliada, enemiga, criatura (cualquiera), casilla o zona. */
const MAGIA_OBJETIVO: Record<string, string> = {
  erupcion: "criatura", raices: "aliada", terremoto: "zona", cristal: "aliada", muralla: "muro",
  pantano: "enemiga", lluvia: "zona", pozo: "enemiga", espinas: "aliada", descomposicion: "enemiga", llama: "zona",
  prision_escarcha: "enemiga", deshielo: "criatura", permafrost: "zona", marea: "zona",
  avalancha: "zona", manto_nieve: "zona", velo: "aliada", geiser: "aliada", cenizas: "zona",
  dunas: "criatura", tormenta: "zona", vientos: "zona", sepultura: "enemiga", dominio: "zona",
};
const DIRECCIONES = ["adelante", "atras", "izquierda", "derecha"];
const FX_NEGATIVOS = ["atkmenos", "defmenos", "maldicion", "corrosion", "corrupcion", "hundido", "sepultado"];
const FX_POSITIVOS = ["escudo", "esquirlas", "magma", "def", "anclada", "raiz", "espinas", "esquiva", "oculta"];''')

rep('''  cristal: "Cristal", tormenta: "Tormenta de arena", cenizas: "Cenizas", resbaladizo: "Hielo resbaladizo",
  muralla: "Muralla", agujero: "Agujero",''', '''  cristal: "Cristal", tormenta: "Tormenta de arena", cenizas: "Cenizas", resbaladizo: "Hielo resbaladizo",
  muralla: "Muralla", agujero: "Agujero", sellado: "Hielo sellado", camuflaje: "Camuflaje",''')

# ----------------------------------------------------------------- jugadores nuevos
rep('''        played_card_this_turn: false, mulligan_this_turn: false,
      });''', '''        played_card_this_turn: false, mulligan_this_turn: false, magia_turno: false, trampa_turno: false,
      });''')

# ----------------------------------------------------------------- estadísticas
rep('''  effectiveAttack(u: Unit) {
    const percent = this.featureAttackPercent(u);
    const base = this.card(u).a + u.bonus_attack + this.keywordAttackBonus(u) - u.attack_penalty;
    return Math.max(0, Math.trunc(gdRound((base * (100 + percent)) / 100)));
  }
  effectiveDefense(u: Unit) {
    let base = Math.max(0, this.card(u).d + u.bonus_defense - u.defense_penalty);
    base += this.featureDefenseBonus(u);
    return Math.max(0, Math.trunc(gdRound(base)));
  }''', '''  effectiveAttack(u: Unit) {
    const percent = this.featureAttackPercent(u) + this.fxVal(u, "atkpct");
    const base = this.card(u).a + u.bonus_attack + this.keywordAttackBonus(u) - u.attack_penalty
      - this.fxVal(u, "atkmenos") - this.fxVal(u, "maldicion");
    return Math.max(0, Math.trunc(gdRound((base * (100 + percent)) / 100)));
  }
  effectiveDefense(u: Unit) {
    let base = Math.max(0, this.card(u).d + u.bonus_defense - u.defense_penalty);
    base += this.featureDefenseBonus(u) + this.fxVal(u, "def") - this.fxVal(u, "defmenos") - this.fxVal(u, "corrosion");
    return Math.max(0, Math.trunc(gdRound(base)));
  }

  // ----- Estados temporales (reforma 13/12/2026) -----
  fx(u: Unit, k: string): Fx | null {
    const f = (u.fx ?? []).find((x) => x.k === k);
    return f && f.until >= this.s.turn_number ? f : null;
  }
  fxVal(u: Unit, k: string) {
    return this.fx(u, k)?.v ?? 0;
  }
  addFx(u: Unit, k: string, v: number, until: number) {
    if (!u.fx) u.fx = [];
    u.fx = u.fx.filter((x) => x.k !== k);
    u.fx.push({ k, v, until });
  }
  removeFx(u: Unit, k: string) {
    if (u.fx) u.fx = u.fx.filter((x) => x.k !== k);
  }
  expireFx(u: Unit) {
    if (u.fx && u.fx.length) u.fx = u.fx.filter((x) => x.until >= this.s.turn_number);
  }
  /** Hasta el final del próximo turno del rival de `side`. */
  untilRivalTurn(side: number) {
    return this.s.turn_number + (this.s.current_side === side ? 1 : 2);
  }
  /** Protecciones de `side` que cubren los próximos `n` turnos del rival (terminan al empezar el turno propio siguiente). */
  rivalTurns(side: number, n: number) {
    return this.s.turn_number + (this.s.current_side === side ? 2 * n - 1 : 2 * n);
  }
  /** No puede curarse (Descomposición del Suelo). */
  canHeal(u: Unit) {
    return !this.fx(u, "corrupcion");
  }''')

rep('''  isHidden(u: Unit) {
    return this.hasKw(u, "sigilo") && !u.has_attacked;
  }''', '''  isHidden(u: Unit) {
    return (this.hasKw(u, "sigilo") && !u.has_attacked) || !!this.fx(u, "oculta");
  }''')

# ----------------------------------------------------------------- casillas prohibidas al rival
rep('''    if (!inBounds(row, col) || this.getUnit(row, col) !== null || this.isBlocked(row, col)) return "Esa casilla no está libre.";
    if (pl.mana < c.c) return `Te falta maná (${pl.mana} de ${c.c}).`;''', '''    if (!inBounds(row, col) || this.getUnit(row, col) !== null || this.isBlocked(row, col)) return "Esa casilla no está libre.";
    if (pl.mana < c.c) return `Te falta maná (${pl.mana} de ${c.c}).`;
    const sello = this.cellSealedFor(side, row, col);
    if (sello) return sello;''')

# ----------------------------------------------------------------- reinicio de límites por turno
rep('''    pl.played_card_this_turn = false;
    pl.mulligan_this_turn = false;
    const manaBefore = pl.mana;''', '''    pl.played_card_this_turn = false;
    pl.mulligan_this_turn = false;
    pl.magia_turno = false;
    pl.trampa_turno = false;
    const manaBefore = pl.mana;''')
rep('''    this.expireGrimoire();
    this.returnBanished(this.s.current_side);''', '''    this.expireGrimoire();
    for (const u of this.getUnits()) this.expireFx(u);
    this.returnBanished(this.s.current_side);''')

# ----------------------------------------------------------------- curaciones bloqueadas por Corrupción
rep('''    if (this.hasKw(u, "regeneracion") && u.health < u.max_health) {''',
    '''    if (this.fx(u, "sepultado")) return;   // Sepulcro de Hielo: sus habilidades al empezar el turno no actúan
    if (this.hasKw(u, "regeneracion") && u.health < u.max_health && this.canHeal(u)) {''')
rep('''    if (this.hasKw(u, "drenaje") && dealt > 0) {''', '''    if (this.hasKw(u, "drenaje") && dealt > 0 && this.canHeal(u)) {''')
rep('''      if (this.hasKw(killer, "saciedad") && killer.health < killer.max_health) {''',
    '''      if (this.hasKw(killer, "saciedad") && killer.health < killer.max_health && this.canHeal(killer)) {''')

# ----------------------------------------------------------------- daño: reducciones y escudos temporales
rep('''    } else if (this.hasKw(u, "resistencia")) amount = Math.ceil(amount / 2);
    amount = Math.max(0, amount);
    if (u.shield > 0 && amount > 0) {''', '''    } else if (this.hasKw(u, "resistencia")) amount = Math.ceil(amount / 2);
    if (fromAttack && amount > 0) {
      const red = this.attackReduction(u);
      if (red > 0) amount = Math.ceil((amount * (100 - red)) / 100);
    }
    amount = Math.max(0, amount);
    const temp = this.fx(u, "escudo");
    if (temp && temp.v > 0 && amount > 0) {
      const absorbed = Math.min(temp.v, amount);
      temp.v -= absorbed;
      amount -= absorbed;
      this.log(`El escudo de ${this.card(u).n} absorbe ${absorbed}${temp.v <= 0 ? " y se rompe" : ""}.`);
      if (temp.v <= 0) this.removeFx(u, "escudo");
    }
    if (u.shield > 0 && amount > 0) {''')

# ----------------------------------------------------------------- ataques: trampas de defensa y reacciones
rep('''    u.attacked_this_turn = true;
    u.has_attacked = true;
    const damage = this.effectiveAttack(u);
    const rival = this.player(opponentOf(side));
    this.arcaneDrain(u);
    if (!target) {''', '''    u.attacked_this_turn = true;
    u.has_attacked = true;
    // Reforma 13/12/2026: trampas que responden a un ataque.
    const respuesta = this.attackTraps(u, target);
    if (respuesta.cancel || !this.alive(u)) {
      this.bleed(u);
      this.checkWinner();
      return "";
    }
    if (target && this.fx(target, "esquiva")) {
      this.removeFx(target, "esquiva");
      this.log(`${this.card(target).n} esquiva el ataque de ${this.card(u).n} (Velo de Escarcha).`);
      this.emit("attack_unit", { side, row: target.row, col: target.col, damage: 0, attacker_row: u.row, attacker_col: u.col, counter: 0, healed: 0, esquiva: true });
      this.bleed(u);
      return "";
    }
    let damage = this.effectiveAttack(u);
    if (respuesta.halve) damage = Math.ceil(damage / 2);
    const rival = this.player(opponentOf(side));
    this.arcaneDrain(u);
    if (!target) {''')
rep('''    const defense = this.hasKw(u, "perforacion") ? 0 : this.effectiveDefense(target);
    const dealt = this.damage(target, Math.max(0, damage - defense), true);''', '''    const defense = this.hasKw(u, "perforacion") ? 0 : this.effectiveDefense(target);
    const teniaEscudo = !!this.fx(target, "escudo");
    const dealt = this.damage(target, Math.max(0, damage - defense), true);
    this.attackReactions(u, target, teniaEscudo);''')

# ----------------------------------------------------------------- invocaciones en tu campo
rep('''    this.emit("place", { side, row, col });
    this.onEnterKeywords(u);
    this.onEnter(u);
    this.checkWinner();
    return "";
  }''', '''    this.emit("place", { side, row, col });
    this.onEnterKeywords(u);
    this.onEnter(u);
    if (this.alive(u) && !isOwnField(side, row)) this.invasionTraps(u);
    this.checkWinner();
    return "";
  }''')

# ----------------------------------------------------------------- muertes: Niebla Venenosa
rep('''    this.s.units[u.row][u.col] = null;
    this.emit("destroy", { side: u.side, row: u.row, col: u.col });
    this.sendToGraveyard(u.card, u.side, killerSide);''', '''    this.s.units[u.row][u.col] = null;
    this.emit("destroy", { side: u.side, row: u.row, col: u.col });
    this.sendToGraveyard(u.card, u.side, killerSide);
    this.deathTraps(u);''')

# ----------------------------------------------------------------- inicio de turno: estados que avanzan
rep('''        case "maldita":
          if (enemy) { u.attack_penalty += f.value; this.log(`${this.card(u).n} pierde ${f.value} de ataque (Tierra maldita).`); }
          break;
      }
    }
  }''', '''      }
    }
    if (!this.alive(u)) return;
    const mal = this.fx(u, "maldicion");
    if (mal && mal.v < 90) { mal.v = Math.min(90, mal.v + 30); this.log(`${this.card(u).n} sufre la maldición: −${mal.v} de ataque.`); }
    const cor = this.fx(u, "corrosion");
    if (cor && cor.v < 75) { cor.v = Math.min(75, cor.v + 25); this.log(`${this.card(u).n} se corroe: −${cor.v} de defensa.`); }
    const corr = this.fx(u, "corrupcion");
    if (corr) this.effectDamage(u, corr.v, "Descomposición del Suelo");
    if (!this.alive(u)) return;
    const hund = this.fx(u, "hundido");
    if (hund && this.terrain(u.row, u.col) === "fango") this.effectDamage(u, hund.v, "Furia de las Profundidades");
  }''')

# fuego: Llama Subterránea daña a los enemigos que terminan su turno ahí (ya existe en onTurnEnd).

# ----------------------------------------------------------------- reducciones de ataque por casilla
rep('''  featureAttackPercent(u: Unit) {
    let percent = 0;
    for (const f of this.features(u.row, u.col)) {
      if (f.kind === "tormenta" && f.side !== u.side) percent -= f.value;
      else if (f.kind === "cenizas" && f.side !== u.side) percent -= f.value;
    }
    return percent;
  }''', '''  featureAttackPercent(u: Unit) {
    let percent = 0;
    for (const f of this.features(u.row, u.col)) {
      if (f.kind === "tormenta" && f.side !== u.side) percent -= f.value;
    }
    return percent;
  }
  /** % menos de daño de ataques: Cenizas del Cataclismo (zona) y Bóveda de Granito (muralla al lado). */
  attackReduction(u: Unit) {
    let red = 0;
    const ash = this.findFeature(u.row, u.col, "cenizas");
    if (ash && ash.side === u.side) red = Math.max(red, ash.value);
    for (const [c, r] of this.neighbors8(u.row, u.col)) {
      const wall = this.findFeature(r, c, "muralla");
      if (wall && wall.side === u.side && wall.value > 0) { red = Math.max(red, wall.value); break; }
    }
    return Math.min(red, 60);
  }
  /** Protegida de las magias del rival (Cenizas del Cataclismo). */
  magicShielded(u: Unit, caster: number) {
    const ash = this.findFeature(u.row, u.col, "cenizas");
    return !!ash && ash.side === u.side && u.side !== caster;
  }
  /** Llama Subterránea y Maldición del Permafrost: el rival no invoca ni esconde trampas ahí. */
  cellSealedFor(side: number, row: number, col: number): string {
    for (const f of this.features(row, col)) {
      if (f.side === side) continue;
      if (f.kind === "fuego") return "Esa casilla está en llamas: no podés usarla.";
      if (f.kind === "sellado") return "Esa casilla está sellada por el hielo: no podés usarla.";
    }
    return "";
  }''')

# ----------------------------------------------------------------- desplazamientos: Anclada
rep('''  relocate(u: Unit, row: number, col: number, chain = 0): boolean {
    if (!this.alive(u) || !this.isFree(row, col)) return false;''', '''  relocate(u: Unit, row: number, col: number, chain = 0): boolean {
    if (!this.alive(u) || !this.isFree(row, col)) return false;
    if (this.fx(u, "anclada") && this._dueno >= 0 && this._dueno !== u.side) {
      this.log(`${this.card(u).n} está anclada: no se mueve.`);
      return false;
    }''')

# ----------------------------------------------------------------- magias: problema y límite
rep('''    if (!isFieldMagic(c)) return "Esa carta no es una Magia del Grimorio.";
    if (pl.mana < c.c) return `Te falta maná (${pl.mana} de ${c.c}).`;
    return this.magicTargetProblem(id, row, col, choice);''', '''    if (!isFieldMagic(c)) return "Esa carta no es una Magia del Grimorio.";
    if (pl.magia_turno) return "Ya usaste una magia este turno (máximo 1 por turno).";
    return this.magicTargetProblem(id, row, col, choice, side);''')
rep('''    const c = cardOf(id);
    pl.mana -= c.c;
    pl.played_card_this_turn = true;
    this.log(`${this.name(side)} lanza ${c.n}.`);''', '''    const c = cardOf(id);
    pl.magia_turno = true;
    pl.played_card_this_turn = true;
    this.log(`${this.name(side)} lanza ${c.n}.`);''')
rep('''    if (!isTrap(c)) return "Esa carta no es una Trampa.";
    if (pl.mana < c.c) return `Te falta maná (${pl.mana} de ${c.c}).`;''', '''    if (!isTrap(c)) return "Esa carta no es una Trampa.";
    if (pl.trampa_turno) return "Ya colocaste una trampa este turno (máximo 1 por turno).";''')
rep('''    const id = pl.hand.splice(hi, 1)[0];
    pl.mana -= cardOf(id).c;
    pl.played_card_this_turn = true;
    this.s.traps[row][col] = { card: id, side, revealed: false };''', '''    const id = pl.hand.splice(hi, 1)[0];
    pl.trampa_turno = true;
    pl.played_card_this_turn = true;
    this.s.traps[row][col] = { card: id, side, revealed: false, puesta: this.s.turn_number, activada: false };''')

# ----------------------------------------------------------------- vientos/camuflaje se maneja en resolveMagicInner nuevo

# ----------------------------------------------------------------- onEnter / onLeave: disparadores nuevos
rep_between('''    if (!this.alive(u) || u.row !== row || u.col !== col) return;
    const trap = this.getTrap(row, col);
    if (trap && trap.side !== u.side) {''', '''  onLeave(u: Unit) {''', '''    if (!this.alive(u) || u.row !== row || u.col !== col) return;
    this.stepTraps(u, chain);
  }
''')
rep('''  onLeave(u: Unit) {
    const trap = this.getTrap(u.row, u.col);
    if (!trap || trap.side === u.side) return;
    if (gLogic(trap.card) === "espinas_pantano") this.triggerTrap(u.row, u.col, u, 0);
  }''', '''  onLeave(u: Unit) {
    const trap = this.getTrap(u.row, u.col);
    if (!trap || trap.side === u.side || !this.trapArmed(trap)) return;
    if (gLogic(trap.card) === "espinas_pantano" && trap.stepped) {
      this.removeFx(u, "defmenos");
      this.triggerTrap(u.row, u.col, u, 0);
    }
  }

  // ----- Disparadores de trampas (reforma 13/12/2026) -----
  trapArmed(t: Trap) {
    return !t.activada && (t.puesta === undefined || t.puesta < this.s.turn_number);
  }
  /** Trampas enemigas de `side` habilitadas que cumplen `cond`, en orden fijo. */
  armedTraps(enemyOf: number, cond: string): [number, number, Trap][] {
    const out: [number, number, Trap][] = [];
    const rows = [...Array(ROWS).keys()];
    if (enemyOf === 1) rows.reverse();   // de la fila más cercana al rival a la más lejana
    for (const r of rows) for (let c = 0; c < COLS; c++) {
      const t = this.s.traps[r][c];
      if (t && t.side !== enemyOf && this.trapArmed(t) && (TRAMPA_CONDICION[gLogic(t.card)] ?? "pisar") === cond) out.push([r, c, t]);
    }
    return out;
  }
  stepTraps(u: Unit, chain: number) {
    const row = u.row, col = u.col;
    const near = (r: number, c: number) => Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1;
    const forwardMove = u.last_move_dir[1] === forward(u.side) && u.last_move_dir[0] === 0;
    // Salir: Espinas del Pantano queda marcada al pisarla.
    const own = this.getTrap(row, col);
    if (own && own.side !== u.side && this.trapArmed(own) && gLogic(own.card) === "espinas_pantano" && !own.stepped) {
      own.stepped = true;
      this.addFx(u, "defmenos", gValue(own.card, "defensa", 20), this.s.turn_number + 40);
      this.log(`${this.card(u).n} pisa un suelo pantanoso: −${gValue(own.card, "defensa", 20)} de defensa.`);
    }
    const lista: [number, number, Trap][] = [
      ...this.armedTraps(u.side, "pisar").filter(([r, c]) => r === row && c === col),
      ...this.armedTraps(u.side, "cerca").filter(([r, c]) => near(r, c)),
      ...(forwardMove ? this.armedTraps(u.side, "avance").filter(([r, c]) => near(r, c)) : []),
      ...this.armedTraps(u.side, "fila").filter(([r]) => r === row),
    ];
    for (const [r, c, t] of lista) {
      if (!this.alive(u) || u.row !== row || u.col !== col) return;
      if (this.getTrap(r, c) !== t || !this.trapArmed(t)) continue;
      this.triggerTrap(r, c, u, chain);
    }
  }
  /** Defensa y ataque directo. Devuelve si el ataque se anula o hace la mitad de daño. */
  attackTraps(attacker: Unit, target: Unit | null): { cancel: boolean; halve: boolean } {
    const res = { cancel: false, halve: false };
    if (!target) {
      for (const [r, c, t] of this.armedTraps(attacker.side, "directo")) {
        if (!this.alive(attacker) || this.getTrap(r, c) !== t) continue;
        this.triggerTrap(r, c, attacker, 0);
        res.cancel = true;
        return res;
      }
      return res;
    }
    const near = (r: number, c: number) => Math.abs(r - target.row) <= 1 && Math.abs(c - target.col) <= 1;
    for (const [r, c, t] of this.armedTraps(attacker.side, "defensa").filter(([r, c]) => near(r, c))) {
      if (!this.alive(attacker) || !this.alive(target) || this.getTrap(r, c) !== t) continue;
      const logic = gLogic(t.card);
      this.triggerTrap(r, c, attacker, 0, target);
      if (logic === "destierro") { res.cancel = true; return res; }
      if (logic === "raices_trampa") res.halve = true;
    }
    return res;
  }
  /** Lo que hacen las magias defensivas de la criatura atacada. */
  attackReactions(attacker: Unit, target: Unit, teniaEscudo: boolean) {
    if (!this.alive(attacker)) return;
    const nm = this.card(target).n;
    const magma = this.fx(target, "magma");
    if (magma) this.statusDamage(attacker, magma.v, `la lava de ${nm}`, target.side);
    if (!this.alive(attacker)) return;
    const esp = this.fx(target, "espinas");
    if (esp) {
      this.statusDamage(attacker, esp.v, `las espinas de ${nm}`, target.side);
      if (this.alive(attacker) && !this.hasKw(attacker, "inmunidad")) attacker.bleed_turns = Math.max(attacker.bleed_turns, 1);
    }
    if (!this.alive(attacker)) return;
    const esq = this.fx(target, "esquirlas");
    if (esq && teniaEscudo && !this.fx(target, "escudo")) {
      this.removeFx(target, "esquirlas");
      this.statusDamage(attacker, esq.v, `las esquirlas del cristal de ${nm}`, target.side);
    }
    if (!this.alive(attacker)) return;
    if (this.fx(target, "raiz")) {
      this.removeFx(target, "raiz");
      this.root(attacker, 1, "Raíces del Viejo Mundo");
    }
  }
  /** Invasión: el rival invoca en tu campo. */
  invasionTraps(u: Unit) {
    const row = u.row, col = u.col;
    for (const [r, c, t] of this.armedTraps(u.side, "invasion")) {
      if (!this.alive(u)) return;
      if (this.getTrap(r, c) !== t) continue;
      const logic = gLogic(t.card);
      const ok = logic === "emboscada" ? c === col : Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1;
      if (ok) this.triggerTrap(r, c, u, 0);
    }
  }
  /** Baja: muere una criatura del dueño de la trampa en su zona 3x3. */
  deathTraps(u: Unit) {
    for (const [r, c, t] of this.armedTraps(opponentOf(u.side), "baja")) {
      if (t.side !== u.side || this.getTrap(r, c) !== t) continue;
      if (Math.abs(r - u.row) > 1 || Math.abs(c - u.col) > 1) continue;
      this.triggerTrap(r, c, u, 0);
    }
  }''')

# ----------------------------------------------------------------- magias: objetivo
rep_between('''  magicTargetProblem(id: string, row: number, col: number, choice = ""): string {''', '''  resolveMagic(side: number, id: string, row: number, col: number, choice = "") {''', '''  magicTargetProblem(id: string, row: number, col: number, choice = "", side = -1): string {
    if (!inBounds(row, col)) return "Elegí una casilla del campo.";
    const c = cardOf(id);
    const logic = gLogic(id);
    if (!logic) return `${c.n} no tiene efecto cargado en el Grimorio.`;
    if (!gTerrains(id).includes(this.terrain(row, col))) return `${c.n} se lanza sobre ${terrainListText(id)}.`;
    const u = this.getUnit(row, col);
    const caster = side >= 0 ? side : this.s.current_side;
    const objetivo = MAGIA_OBJETIVO[logic] ?? "zona";
    if (objetivo === "aliada" && (!u || u.side !== caster)) return `${c.n} se lanza sobre una criatura tuya.`;
    if (objetivo === "enemiga" && (!u || u.side === caster)) return `${c.n} se lanza sobre una criatura enemiga.`;
    if (objetivo === "criatura" && !u) return `${c.n} se lanza sobre una criatura.`;
    if (u && u.side !== caster && objetivo !== "zona" && this.magicShielded(u, caster))
      return `${this.card(u).n} está protegida por las Cenizas: tus magias no la alcanzan.`;
    switch (logic) {
      case "muralla": {
        if (u || this.getTrap(row, col) !== null || this.isBlocked(row, col)) return "La muralla se levanta en una casilla vacía.";
        if (!isOwnField(caster, row)) return "La muralla se levanta en tu campo.";
        if (!this.neighbors8(row, col).some(([cc, rr]) => this.getUnit(rr, cc)?.side === caster))
          return "La muralla tiene que quedar al lado de una criatura tuya.";
        break;
      }
      case "terremoto":
        if (this.getUnits(caster).length < 2) return "Terremoto Colosal requiere 2 o más criaturas tuyas en el campo.";
        break;
      case "pozo":
        if (this.terrain(row, col) !== "fango") return "Furia de las Profundidades se lanza sobre un enemigo que esté en Fango.";
        break;
      case "dunas": {
        if (!DIRECCIONES.includes(choice)) return "Elegí hacia dónde mover la criatura.";
        const [nr, nc] = this.dunesTarget(caster, row, col, choice);
        if (!this.isFree(nr, nc)) return "No hay lugar en esa dirección.";
        if (u && u.side !== caster && this.fx(u, "anclada")) return `${this.card(u).n} está anclada: no se puede mover.`;
        break;
      }
      case "geiser":
        if (!this.isFree(row - forward(caster), col)) return "Detrás de esa criatura no hay una casilla libre para el géiser.";
        break;
      case "dominio":
        if (choice && !CHOOSABLE_TERRAINS.includes(choice)) return "Elegí un suelo válido.";
        break;
    }
    return "";
  }
  /** Destino de Dominio de las Dunas según la dirección vista por quien la lanza. */
  dunesTarget(side: number, row: number, col: number, dir: string): [number, number] {
    const f = forward(side);
    switch (dir) {
      case "adelante": return [row + f, col];
      case "atras": return [row - f, col];
      case "izquierda": return [row, col - f];
      default: return [row, col + f];
    }
  }
''')

# ----------------------------------------------------------------- magias: efectos nuevos
rep_between('''  resolveMagicInner(side: number, id: string, row: number, col: number, choice = "") {''', '''  spellDamage(caster: number, u: Unit, amount: number, source: string) {''', r'''  resolveMagicInner(side: number, id: string, row: number, col: number, choice = "") {
    const logic = gLogic(id);
    const cells = this.areaCells(gArea(id), row, col);
    const rounds = gDuration(id);
    const dmg = gValue(id, "dano");
    const turns = gValue(id, "turnos", 1);
    const terrains = gTerrains(id);
    const enCasilla = this.getUnit(row, col);
    const target = enCasilla && enCasilla.side !== side ? enCasilla : null;
    const ally = enCasilla && enCasilla.side === side ? enCasilla : null;
    const name = cardOf(id).n;
    const tid = (r: number, c: number) => this.terrain(r, c);
    const enemyIn = (r: number, c: number) => {
      const u = this.getUnit(r, c);
      return u && u.side !== side && !this.magicShielded(u, side) ? u : null;
    };
    const allyIn = (r: number, c: number) => {
      const u = this.getUnit(r, c);
      return u && u.side === side ? u : null;
    };
    const rr = (n: number) => this.roundLimit(n);
    // Espejo de Escarcha: anula la magia que alcance su casilla o a una criatura suya de al lado.
    const alcance: [number, number][] = [...cells];
    if (!alcance.some(([c, r]) => c === col && r === row)) alcance.push([col, row]);
    for (const [c, r] of alcance) {
      const candidatos: [number, number][] = [[c, r], ...this.neighbors8(r, c)];
      for (const [tc, tr] of candidatos) {
        const trap = this.getTrap(tr, tc);
        if (!trap || trap.side === side || !this.trapArmed(trap) || gLogic(trap.card) !== "espejo") continue;
        const propia = this.getUnit(r, c);
        if ((tc === c && tr === r) || (propia && propia.side === trap.side)) {
          this.reflect(side, id, [tc, tr], trap);
          return;
        }
      }
    }
    switch (logic) {
      // ---------------- TIERRA ----------------
      case "erupcion":
        this.setTerrain(row, col, "volcanico");
        if (target) this.spellDamage(side, target, dmg, name);
        else if (ally) {
          this.addFx(ally, "escudo", gValue(id, "escudo", 120), this.rivalTurns(side, 2));
          this.addFx(ally, "magma", gValue(id, "reflejo", 40), this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} se cubre de lava endurecida: escudo de ${gValue(id, "escudo", 120)}.`);
        }
        break;
      case "raices":
        if (ally) {
          this.addFx(ally, "def", gValue(id, "defensa", 40), this.rivalTurns(side, 2));
          this.addFx(ally, "anclada", 1, this.rivalTurns(side, 2));
          this.addFx(ally, "raiz", 1, this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} echa raíces: +${gValue(id, "defensa", 40)} de defensa y no puede ser desplazada.`);
        }
        break;
      case "terremoto":
        for (const [c, r] of cells) {
          const e = enemyIn(r, c);
          if (e) { this.spellDamage(side, e, dmg, name); if (this.alive(e)) this.stun(e, turns, name); }
          const a = allyIn(r, c);
          if (a) this.addFx(a, "def", gValue(id, "defensa", 30), this.untilRivalTurn(side));
          this.emit("terrain", { row: r, col: c, terrain: tid(r, c) });
        }
        break;
      case "cristal":
        if (ally) {
          this.addFx(ally, "escudo", gValue(id, "escudo", 150), this.rivalTurns(side, 2));
          this.addFx(ally, "esquirlas", gValue(id, "reflejo", 50), this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} queda envuelta en cristal: escudo de ${gValue(id, "escudo", 150)}.`);
        }
        break;
      case "muralla": this.addFeature(row, col, "muralla", side, rounds, gValue(id, "reduccion", 25)); break;
      // ---------------- FANGO ----------------
      case "pantano":
        if (target) {
          const yaFango = tid(row, col) === "fango";
          this.setTerrain(row, col, "fango");
          this.addFx(target, "atkmenos", Math.round(this.effectiveAttack(target) * gValue(id, "porcentaje", 25) / 100), this.ownerTurnLimit(target.side, 1));
          this.root(target, 1, name);
          if (yaFango) this.addFx(target, "defmenos", gValue(id, "defensa", 30), this.ownerTurnLimit(target.side, 2));
        }
        break;
      case "lluvia":
        for (const [c, r] of cells) {
          if (terrains.includes(tid(r, c))) this.setTerrain(r, c, "fango");
          const e = enemyIn(r, c);
          if (e) this.addFx(e, "defmenos", gValue(id, "defensa", 20), this.ownerTurnLimit(e.side, 2));
          this.addFeature(r, c, "camuflaje", side, 2);
        }
        break;
      case "pozo":
        if (target) {
          this.trapUnit(target, 1, name);
          this.addFx(target, "hundido", dmg || 30, this.ownerTurnLimit(target.side, 2));
        }
        break;
      case "espinas":
        if (ally) {
          this.addFx(ally, "espinas", dmg, this.rivalTurns(side, 2));
          this.log(`${this.card(ally).n} se cubre de espinas.`);
        }
        break;
      case "descomposicion":
        if (target) {
          this.addFx(target, "corrupcion", dmg, this.ownerTurnLimit(target.side, gValue(id, "turnos", 3)));
          this.log(`${this.card(target).n} empieza a descomponerse: no puede curarse.`);
        }
        break;
      case "llama":
        for (const [c, r] of cells) this.addFeature(r, c, "fuego", side, rounds, dmg);
        this.log("El suelo arde: el rival no puede invocar ni esconder trampas ahí.");
        break;
      // ---------------- HIELO ----------------
      case "prision_escarcha":
        if (target) this.freeze(target, tid(row, col) === "hielo" ? turns + 1 : turns, name);
        break;
      case "deshielo":
        if (enCasilla && enCasilla.side === side) {
          const u = enCasilla;
          u.frozen_turn = -1; u.rooted_until = -1; u.trapped_until = -1; u.stunned_turn = -1;
          u.poison_turns = 0; u.burn_turns = 0; u.bleed_turns = 0; u.attack_penalty = 0; u.defense_penalty = 0;
          for (const k of FX_NEGATIVOS) this.removeFx(u, k);
          this.log(`${this.card(u).n} queda libre de todo efecto negativo.`);
        } else if (target) {
          target.shield = 0;
          for (const k of FX_POSITIVOS) this.removeFx(target, k);
          this.log(`${this.card(target).n} pierde sus escudos y bonificaciones.`);
        }
        this.setTerrain(row, col, "fango");
        break;
      case "permafrost":
        for (const [c, r] of cells) {
          if (!terrains.includes(tid(r, c)) && tid(r, c) !== "hielo") continue;
          this.setTerrain(r, c, "hielo", rounds);
          this.addFeature(r, c, "sellado", side, rounds);
          const e = enemyIn(r, c);
          if (e) {
            e.rooted_until = Math.max(e.rooted_until, rr(rounds));
            this.log(`${this.card(e).n} queda atrapada en el permafrost.`);
          }
        }
        break;
      case "marea":
        for (const [c, r] of cells) {
          const e = enemyIn(r, c);
          const suelo = tid(r, c);
          if (suelo === "fango") this.setTerrain(r, c, "hielo");
          if (!e) continue;
          if (suelo === "fango" || suelo === "hielo") this.freeze(e, turns, name);
          else this.root(e, turns, name);
        }
        break;
      // ---------------- NIEVE ----------------
      case "avalancha":
        this.avalanche(side, col, dmg, gValue(id, "dano_choque"), name, true);
        for (let r = 0; r < ROWS; r++) {
          const a = allyIn(r, col);
          if (a) this.addFx(a, "oculta", 1, this.untilRivalTurn(side));
        }
        break;
      case "manto_nieve":
        for (const [c, r] of cells) {
          if (terrains.includes(tid(r, c))) this.setTerrain(r, c, "nieve");
          const a = allyIn(r, c);
          if (a) this.addFx(a, "oculta", 1, this.untilRivalTurn(side));
          this.addFeature(r, c, "camuflaje", side, rounds);
        }
        this.log("La nieve oculta a tus criaturas y tus trampas.");
        break;
      case "velo":
        if (ally) { this.addFx(ally, "esquiva", 1, this.rivalTurns(side, 2)); this.log(`${this.card(ally).n} se envuelve en escarcha: esquivará el próximo ataque.`); }
        break;
      case "geiser":
        if (ally) {
          const [oc, orow] = [col, row];
          this.relocate(ally, row - forward(side), col);
          for (const [c, r] of this.neighbors8(orow, oc)) {
            const e = enemyIn(r, c);
            if (e) this.spellDamage(side, e, dmg, name);
          }
        }
        break;
      case "cenizas":
        for (const [c, r] of cells) this.addFeature(r, c, "cenizas", side, rounds, gValue(id, "porcentaje", 30));
        this.log("Las cenizas cubren a tus criaturas: reciben menos daño y las magias enemigas no las alcanzan.");
        break;
      // ---------------- ARENA ----------------
      case "dunas":
        if (enCasilla) {
          const [nr, nc] = this.dunesTarget(side, row, col, choice);
          if (this.relocate(enCasilla, nr, nc)) {
            this.log(`${this.card(enCasilla).n} es arrastrada por la arena.`);
            this.setTerrain(row, col, "arena");
          }
        }
        break;
      case "tormenta":
        for (const [c, r] of cells) {
          if (["tierra", "nieve"].includes(tid(r, c))) this.setTerrain(r, c, "arena");
          this.addFeature(r, c, "tormenta", side, rounds, gValue(id, "porcentaje"));
          const trap = this.getTrap(r, c);
          if (trap && trap.side !== side && !trap.revealed) {
            trap.revealed = true;
            this.log(`La tormenta descubre ${cardOf(trap.card).n}.`);
            this.emit("trap_reveal", { row: r, col: c, name: cardOf(trap.card).n, side: trap.side });
          }
        }
        break;
      case "vientos":
        for (const [c, r] of cells) {
          if (tid(r, c) === "tierra") this.setTerrain(r, c, "arena");
          const trap = this.getTrap(r, c);
          if (!trap || trap.side === side) continue;
          const hidden = this.findFeature(r, c, "camuflaje") ?? this.findFeature(r, c, "nieve_profunda");
          if (hidden && hidden.side === trap.side) continue;
          this.removeTrap(r, c);
          this.player(trap.side).graveyard.push(trap.card);
          this.log(`El viento descubre y desarma ${cardOf(trap.card).n}.`);
          this.emit("trap", { row: r, col: c, name: cardOf(trap.card).n, side: trap.side, disarmed: true });
        }
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const e = enemyIn(row + dr, col + dc);
          if (e && this.relocate(e, row + 2 * dr, col + 2 * dc)) this.log(`El viento empuja a ${this.card(e).n}.`);
        }
        break;
      case "sepultura":
        if (target) {
          this.setTerrain(row, col, "arena");
          this.trapUnit(target, 1, name);
          this.addFeature(row, col, "arena_movediza", side, rounds || 2, 1);
        }
        break;
      case "dominio": {
        const t = CHOOSABLE_TERRAINS.includes(choice) ? choice : "tierra";
        for (const [c, r] of cells) {
          this.setTerrain(r, c, t);
          const a = allyIn(r, c);
          if (a && a.placed_turn !== this.s.turn_number) a.moved_this_turn = false;
        }
        this.log(`Dominio Elemental: ${cells.length} casillas se vuelven ${terrainName(t)} y tus criaturas ahí pueden volver a moverse.`);
        break;
      }
    }
  }
''')

# spellDamage: las Cenizas ya no reducen a la mitad; protegen al bando que las lanzó.
rep('''  spellDamage(caster: number, u: Unit, amount: number, source: string) {
    if (!this.alive(u) || amount <= 0 || u.side === caster) return;
    const ash = this.findFeature(u.row, u.col, "cenizas");
    if (ash && ash.side !== caster) amount = Math.ceil(amount / 2);
    this.effectDamage(u, amount, source, caster);
  }''', '''  spellDamage(caster: number, u: Unit, amount: number, source: string) {
    if (!this.alive(u) || amount <= 0 || u.side === caster || this.magicShielded(u, caster)) return;
    this.effectDamage(u, amount, source, caster);
  }''')

# ----------------------------------------------------------------- trampas: colocación
rep('''    if (this.getTrap(row, col) !== null) return "Ya hay una trampa en esa casilla.";
    if (!gTerrains(id).includes(this.terrain(row, col))) return `${cardOf(id).n} se coloca sobre ${terrainListText(id)}.`;
    return "";''', '''    if (this.getTrap(row, col) !== null) return "Ya hay una trampa en esa casilla.";
    if (!gTerrains(id).includes(this.terrain(row, col))) return `${cardOf(id).n} se coloca sobre ${terrainListText(id)}.`;
    const sello = this.cellSealedFor(side, row, col);
    if (sello) return sello;
    return "";''')

# ----------------------------------------------------------------- trampas: efectos nuevos
rep_between('''  triggerTrap(row: number, col: number, u: Unit, chain = 0) {''', '''  enemiesAround(row: number, col: number, owner: number): Unit[] {''', r'''  triggerTrap(row: number, col: number, u: Unit, chain = 0, defended: Unit | null = null) {
    const prev = this._dueno;
    this._dueno = this.getTrap(row, col)?.side ?? -1;
    try { this.triggerTrapInner(row, col, u, chain, defended); } finally { this._dueno = prev; }
  }
  triggerTrapInner(row: number, col: number, u: Unit, chain = 0, defended: Unit | null = null) {
    const trap = this.getTrap(row, col);
    if (!trap || trap.activada) return;
    if (!this.alive(u) && TRAMPA_CONDICION[gLogic(trap.card)] !== "baja") return;
    trap.activada = true;   // nunca dos veces
    const id = trap.card;
    const owner = trap.side;
    const logic = gLogic(id);
    const dmg = gValue(id, "dano");
    const turns = gValue(id, "turnos", 1);
    const rounds = gDuration(id);
    const name = cardOf(id).n;
    this.removeTrap(row, col);
    this.player(owner).graveyard.push(id);
    this.log(TRAMPA_CONDICION[logic] === "baja" ? `¡Trampa! ${name} se activa por la caída de ${this.card(u).n}.` : `¡Trampa! ${name} se activa contra ${this.card(u).n}.`);
    this.emit("trap", { row, col, name, side: owner });
    const pushAway = (o: Unit, fromR: number, fromC: number) => {
      const dr = sign(o.row - fromR), dc = sign(o.col - fromC);
      if (dr === 0 && dc === 0) return false;
      return this.relocate(o, o.row + dr, o.col + dc, chain + 1);
    };
    switch (logic) {
      // ---------------- TIERRA ----------------
      case "raices_trampa":
        this.root(u, turns, name);
        this.log(`Las raíces frenan el golpe: el ataque hace la mitad de daño.`);
        break;
      case "losa":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) { this.pushBack(u, chain + 1); this.stun(u, 1, name); }
        if (this.getUnit(row, col) === null) this.addFeature(row, col, "agujero", owner, Math.max(1, rounds));
        break;
      case "grieta":
        this.effectDamage(u, dmg, name, owner);
        if (this.getUnit(u.row, u.col) === u) this.setTerrain(u.row, u.col, "volcanico");
        break;
      case "roca":
        for (let ci = 0; ci < COLS; ci++) {
          const o = this.getUnit(row, ci);
          if (o && o.side !== owner) this.effectDamage(o, dmg, name, owner);
        }
        break;
      case "boca":
        this.log(`La tierra se traga el ataque de ${this.card(u).n}.`);
        this.banishUnit(u, turns);
        break;
      case "cadenas": this.trapUnit(u, turns, name); break;
      // ---------------- FANGO ----------------
      case "fosa":
        this.trapUnit(u, turns, name);
        if (this.alive(u)) this.addFx(u, "atkmenos", gValue(id, "ataque", 40), this.ownerTurnLimit(u.side, 2));
        break;
      case "espinas_pantano":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u) && !this.hasKw(u, "inmunidad")) u.bleed_turns = Math.max(u.bleed_turns, 2);
        break;
      case "corrosivo":
        this.addFx(u, "corrosion", gValue(id, "defensa", 25), this.ownerTurnLimit(u.side, 3));
        this.log(`${this.card(u).n} empieza a corroerse: −${gValue(id, "defensa", 25)} de defensa.`);
        break;
      case "niebla":
        for (const o of this.enemiesAround(row, col, owner)) {
          if (this.hasKw(o, "inmunidad")) continue;
          o.poison_turns = Math.max(o.poison_turns, turns);
          this.addFx(o, "atkpct", -gValue(id, "porcentaje", 20), this.ownerTurnLimit(o.side, 2));
          this.log(`${this.card(o).n} queda envenenada por la niebla.`);
        }
        break;
      case "maldita":
        this.addFx(u, "maldicion", gValue(id, "ataque", 30), this.ownerTurnLimit(u.side, 3));
        this.log(`${this.card(u).n} queda maldita: −${gValue(id, "ataque", 30)} de ataque, y empeora cada turno.`);
        break;
      // ---------------- HIELO ----------------
      case "hielo_quebradizo":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) {
          u.attacked_this_turn = true;
          if (!this.pushBack(u, chain + 1)) this.root(u, turns, name);
        }
        break;
      case "placa":
        this.effectDamage(u, dmg, name, owner);
        this.freeze(u, turns, name);
        break;
      case "sepulcro":
        this.setTerrain(u.row, u.col, "hielo");
        this.trapUnit(u, turns, name);
        if (this.alive(u)) this.addFx(u, "sepultado", 1, this.ownerTurnLimit(u.side, turns));
        break;
      case "fragmentos":
        for (const o of this.enemiesAround(u.row, u.col, owner)) {
          this.effectDamage(o, dmg, name, owner);
          if (this.alive(o)) this.addFx(o, "atkpct", -gValue(id, "porcentaje", 30), this.ownerTurnLimit(o.side, 1));
        }
        break;
      // ---------------- NIEVE ----------------
      case "emboscada": this.avalanche(owner, u.col, dmg, 0, name, false); break;
      case "cristales": {
        for (const o of this.enemiesAround(row, col, owner)) this.effectDamage(o, dmg, name, owner);
        for (const [c, r] of [[col, row] as [number, number], ...this.neighbors8(row, col)]) {
          const a = this.getUnit(r, c);
          if (a && a.side === owner) this.addFx(a, "oculta", 1, this.untilRivalTurn(owner));
        }
        break;
      }
      case "mandibulas":
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) { this.root(u, turns, name); this.removeFx(u, "oculta"); u.has_attacked = true; }
        break;
      case "destierro":
        if (defended && this.alive(defended)) {
          this.log(`¡${name}! El ataque contra ${this.card(defended).n} falla.`);
          const back = -forward(owner);
          let moved = false;
          for (let step = 1; step < FIELD_ROWS && !moved; step++) {
            const nr = defended.row + back * step;
            if (!inBounds(nr, defended.col) || !isOwnField(owner, nr)) break;
            moved = this.relocate(defended, nr, defended.col, MAX_CHAIN);
          }
          if (!moved) {
            for (let r = 0; r < ROWS && !moved; r++) for (let c = 0; c < COLS && !moved; c++) {
              if (!isOwnField(owner, r) || Math.abs(r - ownRow(owner)) <= Math.abs(defended.row - ownRow(owner))) continue;
              moved = this.relocate(defended, r, c, MAX_CHAIN);
            }
          }
        }
        break;
      // ---------------- ARENA ----------------
      case "arenas": {
        const avanzo = u.moved_this_turn && u.last_move_dir[1] === forward(u.side);
        this.effectDamage(u, dmg, name, owner);
        if (this.alive(u)) {
          this.trapUnit(u, turns, name);
          if (avanzo) this.pushBack(u, chain + 1);
        }
        break;
      }
      case "vortice": {
        const fondo = enemyBackRow(opponentOf(u.side));
        const orden = [...Array(COLS).keys()].sort((a, b) => Math.abs(a - u.col) - Math.abs(b - u.col));
        for (const c of orden) {
          if (this.isFree(fondo, c)) {
            this.log(`${this.card(u).n} es tragada por el vórtice y vuelve al fondo de su campo.`);
            this.relocate(u, fondo, c, MAX_CHAIN);
            break;
          }
        }
        break;
      }
      case "estacas":
        this.effectDamage(u, dmg, name, owner);
        this.addFeature(row, col, "agujero", owner, Math.max(1, rounds || 2));
        break;
      case "runa": {
        const near = this.enemiesAround(row, col, owner);
        this.effectDamage(u, dmg, name, owner);
        for (const o of near) if (o !== u && this.alive(o)) pushAway(o, row, col);
        break;
      }
      case "ladera": {
        let falla = 0;
        for (let i = 0; i < 2; i++) {
          if (!this.alive(u)) break;
          if (!this.pushBack(u, chain + 1)) falla++;
        }
        this.log(`${this.card(u).n} resbala por la ladera.`);
        if (falla > 0 && this.alive(u)) this.effectDamage(u, dmg * falla, name, owner);
        break;
      }
      // Espejo de Escarcha se resuelve en reflect() al lanzar una magia.
    }
    this.checkWinner();
  }
''')

open(p, 'w', encoding='utf-8').write(s)
print('ok', len(s))
