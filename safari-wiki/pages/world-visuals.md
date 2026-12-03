---
status: draft
updated: 2026-12-03
---

# World visuals

## Today

Three biomes share one family of 16×16 project terrain tiles and differ by palette and props: Forest green with a full tall-grass encounter tile, Lake Pokémon sand around a real body of water, Mountain grey rock and snow. The Lake sand and water and the Lake/Mountain obstacle tiles are FireRed/LeafGreen crops (sand tile, rippled water tile, grey rock cluster, grey boulder), and the Forest patch fills its whole tile with the FRLG tall-grass tuft over darkened project ground, so a walkable patch and an impassable tile each read as real ground. The water tile carries the FRLG wave arcs, so a lake reads as water rather than flat blue. Lake water is a low-frequency field plus a guaranteed pond beside spawn, and the sand ring next to a water tile grows pale flowers. Decor draws at source aspect in a second pass: trees, flowers, rocks, and snow-loaded pines keep their GBA silhouettes. Trees, pines, and both rock props occupy their tile, so the Mountain's height is something to walk around rather than through. Terrain is still pure noise; the habitat pockets that bias encounters are invisible.

## Goal

Make the procedurally generated world read as distinct places:

- **Pockets have signatures.** A wetland pocket shows water and pale flowers; a meadow shows flowers; woodland and canopy show trees. Rocks, mushrooms, and stumps stay out of the Forest, where they read as Mountain or path dressing rather than a green trail.
- **Types follow the terrain.** Each pocket biases a short list of Pokémon types, and the tile underfoot adds its own bias, so the props are a promise: ponds show Water types, flowers show Bug types, stumps show Poison/Grass, dense trees show Flying.
- **Biomes have palettes and landmarks.** Forest is green and shaded; Lake is blue and sand; Mountain is rock, snow, and pines carrying snow. Each has one landmark that doubles as the Warden trailhead.
- **Props, not clutter.** A small set of 16×16 props scattered deterministically; no new collision until the decor layer proves itself.

## Encounter rhythm

Encounters are not ambient Pokémon standing in the world. The tile underfoot
sets a hidden encounter chance: dense grass is the hottest, water and snow are
next, bare ground is low, and trail is lowest. The same tile quietly biases the
species type: grass favors Grass and Bug, water favors Water, snow favors
Water and Ice, and trail favors Normal and Flying. The player never sees odds,
step counts, or a habitat readout. A sighting opens straight into the answer
screen. A wrong answer forfeits the math boost and leaves one throw, per
ADR 0002; a miss ends the sighting with **It got away.** A correct answer
grants three throws through nested Good (+5%), Great
(+15%), and Perfect (+25%) catch bands, with the +15% math boost shown. Each
throw resolves through a slow, alternating Poké Ball sway. A band hit rolls
against main's rare catch chance plus the math and band boosts; a miss always
breaks free. A caught sighting lands on a stamped trail record. The bottom Trail pass tag names the location only; the seed stays
in the URL and the New seed control.

## Pocket type affinity

- The tile adds +4 weight for every matching species type; the pocket list adds +2; base weight is 1. Both stack.
- Mapping: wetland Water/Grass; meadow Bug/Grass/Fairy; woodland Bug/Grass/Poison; canopy Flying/Bug/Grass.
- Non-matches remain in the pool, so every rarity band stays non-empty.
- The visible props, the tile bias, and the weighting share one world lookup: what you see is what you catch.

## Trail pass

The phone's trail pass is a paper ticket sheet, not a row of flat buttons. The
sheet keeps the **Trail pass** title, the trail cards, and the footer, but drops
the header kicker and lede. Each trailhead shows a 3×3 terrain thumbnail, its
habitat names, and a stamped state: **Here** for the active trail, **Locked**
with a visible reason for a closed one. Locked trailheads are disabled and a `?b=mountain` study link falls
back to Forest. The sample state has Forest and Lake open; the Lake Warden
still gates Mountain. The top-left biome plate is gone; the bottom tag is the
single location label.

## Proposed layers

1. **Base terrain** — existing ground/grass/obstacle, plus per-biome palette variants.
2. **Pocket overlay** — deterministic props keyed by `pocketAt`, plus a type-affinity weight in encounter resolution.
3. **Landmark** — one authored set-piece per biome at the trailhead.
4. **Paths** — chosen for the Trails treatment: a warped path grid ties the pockets together and carries the route read; collision is unchanged.

## Constraints

- 16×16 pixel art, nearest-neighbor, matching the existing tiles.
- Deterministic from the world seed; props must not flicker as chunks evict.
- Canvas-drawn; no DOM node per prop.
- Props never change encounter eligibility. Trees, pines, moss rocks, and snow rocks block their tile; flowers, cattails, lilies, stumps, signs, and the ranger post stay walkable.
- Type affinity layers on top of the existing habitat weighting; it never empties a rarity pool.

## Asset policy

The project uses a curated non-commercial Pokémon tileset index. In priority order:

1. Prefer original fan-made packs, credited per the artist's terms.
2. Use original or script-assisted art for props and landmarks where a pack has no suitable tile.
3. Allow ripped Nintendo tilesets where a needed tile has no suitable fan-made or original option; record the source and accept the non-commercial risk.
4. Stay on the 16×16 grid. Do not rescale 32×32 packs; many artists forbid edits.
5. Record every imported asset in `ASSET-SOURCES.md` and the tile attribution file before use.

The project must remain non-commercial: no paywalls, ads, or asset resale.

## Candidate 16×16 packs

- **Forest**: Ekat99 Safari Zone / Tall Grass; J-Treecko252 Tree Tiles, Path Tiles EX (Worn Grass), Animated Wildflowers; Magiscarf More Trees; ChaoticCherryCake Free Tileset 16×16.
- **Lake** (spec only): Ekat99 Pond And Bridge; IgnathiusNZX Rivers and Lakes; J-Treecko252 White Sand Shore.
- **Mountain** (spec only): Ekat99 All Cliffs / Snowpoint; Magiscarf Crystal Caves; J-Treecko252 Rock Tiles.

Each candidate's page must be checked for credit and edit terms before import. The index is a meta-list, not a license.

**Shipped instead:** the terrain fields are the project's own smooth tiles; the discrete props (trees, pines, flowers, mushrooms, rocks, reeds) and the three composited tile sprites use FireRed/LeafGreen sheet 3870 (ripped by Hoeloe), recorded in `ASSET-SOURCES.md` and both `ATTRIBUTION.md` files. This is the ripped-tileset path in ADR 0005, item 3; the fan-pack candidates above are kept for future landmark work.

## Open

- Which props encode each pocket?
- How the four effectiveness tiers are worded in the duel UI.
- The first Warden's landmark and clearing.
