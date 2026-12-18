# Emberfall Duels — a complete original card game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/aitian1121/makefun-emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/aitian1121/makefun-emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entered in [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000) on make.fun.

A complete, original card duel that plays offline in a desktop browser from
its own static files. No network requests, no external assets: every card
illustration is hand-drawn SVG and every sound is synthesized with WebAudio.

## Play

Serve the `game/` folder with any static file server and open it in Chrome
(or any desktop browser), then press **START THE DUEL**:

```sh
cd game && python3 -m http.server 8080   # then open http://localhost:8080
``` You face Vesper, the Ash Witch — break her ember from
♥30 to ♥0 before she breaks yours.

- **24 original cards** across four schools (Ember, Tide, Grove, Void):
  17 minions and 7 spells, each with mana cost, Attack/Health and rarity
- **Mana crystals** grow by one each round up to 10 and refill every turn
- **Keywords**: ⚡ Charge, 🛡 Taunt, ✦ Shield, ♥ Lifesteal, Battlecries and
  Deathrattles (a Phoenix that leaves an egg, a Moth that draws)
- **A readable AI opponent** that spends mana efficiently, trades into
  threats, respects Taunt and pushes lethal — watch her hand of card backs
- **Battle log, damage floaters, hover-to-enlarge hand**, synthesized sound
- **Keyboard + mouse**: click cards and targets, `1–9` play a card,
  `Space` end turn, `Esc` cancel, `M` mute, `H` help, `Enter` start/rematch
- Title screen, how-to-play panel, victory and defeat screens with stats

## Layout

- `game/index.html` — page shell and all styling
- `game/src/cards.js` — the 24-card pool and both decks
- `game/src/engine.js` — rules: mana, combat, keywords, spells, fatigue
- `game/src/ai.js` — Vesper's decision heuristics
- `game/src/render.js` — table, cards, heroes, log and overlays
- `game/src/art.js` — SVG creature illustrations and hero portraits
- `game/src/audio.js` — WebAudio-synthesized sound effects
- `game/src/main.js` — input, turn flow, AI pacing, test hooks
- `main.ts` — Node 22 entry point: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real JPEG renders of the game (title, mid-duel, victory, defeat)
- `transcripts/` — notes on the AI sessions that built it

## Run the entry point

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
