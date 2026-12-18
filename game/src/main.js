// Emberfall Duels — input, turn flow, AI pacing and test hooks.
import { cardById } from "./cards.js";
import {
  newGame, startDuel, playCard, attack, endTurn, summonMinion,
  drawCard, logLine, damageHero,
} from "./engine.js";
import { planAiTurn } from "./ai.js";
import { renderTable, renderLog, renderTitle, renderEnd, renderHelp } from "./render.js";
import { sfx, toggleMute, isMuted } from "./audio.js";

const tableEl = document.getElementById("table");
const logEl = document.getElementById("log");
const overlayEl = document.getElementById("overlay");

let state = newGame(seedFromUrl());
const ui = { helpOpen: false, muted: false };

function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const seed = Number(q.get("seed"));
  return Number.isFinite(seed) && seed > 0 ? seed : 20261218;
}

function render() {
  tableEl.innerHTML = renderTable(state, ui);
  logEl.innerHTML = renderLog(state);
  if (ui.helpOpen) overlayEl.innerHTML = renderHelp();
  else if (state.screen === "title") overlayEl.innerHTML = renderTitle(state);
  else if (state.screen === "won" || state.screen === "lost") overlayEl.innerHTML = renderEnd(state);
  else overlayEl.innerHTML = "";
  if (state.floaters.length) {
    const ids = state.floaters.map((f) => f.id);
    setTimeout(() => {
      state.floaters = state.floaters.filter((f) => !ids.includes(f.id));
      if (state.screen === "playing") render();
    }, 1150);
  }
}

function toast(reason) {
  logLine(state, reason);
  sfx.error();
  render();
}

function startNewDuel(seed) {
  state = newGame(seed || (Date.now() % 2147483647));
  ui.helpOpen = false;
  startDuel(state);
  sfx.unlock();
  sfx.turn();
  render();
}

function playFromHand(index) {
  if (state.screen !== "playing" || state.turn !== "player" || state.busy) return;
  const card = cardById(state.player.hand[index]);
  if (!card) return;
  if (card.cost > state.player.mana) { toast(`${card.name} costs ${card.cost} mana — you have ${state.player.mana}.`); return; }
  if (card.kind === "spell" && card.target !== "none") {
    if (card.target === "friendly" && state.player.board.length === 0) {
      toast(`${card.name} needs a friendly minion on the board.`); return;
    }
    state.pendingSpell = index;
    state.selectedAttacker = null;
    sfx.draw();
    render();
    return;
  }
  const res = playCard(state, "player", index, null);
  if (!res.ok) { toast(res.reason); return; }
  state.pendingSpell = null;
  if (card.kind === "minion") sfx.summon(); else sfx.spell();
  afterAction();
}

function resolveTarget(target) {
  if (state.pendingSpell != null) {
    const index = state.pendingSpell;
    const card = cardById(state.player.hand[index]);
    if (card && card.target === "friendly" && !(target.type === "minion" && target.side === "player")) {
      toast("That spell must target one of your own minions."); return;
    }
    state.pendingSpell = null;
    const res = playCard(state, "player", index, target);
    if (!res.ok) { toast(res.reason); return; }
    sfx.spell();
    afterAction();
    return;
  }
  if (state.selectedAttacker != null) {
    const attackerUid = state.selectedAttacker;
    state.selectedAttacker = null;
    const res = attack(state, "player", attackerUid, target);
    if (!res.ok) { toast(res.reason); return; }
    sfx.attack();
    afterAction();
  }
}

function afterAction() {
  if (state.screen === "won") sfx.win();
  if (state.screen === "lost") sfx.lose();
  render();
}

function runAiTurn() {
  state.busy = true;
  render();
  const steps = planAiTurn(state);
  let i = 0;
  const tick = () => {
    if (state.screen !== "playing") { state.busy = false; afterAction(); return; }
    if (i >= steps.length) {
      state.busy = false;
      endTurn(state, "enemy");
      sfx.turn();
      render();
      return;
    }
    const narration = steps[i++]();
    if (narration) { sfx.play(); render(); }
    setTimeout(tick, narration ? 780 : 60);
  };
  setTimeout(tick, 650);
}

function playerEndTurn() {
  if (state.screen !== "playing" || state.turn !== "player" || state.busy) return;
  sfx.turn();
  endTurn(state, "player");
  render();
  if (state.screen === "playing") runAiTurn();
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  sfx.unlock();
  if (action === "start") startNewDuel(seedFromUrl());
  else if (action === "restart") startNewDuel();
  else if (action === "help") { ui.helpOpen = true; render(); }
  else if (action === "close-help") { ui.helpOpen = false; render(); }
  else if (action === "mute") { ui.muted = toggleMute(); render(); }
  else if (action === "end-turn") playerEndTurn();
  else if (action === "hand") playFromHand(Number(el.dataset.index));
  else if (action === "hero") {
    const side = el.dataset.side;
    if (state.pendingSpell != null || state.selectedAttacker != null) resolveTarget({ type: "hero", side });
  } else if (action === "minion") {
    const side = el.dataset.side;
    const uid = Number(el.dataset.uid);
    if (state.pendingSpell != null) { resolveTarget({ type: "minion", side, uid }); return; }
    if (side === "player" && state.turn === "player" && !state.busy && state.screen === "playing") {
      const m = state.player.board.find((x) => x.uid === uid);
      if (m && m.canAttack && m.atk > 0) {
        state.selectedAttacker = state.selectedAttacker === uid ? null : uid;
        sfx.draw();
        render();
      } else if (m) {
        toast(`${cardById(m.cardId).name} cannot attack yet — minions wait a turn unless they have Charge.`);
      }
      return;
    }
    if (state.selectedAttacker != null) resolveTarget({ type: "minion", side, uid });
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    if (ui.helpOpen) { ui.helpOpen = false; render(); }
    else if (state.screen === "title") startNewDuel(seedFromUrl());
    else if (state.screen === "won" || state.screen === "lost") startNewDuel();
    return;
  }
  if (event.key === "Escape") {
    if (ui.helpOpen) ui.helpOpen = false;
    state.pendingSpell = null;
    state.selectedAttacker = null;
    render();
    return;
  }
  const key = event.key.toLowerCase();
  if (key === "m") { ui.muted = toggleMute(); render(); return; }
  if (key === "h") { ui.helpOpen = !ui.helpOpen; render(); return; }
  if (state.screen !== "playing") return;
  if (event.key === " " || key === "e") { event.preventDefault(); playerEndTurn(); return; }
  const n = Number(event.key);
  if (n >= 1 && n <= 9) playFromHand(n - 1);
});

// Screenshot / test staging: a rich mid-duel board, built through the same
// engine primitives as real play, then rendered by the normal renderer.
function setupShot(kind) {
  state = newGame(20261218);
  ui.helpOpen = false;
  if (kind === "title") { render(); return state; }
  startDuel(state);
  state.round = 6;
  state.player.maxMana = 6; state.player.mana = 4;
  state.enemy.maxMana = 6; state.enemy.mana = 1;
  state.player.hp = 24; state.enemy.hp = 19;
  state.player.hand = ["dawn-dragon", "pyre-burst", "mist-duelist", "kindle", "thorn-stag"];
  state.enemy.hand = ["void-reaver", "ember-storm", "ash-wolf", "soul-harvest"];
  const mine = ["ember-knight", "phoenix-warden", "moon-moth", "ash-wolf"];
  const theirs = ["magma-golem", "void-reaver", "reef-serpent"];
  for (const id of mine) { const m = summonMinion(state, "player", id); if (m) m.canAttack = true; }
  for (const id of theirs) { const m = summonMinion(state, "enemy", id); if (m) m.canAttack = false; }
  const hurt = state.player.board[1];
  if (hurt) hurt.hp = 3;
  const hurtFoe = state.enemy.board[1];
  if (hurtFoe) hurtFoe.hp = 2;
  state.stats = { played: 11, damage: 11, kills: 4, spells: 3, turns: 6 };
  logLine(state, "Phoenix Warden trades into Void Reaver — both survive, barely.");
  logLine(state, "Vesper summons Magma Golem. Taunt blocks the way to her hero.");
  logLine(state, "Your turn — round 6. Dawn Dragon is one mana away…");
  if (kind === "win") {
    state.enemy.hp = 0; state.screen = "won"; state.winner = "player";
    state.stats.damage = 30; state.stats.kills = 9; state.stats.played = 18;
  } else if (kind === "lose") {
    state.player.hp = 0; state.screen = "lost"; state.winner = "enemy";
    state.enemy.hp = 7;
  }
  render();
  return state;
}

const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) setupShot(shotParam);
else render();

// Test hooks: let automated checks read state and drive a full duel.
window.__game = {
  state: () => ({
    screen: state.screen, turn: state.turn, round: state.round, busy: state.busy,
    playerHp: state.player.hp, enemyHp: state.enemy.hp,
    playerMana: state.player.mana, playerHand: state.player.hand.slice(),
    enemyHandCount: state.enemy.hand.length,
    playerBoard: state.player.board.map((m) => ({ uid: m.uid, cardId: m.cardId, atk: m.atk, hp: m.hp, canAttack: m.canAttack })),
    enemyBoard: state.enemy.board.map((m) => ({ uid: m.uid, cardId: m.cardId, atk: m.atk, hp: m.hp, canAttack: m.canAttack })),
    log: state.log.slice(0, 5),
  }),
  start: () => startNewDuel(20261218),
  setupShot,
  playFromHand,
  endTurn: playerEndTurn,
  forceWin: () => { damageHero(state, "enemy", 99, "test"); afterAction(); },
  forceLose: () => { damageHero(state, "player", 99, "test"); afterAction(); },
  drawForTest: () => { drawCard(state, "player"); render(); },
  muted: () => isMuted(),
};
