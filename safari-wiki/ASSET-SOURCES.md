# Asset sources

Every imported asset gets a row here before it enters `src/assets/`. This table is the audit trail for ADR 0005.

Source index: [Pokémon Gen 3 or so Ultimate Tileset Collection](https://docs.google.com/document/d/1oljKeOK1LBnkr3RYBmH1o4wSRY9gALgyDbHpqQSu0vU/edit?tab=t.0). The index is a meta-list, not a license; verify each linked page before import.

| Asset | File(s) | Artist | Source | Terms | Edits | Credit text | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Safari Zone / Tall Grass | TBD | Ekat99 | Tileset index → Ekat99 | Non-commercial; credit required per index; verify page | Verify | Ekat99 | candidate |
| Tree Tiles / Path Tiles EX / Animated Wildflowers | TBD | J-Treecko252 | Tileset index → J-Treecko252 | Non-commercial; credit required per index; verify page | Verify | J-Treecko252 | candidate |
| More Trees | TBD | Magiscarf | Tileset index → Magiscarf | Non-commercial; credit per page | Verify | Magiscarf | candidate |
| Free Tileset 16×16 | TBD | ChaoticCherryCake | Tileset index → ChaoticCherryCake | Non-commercial; credit required per index; verify page | Verify | ChaoticCherryCake | candidate |
| Pond And Bridge | TBD | Ekat99 | Tileset index → Ekat99 | Non-commercial; credit required per index; verify page | Verify | Ekat99 | candidate |
| Rivers and Lakes | TBD | IgnathiusNZX | Tileset index → IgnathiusNZX | Non-commercial; credit required per index; verify page | Verify | IgnathiusNZX | candidate |
| White Sand Shore | TBD | J-Treecko252 | Tileset index → J-Treecko252 | Non-commercial; credit required per index; verify page | Verify | J-Treecko252 | candidate |
| All Cliffs / Snowpoint | TBD | Ekat99 | Tileset index → Ekat99 | Non-commercial; credit required per index; verify page | Verify | Ekat99 | candidate |
| Crystal Caves | TBD | Magiscarf | Tileset index → Magiscarf | Non-commercial; credit per page | Verify | Magiscarf | candidate |
| Rock Tiles | TBD | J-Treecko252 | Tileset index → J-Treecko252 | Non-commercial; credit required per index; verify page | Verify | J-Treecko252 | candidate |
| Flower props, ranger post, sign, meadow/wet overlays, Warden sprite | TBD | Project contributors | Original or script-assisted | Project MIT | Yes | Pokémon Safari project contributors | planned |

## Shipped assets

| Asset | File(s) | Artist | Source | Terms | Edits | Credit text | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Warden Fern trainer portrait | `pokemon-safari-app/src/assets/warden/warden-fern-portrait.png` | Project contributors (generated) | Generated for this project on 2026-12-03; no external source | Project MIT | Prompted full-body sprite, chroma-keyed and reduced to a 59×77 pixel portrait to match Brook and Rook | Pokémon Safari project contributors | shipped 2026-12-03 in the Forest Duel intro, Trail panel, and map marker |
| Warden Brook portrait | `pokemon-safari-app/src/assets/warden/warden-brook-portrait.png` | Project contributors (generated) | Generated for this project on 2026-12-03; no external source | Project MIT | Prompted full-body sprite, chroma-keyed and reduced to a 59×77 pixel portrait to match the Warden set | Pokémon Safari project contributors | shipped 2026-12-03 in the Lake Duel intro, Trail panel, and map marker |
| Warden Rook portrait | `pokemon-safari-app/src/assets/warden/warden-rook-portrait.png` | Project contributors (generated) | Generated for this project on 2026-12-03; no external source | Project MIT | Prompted full-body sprite, chroma-keyed and reduced to a 59×77 pixel portrait to match the Warden set | Pokémon Safari project contributors | shipped 2026-12-03 in the Mountain Duel intro, Trail panel, and map marker |
| Forest trunk/stump arena | `safari-wiki/prototypes/forest-duel/assets/forest-arena.svg` (study); `pokemon-safari-app/src/assets/overlays/forest-arena.svg` (app) | Project contributors | Original SVG for the Forest Duel prototype | Project MIT | None | Pokémon Safari project contributors | shipped 2026-12-03 as the duel arena background |
| Terrain tiles | `pokemon-safari-app/src/assets/tiles/{ground,obstacle,ground-mountain,grass-mountain}.png` | Project contributors | Generated in-repo | Project MIT | None | Terrain tiles — original project art, CC0-1.0. | shipped 2026-12-03 as the Forest and Mountain terrain |
| FRLG overworld props and tile sprites | `pokemon-safari-app/src/assets/decor/{tree,pine,moss-rock,snow-rock,flower-red,flower-blue,flower-white,mushroom-red,mushroom-brown,reed}.png`; `pokemon-safari-app/src/assets/tiles/{grass,obstacle-lake,obstacle-mountain}.png` | Game Freak / Nintendo; ripped by The Spriters Resource | Sheet [3870](https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/3870/) (ripped by Hoeloe) | Pokémon © Nintendo/Creatures/GAME FREAK; non-commercial fan use recorded under ADR 0005 | Keyed the magenta sheet background and cropped each sprite; tinted one mushroom and the snow rock; the tall-grass tuft fills a whole tile over darkened project ground, and two rocks are composited over terrain | Pokémon FireRed/LeafGreen overworld props and tile sprites © Nintendo / Creatures Inc. / GAME FREAK inc.; sheet 3870 from The Spriters Resource (ripped by Hoeloe) | shipped 2026-12-03 as biome props and the encounter/obstacle tiles |
| FRLG Lake tiles | `pokemon-safari-app/src/assets/tiles/{ground-lake,grass-lake}.png` | Game Freak / Nintendo; ripped by The Spriters Resource | Sheet [3863](https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/3863/) (ripped by fabnt) | Pokémon © Nintendo/Creatures/GAME FREAK; non-commercial fan use recorded under ADR 0005 | Cropped the sand and rippled open-water tiles | Pokémon FireRed/LeafGreen Lake tiles © Nintendo / Creatures Inc. / GAME FREAK inc.; sheet 3863 from The Spriters Resource (ripped by fabnt) | shipped 2026-12-03 as the Lake sand and water |
| Lake duel arena | `pokemon-safari-app/src/assets/overlays/lake-arena.jpg` | Project contributors (generated) | Generated for this project on 2026-12-03; no external source | Project MIT | Resized to 720×1280 | Pokémon Safari project contributors | shipped 2026-12-03 as the Lake duel background |
| Mountain duel arena | `pokemon-safari-app/src/assets/overlays/mountain-arena.jpg` | Project contributors (generated) | Generated for this project on 2026-12-03; no external source | Project MIT | Resized to 720×1280 | Pokémon Safari project contributors | shipped 2026-12-03 as the Mountain duel background |

## Prototype assets (not shipped)

| Asset | File(s) | Artist | Source | Terms | Edits | Credit text | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pokémon Gen V sprites | `bulbasaur.png`, `ivysaur.png`, `venusaur.png`, `butterfree.png`, `pidgey.png`, `charmander.png`, `caterpie.png`, `spearow.png`, `rattata.png`, `oddish.png`, `poliwag.png` and `*-arena.png`; `world-habitats/assets/{bulbasaur,butterfree,caterpie,oddish,pidgey,poliwag,rattata,spearow}.png` (copies) | PokéAPI sprite contributors | [PokeAPI sprites, Gen V](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/black-white) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; verify sprite attribution | Cropped transparent margins for arena use; scaled in CSS or canvas | PokéAPI sprites | prototype only; not shipped |
| Green Trail Badge (placeholder) | `green-trail-badge.png` | PokéAPI sprite contributors | [PokeAPI sprites, badges](https://github.com/PokeAPI/sprites/tree/master/sprites/badges) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; verify sprite attribution | Earth Badge sprite used unmodified as the invented Green Trail Badge | PokéAPI sprites | prototype only; not shipped |
| Habitats study terrain tiles | `world-habitats/assets/{ground,grass,obstacle}.png` | Project contributors | Copied from `pokemon-safari-app/src/assets/tiles/` (original Gen 1–3-inspired pixel art) | MIT | Tinted per biome and pocket at draw time; no file edits | © Pokémon Safari project contributors — original fan-inspired pixel tiles. | prototype only; not shipped |
| Habitats study Red walker | `world-habitats/assets/red-{down,up,left,right}-{0,1,2}.png` | FrenchOrange (sheet upload) | [Player Sprites — Pokémon FireRed / LeafGreen](https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/52432/) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; the upload grants no redistribution license | Extracted from 16×32 walk cells, cropped to 16×20, and orange-keyed to transparency (copied from `pokemon-safari-app/src/assets/player/`) | Pokémon and the source sprite artwork © Nintendo / Creatures Inc. / GAME FREAK inc.; sheet uploaded by FrenchOrange | prototype only; not shipped |
| Habitats study Poké Ball frames | `world-habitats/assets/ball-{closed,mid-open,full-open}.png` | Project contributors | Copied from `pokemon-safari-app/src/assets/encounter/` | Project MIT; repo asset, no external source recorded | No file edits; scaled to 64px in CSS | Pokémon Safari project contributors | prototype only; not shipped |

## Rules

- No import without a row.
- Record the exact source URL and the artist's credit text from the linked page, not just the index.
- If edits are forbidden, use the asset as-is or choose another.
- Keep the project non-commercial; no paywalls, ads, or asset resale.
