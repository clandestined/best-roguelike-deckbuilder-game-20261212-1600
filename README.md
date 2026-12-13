# The Lantern Ledger

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/clandestined/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/clandestined/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

![make.fun entry](https://img.shields.io/badge/make.fun-roguelike%20deckbuilder-e8a33d)
![offline](https://img.shields.io/badge/plays-offline%20static%20files-3f7d74)
![license](https://img.shields.io/badge/license-MIT-blue)

A complete, original roguelike deckbuilder in the browser. You are Mara,
keeper of the last lit lamp in a flooded lighthouse. Build a deck of oil,
wick and brass, read every foe's intent before it lands, and climb seven
floors of branching rooms to ring the Drowned Bell silent.

## How it plays

- **Map of rooms** — seven floors: battles, elites, rests, a tide merchant,
  strange events, and the boss at the top. Every seed draws a new road.
- **Combat** — a hand of cards, 3 energy a turn, draw and discard piles,
  Block, and enemies who telegraph their next move (attack, buff, debuff,
  block, drain, summon) so you plan around it.
- **Combos** — Oil doubles Burn ticks, Flare Up doubles a Burn stack,
  Vulnerable adds 50% damage, Weak cuts attacks, Executioner's Lamp pays
  off big Burn stacks. Powers, Exhaust, card draw and energy tricks included.
- **Deckbuilding** — draft 1 of 3 cards after every fight, win relics from
  elites, upgrade cards at rests, buy and remove cards at the shop.
- Mouse and keyboard (1-9 plays a card, E ends the turn). Synthesised sound,
  hand-drawn SVG art, no network, no build step.

## Run it

Serve `game/` with any static server and open `index.html`, or just open the
file in desktop Chrome. `?seed=123` fixes the run; `?shot=combat|map|draft|boss`
stages the screenshot states.

## Structure

- `game/src/cards.js` — card and relic definitions, drafting
- `game/src/enemies.js` — enemy patterns and intents
- `game/src/map.js` — the branching run map
- `game/src/combat.js` — turns, energy, statuses, enemy actions
- `game/src/render.js` — cards, HUD, enemies and map markup
- `game/src/art.js` — all hand-drawn SVG art
- `game/src/fx.js` — damage numbers, shake, synthesised sound
- `game/src/main.js` — screens and the run state machine
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier
