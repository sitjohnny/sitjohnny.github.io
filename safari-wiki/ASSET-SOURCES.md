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

## Prototype assets (not shipped)

| Asset | File(s) | Artist | Source | Terms | Edits | Credit text | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pokémon Gen V sprites | `bulbasaur.png`, `ivysaur.png`, `venusaur.png`, `butterfree.png`, `pidgey.png`, `charmander.png`, `caterpie.png`, `spearow.png`, `rattata.png`, `oddish.png`, `poliwag.png` and `*-arena.png`; `world-habitats/assets/{bulbasaur,butterfree,caterpie,oddish,pidgey,poliwag,rattata,spearow}.png` (copies) | PokéAPI sprite contributors | [PokeAPI sprites, Gen V](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/black-white) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; verify sprite attribution | Cropped transparent margins for arena use; scaled in CSS or canvas | PokéAPI sprites | prototype only; not shipped |
| Warden Fern trainer placeholder | `warden-fern.png` | Pokémon Showdown contributors | [Showdown trainer sprite](https://play.pokemonshowdown.com/sprites/trainers/pokemonranger.png) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; replace with original Warden art before ship | Cropped to 59×77 with 2px padding | Pokémon Showdown trainer sprites | prototype placeholder; not shipped |
| Forest trunk/stump arena | `forest-arena.svg` | Project contributors | Original SVG for this prototype | Project MIT | — | Pokémon Safari project contributors | prototype only; not shipped |
| Green Trail Badge (placeholder) | `green-trail-badge.png` | PokéAPI sprite contributors | [PokeAPI sprites, badges](https://github.com/PokeAPI/sprites/tree/master/sprites/badges) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; verify sprite attribution | Earth Badge sprite used unmodified as the invented Green Trail Badge | PokéAPI sprites | prototype only; not shipped |
| Habitats study terrain tiles | `world-habitats/assets/{ground,grass,obstacle}.png` | Project contributors | Copied from `pokemon-safari-app/src/assets/tiles/` (original Gen 1–3-inspired pixel art) | MIT | Tinted per biome and pocket at draw time; no file edits | © Pokémon Safari project contributors — original fan-inspired pixel tiles. | prototype only; not shipped |
| Habitats study Red walker | `world-habitats/assets/red-{down,up,left,right}-{0,1,2}.png` | FrenchOrange (sheet upload) | [Player Sprites — Pokémon FireRed / LeafGreen](https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/52432/) | Pokémon © Nintendo/Creatures/GAME FREAK; fan project, non-commercial; the upload grants no redistribution license | Extracted from 16×32 walk cells, cropped to 16×20, and orange-keyed to transparency (copied from `pokemon-safari-app/src/assets/player/`) | Pokémon and the source sprite artwork © Nintendo / Creatures Inc. / GAME FREAK inc.; sheet uploaded by FrenchOrange | prototype only; not shipped |
| Habitats study Poké Ball frames | `world-habitats/assets/ball-{closed,mid-open,full-open}.png` | Project contributors | Copied from `pokemon-safari-app/src/assets/encounter/` | Project MIT; repo asset, no external source recorded | No file edits; scaled to 64px in CSS | Pokémon Safari project contributors | prototype only; not shipped |

## Rules

- No import without a row.
- Record the exact source URL and the artist's credit text from the linked page, not just the index.
- If edits are forbidden, use the asset as-is or choose another.
- Keep the project non-commercial; no paywalls, ads, or asset resale.
