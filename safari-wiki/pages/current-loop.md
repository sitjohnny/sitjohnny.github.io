---
status: settled
updated: 2026-12-03
---

# Current loop

Verified against `pokemon-safari-app/src` on 2026-12-02.

## Session shape

Explore an infinite procedural Forest on a tile grid. Every grass step rolls an encounter candidate; candidates queue and resolve one at a time. Encounters run as a modal overlay and pause movement.

## Encounter stages

`appear → question → feedback → (timing → shake → (result | failBeat → timing) → result) | flee → recap`

- **Appear**: artwork, rarity, shiny roll.
- **Question**: one adaptive Education Question.
- **Feedback**: correct/incorrect copy. Correct grants +15% catch chance and three throws; incorrect ends the encounter with no catch phase (2026-12-03).
- **Timing**: a moving marker over a sweet spot; the grade modifies catch chance.
- **Shake**: three shake beats; caught or break-free.
- **Catch chance**: rarity base + education bonus + timing grade + ball/berry modifiers, clamped to 0–1. The player never sees the full percentage.
- **Result / flee / recap**: a catch records the dex entry; a wrong answer flees straight to the recap with the correct answer.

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

- Three biomes: Forest, Lake, and Mountain, each its own seeded infinite world with its own recoloured tile set (Forest green, Lake sand/water, Mountain rock/snow), props, and signature encounter types.
- Habitat pockets bias species weights within a rarity band; every pool stays non-empty.
- The Trail Button panel carries the trail pass: Forest is always open, the Forest Warden opens Lake, the Lake Warden opens Mountain.
- Warden duels gate the trails; no inventory, currency, or shop.

## Warden duels

`intro → choose → question → feedback → attack → result → reward`

- **Calling a Warden**: each trail counts the species caught on it. A catch increments only the trail the player is standing on, so the Trail Button tracks the biome in view and a win on one trail never fills the next one. Every trail asks for the same cap (`WARDEN_CATCH_THRESHOLD`, 30) from `wardens.ts`; the per-trail counts persist in the save envelope under `sightings`.
- **Intro**: the Warden, the rules strip, and both teams; a team builder edits the caught roster.
- **Question**: one Education Question per attack turn; right raises damage, wrong costs the turn.
- **Result**: the badge, plus a free retry on a loss.
- **Reward**: after a win, a random legendary joins the dex. The result card fades out and the legendary arrives in the same caught-Pokémon card, with a gold stamp and one bloom behind the artwork. The card names the trail the win opened; Continue returns to the map (ADR 0007).
- The legendary is a normal catch: it lands in the Pokédex and the team builder, but it does not auto-join the team. Already-caught legendaries are skipped until the set is complete.

## Dormant progression

Data files exist without consumers:

- `src/data/unlocks.ts` — Lake at 10 catches, Mountain at 30 (Warden defeats are the real gate).
- `src/data/dailyRewards.ts` — ball/berry amounts.
- `src/data/captureModifiers.ts` — great ball and berry modifiers; the flow hardcodes a poke ball and no berry.

## Platform constraints

- Static build on GitHub Pages; HashRouter under `/pokemon-safari/`.
- PokéAPI is fetched once into a versioned cache; the game requires a full roster cache to start.
- Phone-first, one-handed controls; reduced-motion support is already threaded through encounters.
