---
status: settled
updated: 2026-12-02
---

# Current loop

Verified against `pokemon-safari-app/src` on 2026-12-02.

## Session shape

Explore an infinite procedural Forest on a tile grid. Every grass step rolls an encounter candidate; candidates queue and resolve one at a time. Encounters run as a modal overlay and pause movement.

## Encounter stages

`appear → question → feedback → timing → shake → (result | failBeat → timing) → (result | flee) → recap?`

- **Appear**: artwork, rarity, shiny roll.
- **Question**: one adaptive Education Question.
- **Feedback**: correct/incorrect copy. Correct grants +15% catch chance and three throws; incorrect currently flees after the hold.
- **Timing**: a moving marker over a sweet spot; the grade modifies catch chance.
- **Shake**: three shake beats; caught or break-free.
- **Catch chance**: rarity base + education bonus + timing grade + ball/berry modifiers, clamped to 0–1. The player never sees the full percentage.
- **Result / flee / recap**: a catch records the dex entry; a wrong answer routes to recap.

## Education

- Math only: addition, subtraction, multiplication, division.
- Six digit-class levels; operators and levels are player settings.
- Adaptive fact weights come from persisted attempt stats.
- Spelling exists behind a disabled provider; do not treat it as shipped.
- The question is a gate, not a mechanic: it modifies catch chance and throw count.

## Collection and save

- Pokédex tracks seen, first encounter, first catch, catch count, and shiny owned.
- Roster: national ids 1–649 plus 45 megas/primals at synthetic ids 650+.
- Save is versioned localStorage (`dex` + `explore` position). No account, no backend.
- Dex filters: status, mode (national/mega), type.

## World

- One biome: Forest.
- Habitat pockets bias species weights within a rarity band; every pool stays non-empty.
- No inventory, currency, team, trainer, or battle.

## Dormant progression

Data files exist without consumers:

- `src/data/unlocks.ts` — Lake at 10 catches, Mountain at 30.
- `src/data/dailyRewards.ts` — ball/berry amounts.
- `src/data/captureModifiers.ts` — great ball and berry modifiers; the flow hardcodes a poke ball and no berry.

## Platform constraints

- Static build on GitHub Pages; HashRouter under `/pokemon-safari/`.
- PokéAPI is fetched once into a versioned cache; the game requires a full roster cache to start.
- Phone-first, one-handed controls; reduced-motion support is already threaded through encounters.
