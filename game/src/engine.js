// Emberfall Duels — rules engine: decks, mana, combat, keywords, spells.
// Pure state transitions; rendering and input live in render.js / main.js.
import { cardById, PLAYER_DECK_IDS, ENEMY_DECK_IDS, TOKEN_EGG } from "./cards.js";

let uidSeq = 1;
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(ids, rng) {
  const deck = ids.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function makeSide(deckIds, rng) {
  return {
    hp: 30, maxHp: 30, mana: 0, maxMana: 0,
    deck: shuffled(deckIds, rng), hand: [], board: [], fatigue: 0,
  };
}

export function newGame(seed) {
  const rng = mulberry32(seed || (Date.now() % 2147483647));
  const state = {
    screen: "title", turn: "player", round: 0, busy: false,
    player: makeSide(PLAYER_DECK_IDS, rng),
    enemy: makeSide(ENEMY_DECK_IDS, rng),
    log: [], floaters: [], selectedAttacker: null, pendingSpell: null,
    stats: { played: 0, damage: 0, kills: 0, spells: 0 },
    winner: null, rngState: rng,
  };
  for (let i = 0; i < 4; i++) drawCard(state, "player", true);
  for (let i = 0; i < 4; i++) drawCard(state, "enemy", true);
  return state;
}

export function other(side) { return side === "player" ? "enemy" : "player"; }
export function sideName(side) { return side === "player" ? "You" : "Vesper"; }
export function heroLabel(side) { return side === "player" ? "Your hero" : "Vesper's hero"; }

export function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 30) state.log.length = 30;
}

export function addFloater(state, targetKey, text, kind) {
  state.floaters.push({ id: uidSeq++, targetKey, text, kind: kind || "damage" });
}

export function drawCard(state, side, silent) {
  const s = state[side];
  if (s.deck.length === 0) {
    s.fatigue += 1;
    damageHero(state, side, s.fatigue, "fatigue");
    if (!silent) logLine(state, `${side === "player" ? "Your" : "Vesper's"} deck is empty — fatigue ${s.fatigue}.`);
    return null;
  }
  const id = s.deck.pop();
  if (s.hand.length >= 10) {
    if (!silent) logLine(state, `${side === "player" ? "Your" : "Vesper's"} hand is full — a card burns away.`);
    return null;
  }
  s.hand.push(id);
  return id;
}

export function startDuel(state) {
  state.screen = "playing";
  state.round = 1;
  beginTurn(state, "player");
  logLine(state, "The duel begins. Spend mana, summon minions, break Vesper.");
}

export function beginTurn(state, side) {
  const s = state[side];
  state.turn = side;
  s.maxMana = Math.min(10, s.maxMana + 1);
  s.mana = s.maxMana;
  for (const m of s.board) m.canAttack = m.atk > 0;
  drawCard(state, side);
  if (side === "player") state.stats.turns = (state.stats.turns || 0) + 1;
}

export function summonMinion(state, side, cardId) {
  const s = state[side];
  if (s.board.length >= 7) return null;
  const card = cardById(cardId);
  const minion = {
    uid: uidSeq++, cardId, atk: card.atk, hp: card.hp, maxHp: card.hp,
    shield: (card.keywords || []).includes("shield"),
    canAttack: (card.keywords || []).includes("charge"),
  };
  s.board.push(minion);
  return minion;
}

export function hasTaunt(state, side) {
  return state[side].board.some((m) => (cardById(m.cardId).keywords || []).includes("taunt"));
}

export function legalAttackTargets(state, attackerSide) {
  const foe = other(attackerSide);
  const taunts = state[foe].board.filter((m) => (cardById(m.cardId).keywords || []).includes("taunt"));
  if (taunts.length) return taunts.map((m) => ({ type: "minion", uid: m.uid }));
  return [{ type: "hero", side: foe }, ...state[foe].board.map((m) => ({ type: "minion", uid: m.uid }))];
}

export function damageHero(state, side, amount, source) {
  if (amount <= 0 || state.screen === "won" || state.screen === "lost") return;
  const s = state[side];
  s.hp -= amount;
  addFloater(state, `hero-${side}`, `-${amount}`, "damage");
  if (source !== "fatigue") logLine(state, `${heroLabel(side)} takes ${amount} damage (${Math.max(0, s.hp)} Health left).`);
  checkEnd(state);
}

export function healHero(state, side, amount) {
  const s = state[side];
  const healed = Math.min(amount, s.maxHp - s.hp);
  if (healed <= 0) return 0;
  s.hp += healed;
  addFloater(state, `hero-${side}`, `+${healed}`, "heal");
  logLine(state, `${heroLabel(side)} restores ${healed} Health (now ${s.hp}).`);
  return healed;
}

export function damageMinion(state, side, uid, amount) {
  const m = state[side].board.find((x) => x.uid === uid);
  if (!m || amount <= 0) return;
  if (m.shield) {
    m.shield = false;
    addFloater(state, `minion-${uid}`, "SHIELD", "shield");
    logLine(state, `${cardById(m.cardId).name}'s shield absorbs the blow.`);
    return;
  }
  m.hp -= amount;
  addFloater(state, `minion-${uid}`, `-${amount}`, "damage");
}

export function sweepDeaths(state) {
  for (const side of ["player", "enemy"]) {
    const dead = state[side].board.filter((m) => m.hp <= 0);
    if (!dead.length) continue;
    state[side].board = state[side].board.filter((m) => m.hp > 0);
    for (const m of dead) {
      const card = cardById(m.cardId);
      logLine(state, `${card.name} falls.`);
      if (side === "enemy") state.stats.kills += 1;
      if (card.rattle === "summon-egg") {
        const egg = summonMinion(state, side, TOKEN_EGG.id);
        if (egg) logLine(state, "An Ember Egg hatches in its place (2/2).");
      } else if (card.rattle === "draw") {
        drawCard(state, side);
        logLine(state, `${side === "player" ? "You draw" : "Vesper draws"} a card from the deathrattle.`);
      }
    }
  }
}

export function checkEnd(state) {
  if (state.screen !== "playing") return;
  if (state.enemy.hp <= 0 && state.player.hp > 0) {
    state.screen = "won"; state.winner = "player";
    logLine(state, "Vesper's ember dies. You win the duel!");
  } else if (state.player.hp <= 0) {
    state.screen = "lost"; state.winner = "enemy";
    logLine(state, "Your ember fades. Vesper wins this time.");
  }
}

// target: null | {type:"hero",side} | {type:"minion",side,uid}
export function playCard(state, side, handIndex, target) {
  const s = state[side];
  const cardId = s.hand[handIndex];
  if (!cardId) return { ok: false, reason: "No such card." };
  const card = cardById(cardId);
  if (card.cost > s.mana) return { ok: false, reason: "Not enough mana." };
  if (card.kind === "minion" && s.board.length >= 7) return { ok: false, reason: "Your board is full." };
  if (card.kind === "spell" && card.target !== "none" && !target) return { ok: false, reason: "Choose a target." };

  s.hand.splice(handIndex, 1);
  s.mana -= card.cost;
  if (side === "player") {
    state.stats.played += 1;
    if (card.kind === "spell") state.stats.spells += 1;
  }
  logLine(state, `${side === "player" ? "You play" : "Vesper plays"} ${card.name} (${card.cost} mana).`);

  if (card.kind === "minion") {
    const m = summonMinion(state, side, cardId);
    if (card.battlecry === "draw") { drawCard(state, side); logLine(state, `${card.name} draws a card.`); }
    if (card.battlecry === "ping") damageHero(state, other(side), 2, "battlecry");
    return { ok: true, minion: m, card };
  }

  const foe = other(side);
  if (card.effect === "damage" || card.effect === "drain") {
    if (target.type === "hero") damageHero(state, target.side, card.amount, "spell");
    else damageMinion(state, target.side, target.uid, card.amount);
    if (card.effect === "drain") healHero(state, side, card.amount);
  } else if (card.effect === "aoe-enemy") {
    for (const m of state[foe].board.slice()) damageMinion(state, foe, m.uid, card.amount);
    logLine(state, `Ember Storm scorches every enemy minion for ${card.amount}.`);
  } else if (card.effect === "heal-hero") {
    healHero(state, side, card.amount);
  } else if (card.effect === "draw2") {
    drawCard(state, side); drawCard(state, side);
  } else if (card.effect === "buff" && target && target.type === "minion") {
    const m = state[side].board.find((x) => x.uid === target.uid);
    if (m) {
      m.atk += card.amount; m.hp += card.amount; m.maxHp += card.amount;
      addFloater(state, `minion-${m.uid}`, "+2/+2", "heal");
      logLine(state, `${cardById(m.cardId).name} grows +2/+2.`);
    }
  }
  sweepDeaths(state);
  checkEnd(state);
  return { ok: true, card };
}

export function attack(state, side, attackerUid, target) {
  const foe = other(side);
  const attacker = state[side].board.find((m) => m.uid === attackerUid);
  if (!attacker) return { ok: false, reason: "No such attacker." };
  if (!attacker.canAttack || attacker.atk <= 0) return { ok: false, reason: "That minion cannot attack yet." };
  const legal = legalAttackTargets(state, side);
  const okTarget = legal.some((t) => t.type === target.type && (t.type === "hero" || t.uid === target.uid));
  if (!okTarget) return { ok: false, reason: "A Taunt minion blocks that attack." };

  attacker.canAttack = false;
  const atkCard = cardById(attacker.cardId);
  const lifesteal = (atkCard.keywords || []).includes("lifesteal");

  if (target.type === "hero") {
    if (side === "player") state.stats.damage += attacker.atk;
    logLine(state, `${atkCard.name} strikes ${heroLabel(foe)} for ${attacker.atk} damage.`);
    damageHero(state, foe, attacker.atk, "attack");
    if (lifesteal) healHero(state, side, attacker.atk);
  } else {
    const defender = state[foe].board.find((m) => m.uid === target.uid);
    if (!defender) return { ok: false, reason: "Target is gone." };
    logLine(state, `${atkCard.name} (${attacker.atk}/${attacker.hp}) attacks ${cardById(defender.cardId).name} (${defender.atk}/${defender.hp}).`);
    damageMinion(state, foe, defender.uid, attacker.atk);
    damageMinion(state, side, attacker.uid, defender.atk);
    if (lifesteal) healHero(state, side, attacker.atk);
  }
  sweepDeaths(state);
  checkEnd(state);
  return { ok: true };
}

export function endTurn(state, side) {
  state.selectedAttacker = null;
  state.pendingSpell = null;
  if (state.screen !== "playing") return;
  const next = other(side);
  if (next === "player") state.round += 1;
  beginTurn(state, next);
  logLine(state, next === "player" ? `Your turn — round ${state.round}.` : "Vesper's turn.");
}
