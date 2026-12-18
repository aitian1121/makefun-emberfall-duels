// Rendering: builds the table, cards, heroes, log and overlays as HTML.
// Input is wired in main.js through data-action attributes (event delegation).
import { cardById, SCHOOLS } from "./cards.js";
import { cardArtSvg, heroPortraitSvg, cardBackSvg } from "./art.js";
import { legalAttackTargets } from "./engine.js";

const RARITY_COLORS = { common: "#cbd5e1", rare: "#38bdf8", epic: "#c084fc", legendary: "#fbbf24" };
const KEYWORD_LABELS = { charge: "⚡ Charge", taunt: "🛡 Taunt", shield: "✦ Shield", lifesteal: "♥ Lifesteal" };

function floatersFor(state, key) {
  return state.floaters
    .filter((f) => f.targetKey === key)
    .map((f) => `<span class="floater floater-${f.kind}">${f.text}</span>`)
    .join("");
}

export function cardFaceHtml(card, opts) {
  const o = opts || {};
  const school = SCHOOLS[card.school];
  const stats = card.kind === "minion"
    ? `<span class="stat stat-atk" title="Attack">${o.atk != null ? o.atk : card.atk}</span>
       <span class="stat stat-hp ${o.hp != null && o.hp < card.hp ? "stat-hurt" : ""}" title="Health">${o.hp != null ? o.hp : card.hp}</span>`
    : `<span class="stat stat-spell" title="Spell">✦</span>`;
  const keywords = (card.keywords || []).map((k) => `<span class="kw">${KEYWORD_LABELS[k] || k}</span>`).join("");
  const bodyText = o.compact ? card.text.split(". ")[0] + "." : card.text;
  return `
  <div class="card-inner" style="--school:${school.hue};--deep:${school.deep};--glow:${school.glow}">
    <div class="card-top">
      <span class="cost-gem" title="Mana cost"><span class="cost-num">${card.cost}</span></span>
      <span class="card-name">${card.name}</span>
      <span class="rarity-gem" style="background:${RARITY_COLORS[card.rarity]}" title="${card.rarity}"></span>
    </div>
    <div class="card-art">${cardArtSvg(card, school)}<span class="school-tag">${school.label}${card.kind === "spell" ? " Spell" : ""}</span></div>
    <div class="card-text">${keywords}${bodyText}</div>
    <div class="card-stats">${stats}</div>
  </div>`;
}

function heroHtml(state, side) {
  const s = state[side];
  const isEnemy = side === "enemy";
  const name = isEnemy ? "Vesper, Ash Witch" : "You, Ember Duelist";
  const hpPct = Math.max(0, Math.round((s.hp / s.maxHp) * 100));
  const targetable = isTargetable(state, { type: "hero", side });
  return `
  <div class="hero ${isEnemy ? "hero-enemy" : "hero-player"} ${targetable ? "targetable" : ""}"
       data-action="hero" data-side="${side}" role="button" aria-label="${name}, ${s.hp} health">
    <div class="hero-portrait">${heroPortraitSvg(side)}</div>
    <div class="hero-meta">
      <div class="hero-name">${name}</div>
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div></div>
      <div class="hero-numbers"><span class="hp-heart">♥ ${Math.max(0, s.hp)} / ${s.maxHp}</span>
      <span class="deck-count">Deck ${s.deck.length}</span></div>
    </div>
    ${floatersFor(state, `hero-${side}`)}
  </div>`;
}

function manaHtml(s) {
  let pips = "";
  for (let i = 0; i < 10; i++) {
    const cls = i < s.mana ? "pip pip-full" : i < s.maxMana ? "pip pip-spent" : "pip pip-locked";
    pips += `<span class="${cls}"></span>`;
  }
  return `<div class="mana" title="Mana ${s.mana} of ${s.maxMana}"><span class="mana-label">◆ ${s.mana}/${s.maxMana}</span><span class="pips">${pips}</span></div>`;
}

function isTargetable(state, target) {
  if (state.screen !== "playing" || state.turn !== "player" || state.busy) return false;
  if (state.pendingSpell != null) {
    const card = cardById(state.player.hand[state.pendingSpell]);
    if (!card) return false;
    if (card.target === "any") return true;
    if (card.target === "friendly") return target.type === "minion" && target.side === "player";
    return false;
  }
  if (state.selectedAttacker != null) {
    return legalAttackTargets(state, "player")
      .some((t) => t.type === target.type && (t.type === "hero" ? target.side === "enemy" : t.uid === target.uid));
  }
  return false;
}

function boardHtml(state, side) {
  const s = state[side];
  if (!s.board.length) {
    return `<div class="board board-${side} board-empty"><span>${side === "enemy" ? "Vesper's minions will gather here" : "Summon minions to this row"}</span></div>`;
  }
  const minions = s.board.map((m) => {
    const card = cardById(m.cardId);
    const ready = side === "player" && state.turn === "player" && m.canAttack && !state.busy;
    const selected = state.selectedAttacker === m.uid;
    const targetable = isTargetable(state, { type: "minion", side, uid: m.uid });
    const taunt = (card.keywords || []).includes("taunt");
    return `<div class="minion ${ready ? "minion-ready" : ""} ${selected ? "minion-selected" : ""} ${targetable ? "targetable" : ""} ${taunt ? "minion-taunt" : ""}"
      data-action="minion" data-side="${side}" data-uid="${m.uid}" role="button"
      aria-label="${card.name}, ${m.atk} attack, ${m.hp} health">
      ${cardFaceHtml(card, { atk: m.atk, hp: m.hp, compact: true })}
      ${m.shield ? '<span class="shield-bubble" title="Shield: ignores the next damage">✦</span>' : ""}
      ${ready ? '<span class="ready-tag">READY</span>' : ""}
      ${floatersFor(state, `minion-${m.uid}`)}
    </div>`;
  }).join("");
  return `<div class="board board-${side}">${minions}</div>`;
}

function playerHandHtml(state) {
  const s = state.player;
  if (!s.hand.length) return `<div class="hand hand-empty">Your hand is empty — end the turn to draw.</div>`;
  const cards = s.hand.map((id, i) => {
    const card = cardById(id);
    const affordable = card.cost <= s.mana && state.turn === "player" && !state.busy && state.screen === "playing";
    const pending = state.pendingSpell === i;
    const tilt = (i - (s.hand.length - 1) / 2) * 2.2;
    return `<div class="hand-card ${affordable ? "playable" : "unplayable"} ${pending ? "pending" : ""}"
      style="--tilt:${tilt}deg;z-index:${i + 1}" data-action="hand" data-index="${i}" role="button"
      aria-label="Play ${card.name}, cost ${card.cost}. ${card.text}" title="${card.name} — ${card.text}">
      ${cardFaceHtml(card)}
      <span class="hotkey">${i + 1}</span>
    </div>`;
  }).join("");
  return `<div class="hand">${cards}</div>`;
}

function enemyHandHtml(state) {
  const n = state.enemy.hand.length;
  let backs = "";
  for (let i = 0; i < n; i++) {
    const tilt = (i - (n - 1) / 2) * 3;
    backs += `<div class="hand-back" style="--tilt:${tilt}deg">${cardBackSvg()}</div>`;
  }
  return `<div class="enemy-hand" aria-label="Vesper holds ${n} cards">${backs || '<span class="hand-empty">No cards in hand</span>'}</div>`;
}

function hintText(state) {
  if (state.screen !== "playing") return "";
  if (state.busy) return "Vesper is plotting… watch her moves.";
  if (state.pendingSpell != null) {
    const card = cardById(state.player.hand[state.pendingSpell]);
    return `Choose a target for ${card ? card.name : "the spell"} — click a glowing card or hero. Esc cancels.`;
  }
  if (state.selectedAttacker != null) return "Choose a target to attack — Taunt minions must be attacked first. Esc cancels.";
  const ready = state.player.board.some((m) => m.canAttack);
  const playable = state.player.hand.some((id) => cardById(id).cost <= state.player.mana);
  if (playable && ready) return "Play a glowing card, or click a READY minion to attack. Space ends your turn.";
  if (playable) return "Click a glowing card to play it. Minions attack from next turn unless they have Charge.";
  if (ready) return "Click a READY minion, then its target. Space ends your turn.";
  return "Nothing left to do — press Space or End Turn.";
}

export function renderTable(state, ui) {
  const turnBanner = state.screen === "playing"
    ? (state.turn === "player" ? "YOUR TURN" : "VESPER'S TURN") : "";
  return `
  <div class="topbar">
    <div class="brand"><span class="brand-flame">◆</span> EMBERFALL DUELS</div>
    <div class="round-label">Round ${Math.max(1, state.round)} · First to break the enemy ember (♥ 0) wins</div>
    <div class="top-actions">
      <button data-action="help" class="btn btn-ghost">? How to play</button>
      <button data-action="mute" class="btn btn-ghost">${ui.muted ? "🔇 Sound off" : "🔊 Sound on"}</button>
      <button data-action="restart" class="btn btn-ghost">↻ New duel</button>
    </div>
  </div>
  <div class="zone zone-enemy">
    ${heroHtml(state, "enemy")}
    ${enemyHandHtml(state)}
    <div class="zone-side">${manaHtml(state.enemy)}<div class="hand-count">${state.enemy.hand.length} cards in hand</div></div>
  </div>
  ${boardHtml(state, "enemy")}
  <div class="divider"><span class="turn-banner ${state.turn === "player" ? "banner-you" : "banner-foe"}">${turnBanner}</span>
    <span class="hint">${hintText(state)}</span></div>
  ${boardHtml(state, "player")}
  <div class="zone zone-player">
    ${heroHtml(state, "player")}
    ${playerHandHtml(state)}
    <div class="zone-side">
      ${manaHtml(state.player)}
      <button data-action="end-turn" class="btn btn-end" ${state.turn !== "player" || state.busy || state.screen !== "playing" ? "disabled" : ""}>
        END TURN <span class="btn-sub">Space</span></button>
      <div class="hand-count">${state.player.hand.length} cards · deck ${state.player.deck.length}</div>
    </div>
  </div>`;
}

export function renderLog(state) {
  const items = state.log.slice(0, 14).map((line, i) =>
    `<li class="${i === 0 ? "log-latest" : ""}">${line}</li>`).join("");
  return `<aside class="log-panel">
    <h2>Battle Log</h2>
    <div class="score-strip">
      <div><strong>${Math.max(0, state.player.hp)}</strong><span>your ♥</span></div>
      <div><strong>${Math.max(0, state.enemy.hp)}</strong><span>Vesper ♥</span></div>
      <div><strong>${state.stats.kills}</strong><span>kills</span></div>
      <div><strong>${state.stats.damage}</strong><span>face dmg</span></div>
    </div>
    <ul class="log-list">${items || "<li>The embers are lit. Begin the duel.</li>"}</ul>
    <div class="legend">
      <h3>Keywords</h3>
      <p><b>⚡ Charge</b> attacks at once · <b>🛡 Taunt</b> must be attacked first</p>
      <p><b>✦ Shield</b> ignores first damage · <b>♥ Lifesteal</b> heals your hero</p>
      <p>Keys: <b>1–9</b> play card · <b>Space</b> end turn · <b>Esc</b> cancel · <b>M</b> mute · <b>H</b> help</p>
    </div>
  </aside>`;
}

export function renderTitle(state) {
  const showcase = ["dawn-dragon", "mist-duelist", "phoenix-warden", "starfall-colossus"]
    .map((id) => `<div class="showcase-card">${cardFaceHtml(cardById(id))}</div>`).join("");
  return `<div class="overlay overlay-title">
    <div class="title-card">
      <div class="title-kicker">A COMPLETE ORIGINAL CARD DUEL · 24 CARDS · 4 EMBER SCHOOLS</div>
      <h1>EMBERFALL<br><span>DUELS</span></h1>
      <p class="title-sub">Outwit <b>Vesper, the Ash Witch</b>. Grow your mana, summon creatures with
      Charge, Taunt, Shield and Lifesteal, sling spells — and break her ember from ♥30 to ♥0 before she breaks yours.</p>
      <div class="showcase">${showcase}</div>
      <div class="title-actions">
        <button data-action="start" class="btn btn-start">▶ &nbsp;START THE DUEL</button>
        <button data-action="help" class="btn btn-ghost btn-big">How to play</button>
      </div>
      <p class="title-foot">Mouse + keyboard · Works offline · Sound synthesized live · Press Enter to start</p>
    </div>
  </div>`;
}

export function renderEnd(state) {
  const won = state.screen === "won";
  return `<div class="overlay overlay-end ${won ? "overlay-won" : "overlay-lost"}">
    <div class="end-card">
      <div class="end-kicker">${won ? "THE ASH WITCH FALLS" : "YOUR EMBER FADES"}</div>
      <h1>${won ? "VICTORY!" : "DEFEAT"}</h1>
      <p class="end-sub">${won
        ? `Vesper's ember shatters in round ${state.round}. The table is yours, Ember Duelist.`
        : `Vesper keeps her throne this time — she ends on ♥${Math.max(0, state.enemy.hp)}. Shuffle up and burn brighter.`}</p>
      <div class="end-stats">
        <div><strong>${Math.max(0, state.player.hp)} ♥</strong><span>your health</span></div>
        <div><strong>${Math.max(0, state.enemy.hp)} ♥</strong><span>Vesper health</span></div>
        <div><strong>${state.stats.played}</strong><span>cards played</span></div>
        <div><strong>${state.stats.kills}</strong><span>minions slain</span></div>
        <div><strong>${state.stats.damage}</strong><span>hero damage</span></div>
        <div><strong>${state.round}</strong><span>rounds</span></div>
      </div>
      <button data-action="restart" class="btn btn-start">↻ &nbsp;PLAY AGAIN</button>
      <p class="title-foot">Press Enter for a rematch</p>
    </div>
  </div>`;
}

export function renderHelp() {
  return `<div class="overlay overlay-help">
    <div class="help-card">
      <h2>How to play Emberfall Duels</h2>
      <ol>
        <li><b>Goal:</b> reduce Vesper from ♥30 to ♥0. If your hero reaches ♥0, you lose.</li>
        <li><b>Mana:</b> you gain one crystal each round (up to 10) and refill every turn. Card costs sit in the blue gem.</li>
        <li><b>Play cards:</b> click a glowing card in your hand (or press 1–9). Minions enter the board row; spells may ask for a target.</li>
        <li><b>Attack:</b> click a READY minion, then an enemy minion or Vesper herself. Minions trade damage both ways.</li>
        <li><b>Keywords:</b> ⚡ Charge attacks immediately · 🛡 Taunt must be attacked first · ✦ Shield ignores the first damage · ♥ Lifesteal heals your hero.</li>
        <li><b>Reading cards:</b> gold sword number = Attack, red heart number = Health, gem colour = rarity, banner = school (Ember, Tide, Grove, Void).</li>
        <li><b>End turn:</b> Space or the END TURN button. Vesper then plays her hand where you can watch and counter.</li>
      </ol>
      <button data-action="close-help" class="btn btn-start">GOT IT — BACK TO THE DUEL</button>
    </div>
  </div>`;
}
