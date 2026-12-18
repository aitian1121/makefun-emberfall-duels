// Vesper, the AI opponent: readable heuristics a player can counter —
// spend mana efficiently, remove threats, respect Taunt, push lethal.
import { cardById } from "./cards.js";
import { playCard, attack, legalAttackTargets, hasTaunt } from "./engine.js";

function boardPower(board) {
  return board.reduce((sum, m) => sum + m.atk * 1.4 + m.hp, 0);
}

function bestSpellTarget(state, card) {
  const foeBoard = state.player.board;
  if (card.effect === "damage" || card.effect === "drain") {
    // Finish a big minion if possible, otherwise go face when ahead.
    const killable = foeBoard
      .filter((m) => !m.shield && m.hp <= card.amount)
      .sort((a, b) => b.atk - a.atk)[0];
    if (killable && killable.atk >= 3) return { type: "minion", side: "player", uid: killable.uid };
    if (state.player.hp <= card.amount + 4) return { type: "hero", side: "player" };
    const big = foeBoard.slice().sort((a, b) => b.atk - a.atk)[0];
    if (big && big.atk >= 5) return { type: "minion", side: "player", uid: big.uid };
    return { type: "hero", side: "player" };
  }
  if (card.effect === "buff") {
    const mine = state.enemy.board.slice().sort((a, b) => b.hp - a.hp)[0];
    return mine ? { type: "minion", side: "enemy", uid: mine.uid } : null;
  }
  return null;
}

function shouldCast(state, card) {
  if (card.effect === "heal-hero") return state.enemy.hp <= 20;
  if (card.effect === "aoe-enemy") return state.player.board.length >= 2 && boardPower(state.player.board) >= 9;
  if (card.effect === "buff") return state.enemy.board.length > 0;
  if (card.effect === "draw2") return state.enemy.hand.length <= 5;
  return true;
}

// Returns a list of thunks; main.js runs them with delays so the player
// can watch each decision land. Each thunk returns a short narration.
export function planAiTurn(state) {
  const steps = [];
  steps.push(() => {
    let guard = 0;
    while (guard++ < 12 && state.screen === "playing") {
      const hand = state.enemy.hand;
      const playable = hand
        .map((id, i) => ({ card: cardById(id), i }))
        .filter((x) => x.card.cost <= state.enemy.mana)
        .filter((x) => x.card.kind !== "minion" || state.enemy.board.length < 7)
        .filter((x) => x.card.kind !== "spell" || shouldCast(state, x.card))
        .sort((a, b) => b.card.cost - a.card.cost);
      if (!playable.length) break;
      const pick = playable[0];
      const target = pick.card.kind === "spell" && pick.card.target !== "none"
        ? bestSpellTarget(state, pick.card) : null;
      if (pick.card.kind === "spell" && pick.card.target !== "none" && !target) break;
      const res = playCard(state, "enemy", pick.i, target);
      if (!res.ok) break;
      return `Vesper plays ${pick.card.name}.`;
    }
    return null;
  });

  // One step per attacker so combat animates minion by minion.
  for (let slot = 0; slot < 7; slot++) {
    steps.push(() => {
      if (state.screen !== "playing") return null;
      const ready = state.enemy.board.filter((m) => m.canAttack && m.atk > 0);
      if (!ready.length) return null;
      const attacker = ready.sort((a, b) => b.atk - a.atk)[0];
      const legal = legalAttackTargets(state, "enemy");
      const tauntUp = hasTaunt(state, "player");
      let target = legal.find((t) => t.type === "hero") || legal[0];

      const totalFace = state.enemy.board
        .filter((m) => m.canAttack).reduce((s, m) => s + m.atk, 0);
      const lethal = !tauntUp && totalFace >= state.player.hp;

      if (!lethal) {
        // Trade into a minion we kill and survive, or a must-answer threat.
        const trades = state.player.board
          .filter((m) => legal.some((t) => t.type === "minion" && t.uid === m.uid))
          .filter((m) => !m.shield && m.hp <= attacker.atk && (m.atk < attacker.hp || m.atk >= 5))
          .sort((a, b) => b.atk - a.atk);
        if (trades.length && (tauntUp || trades[0].atk >= 4 || boardPower(state.player.board) > boardPower(state.enemy.board))) {
          target = { type: "minion", uid: trades[0].uid };
        } else if (tauntUp) {
          target = legal[0];
        }
      }
      const name = cardById(attacker.cardId).name;
      const res = attack(state, "enemy", attacker.uid, target);
      return res.ok ? `${name} attacks.` : null;
    });
  }
  return steps;
}
