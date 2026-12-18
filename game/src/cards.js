// Emberfall Duels — the original card pool: 24 distinct cards across four
// ember schools. Every card is defined once here; decks are built from it.
export const SCHOOLS = {
  ember: { label: "Ember", hue: "#ff7a2f", deep: "#7a1f08", glow: "#ffb36b" },
  tide: { label: "Tide", hue: "#2fb9ff", deep: "#073a63", glow: "#9be7ff" },
  grove: { label: "Grove", hue: "#58d977", deep: "#14532d", glow: "#b6ffc7" },
  void: { label: "Void", hue: "#b06bff", deep: "#35135e", glow: "#e2c6ff" },
};

// kind: minion | spell. effect names are interpreted by engine.js.
// keywords: charge, taunt, shield, lifesteal, deathrattle (via `rattle`).
export const CARD_POOL = [
  { id: "cinder-sprite", name: "Cinder Sprite", kind: "minion", school: "ember", cost: 1, atk: 2, hp: 1, rarity: "common", art: "sprite", keywords: ["charge"], text: "Charge. A spark with somewhere to be." },
  { id: "ash-wolf", name: "Ash Wolf", kind: "minion", school: "ember", cost: 2, atk: 3, hp: 2, rarity: "common", art: "wolf", keywords: [], text: "It hunts by the smell of yesterday's fire." },
  { id: "ember-knight", name: "Ember Knight", kind: "minion", school: "ember", cost: 3, atk: 3, hp: 4, rarity: "rare", art: "knight", keywords: ["taunt"], text: "Taunt. Her shield is a door that says no." },
  { id: "magma-golem", name: "Magma Golem", kind: "minion", school: "ember", cost: 5, atk: 5, hp: 6, rarity: "rare", art: "golem", keywords: ["taunt"], text: "Taunt. Slow, warm, and in the way." },
  { id: "phoenix-warden", name: "Phoenix Warden", kind: "minion", school: "ember", cost: 6, atk: 6, hp: 5, rarity: "epic", art: "phoenix", keywords: ["lifesteal"], rattle: "summon-egg", text: "Lifesteal. Deathrattle: summon a 2/2 Ember Egg." },
  { id: "dawn-dragon", name: "Dawn Dragon", kind: "minion", school: "ember", cost: 8, atk: 8, hp: 8, rarity: "legendary", art: "dragon", keywords: ["charge"], text: "Charge. The horizon, arriving early." },
  { id: "tide-acolyte", name: "Tide Acolyte", kind: "minion", school: "tide", cost: 2, atk: 2, hp: 3, rarity: "common", art: "acolyte", keywords: [], battlecry: "draw", text: "Battlecry: draw a card." },
  { id: "reef-serpent", name: "Reef Serpent", kind: "minion", school: "tide", cost: 3, atk: 4, hp: 3, rarity: "common", art: "serpent", keywords: [], text: "Every reef keeps one secret with teeth." },
  { id: "mist-duelist", name: "Mist Duelist", kind: "minion", school: "tide", cost: 4, atk: 4, hp: 4, rarity: "rare", art: "duelist", keywords: ["shield"], text: "Shield. The first blow finds only fog." },
  { id: "storm-leviathan", name: "Storm Leviathan", kind: "minion", school: "tide", cost: 7, atk: 7, hp: 8, rarity: "epic", art: "leviathan", keywords: ["taunt"], text: "Taunt. Weather, with opinions." },
  { id: "sprout-guardian", name: "Sprout Guardian", kind: "minion", school: "grove", cost: 1, atk: 1, hp: 3, rarity: "common", art: "sprout", keywords: ["taunt"], text: "Taunt. Small. Rooted. Unmoved." },
  { id: "thorn-stag", name: "Thorn Stag", kind: "minion", school: "grove", cost: 3, atk: 3, hp: 4, rarity: "common", art: "stag", keywords: ["lifesteal"], text: "Lifesteal. The grove collects its debts." },
  { id: "elder-treant", name: "Elder Treant", kind: "minion", school: "grove", cost: 6, atk: 5, hp: 9, rarity: "rare", art: "treant", keywords: ["taunt"], text: "Taunt. Older than the duel, patient as stone." },
  { id: "moon-moth", name: "Moon Moth", kind: "minion", school: "grove", cost: 2, atk: 2, hp: 2, rarity: "rare", art: "moth", keywords: ["shield"], rattle: "draw", text: "Shield. Deathrattle: draw a card." },
  { id: "void-reaver", name: "Void Reaver", kind: "minion", school: "void", cost: 4, atk: 5, hp: 3, rarity: "rare", art: "reaver", keywords: ["lifesteal"], text: "Lifesteal. It spends your light first." },
  { id: "umbral-witch", name: "Umbral Witch", kind: "minion", school: "void", cost: 5, atk: 4, hp: 5, rarity: "epic", art: "witch", keywords: [], battlecry: "ping", text: "Battlecry: deal 2 damage to the enemy hero." },
  { id: "starfall-colossus", name: "Starfall Colossus", kind: "minion", school: "void", cost: 9, atk: 9, hp: 10, rarity: "legendary", art: "colossus", keywords: ["shield", "taunt"], text: "Shield, Taunt. A fallen star that stood back up." },
  { id: "kindle", name: "Kindle", kind: "spell", school: "ember", cost: 1, rarity: "common", art: "flame", effect: "damage", amount: 2, target: "any", text: "Deal 2 damage to any target." },
  { id: "pyre-burst", name: "Pyre Burst", kind: "spell", school: "ember", cost: 4, rarity: "rare", art: "burst", effect: "damage", amount: 5, target: "any", text: "Deal 5 damage to any target." },
  { id: "ember-storm", name: "Ember Storm", kind: "spell", school: "ember", cost: 5, rarity: "epic", art: "storm", effect: "aoe-enemy", amount: 3, target: "none", text: "Deal 3 damage to all enemy minions." },
  { id: "renewal-rain", name: "Renewal Rain", kind: "spell", school: "tide", cost: 2, rarity: "common", art: "rain", effect: "heal-hero", amount: 6, target: "none", text: "Restore 6 Health to your hero." },
  { id: "deep-insight", name: "Deep Insight", kind: "spell", school: "tide", cost: 3, rarity: "rare", art: "insight", effect: "draw2", amount: 2, target: "none", text: "Draw 2 cards." },
  { id: "wild-growth", name: "Wild Growth", kind: "spell", school: "grove", cost: 2, rarity: "common", art: "growth", effect: "buff", amount: 2, target: "friendly", text: "Give a friendly minion +2/+2." },
  { id: "soul-harvest", name: "Soul Harvest", kind: "spell", school: "void", cost: 3, rarity: "rare", art: "harvest", effect: "drain", amount: 3, target: "any", text: "Deal 3 damage. Restore 3 Health to your hero." },
];

export const TOKEN_EGG = { id: "ember-egg", name: "Ember Egg", kind: "minion", school: "ember", cost: 0, atk: 2, hp: 2, rarity: "common", art: "egg", keywords: [], text: "Warm to the touch." };

const byId = new Map(CARD_POOL.map((c) => [c.id, c]));
export function cardById(id) { return id === TOKEN_EGG.id ? TOKEN_EGG : byId.get(id); }

// Two 26-card decks with different school mixes, so each duel feels distinct.
export const PLAYER_DECK_IDS = [
  "cinder-sprite", "cinder-sprite", "sprout-guardian", "ash-wolf", "ash-wolf",
  "tide-acolyte", "moon-moth", "kindle", "kindle", "renewal-rain",
  "ember-knight", "reef-serpent", "thorn-stag", "wild-growth", "soul-harvest",
  "mist-duelist", "void-reaver", "pyre-burst", "deep-insight", "magma-golem",
  "umbral-witch", "ember-storm", "phoenix-warden", "elder-treant", "dawn-dragon",
  "storm-leviathan",
];
export const ENEMY_DECK_IDS = [
  "sprout-guardian", "cinder-sprite", "ash-wolf", "tide-acolyte", "moon-moth",
  "kindle", "renewal-rain", "ember-knight", "ember-knight", "reef-serpent",
  "thorn-stag", "wild-growth", "soul-harvest", "mist-duelist", "void-reaver",
  "void-reaver", "pyre-burst", "deep-insight", "magma-golem", "umbral-witch",
  "ember-storm", "phoenix-warden", "elder-treant", "storm-leviathan",
  "dawn-dragon", "starfall-colossus",
];
