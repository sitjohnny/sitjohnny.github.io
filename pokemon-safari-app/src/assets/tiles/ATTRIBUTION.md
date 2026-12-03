# Tile assets attribution

Terrain fields are original project art (CC0-1.0). Five tiles use Pokémon
FireRed/LeafGreen art: the Forest encounter patch fills a whole 16×16 tile with
the FRLG tall-grass tuft, the Lake ground is the FRLG sand tile, the Lake water
is the FRLG open-water tile, and the Lake and Mountain obstacle tiles use FRLG
rocks. The ripped sprites are recorded here, in `credits.ts`, and in
`safari-wiki/ASSET-SOURCES.md` under ADR 0005.

## Original project art

| File | Artist | Terms | Edits |
|------|--------|-------|-------|
| `ground.png`, `obstacle.png` | Project contributors | CC0-1.0 | None |
| `ground-mountain.png`, `grass-mountain.png` | Project contributors | CC0-1.0 | None |

## Pokémon FireRed/LeafGreen sprites composited into tiles

Props, the tall-grass tuft, and the rocks come from
[sheet 3870](https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/3870/)
("Ripped by Hoeloe — No Credit Needed"). Sprites are keyed off the sheet's
magenta background and cropped to their opaque bounds.

| File | Sprite | Edits |
|------|--------|-------|
| `grass.png` | Tall-grass tuft (16×8) | Darkened project ground + the tuft in both halves, the lower row shifted 8px, so blades fill the tile |
| `obstacle-lake.png` | Grey rock cluster | FRLG sand + rock resized to 13×12 |
| `obstacle-mountain.png` | Grey boulder | Project rock ground + boulder |

The Lake's sand and water are cropped from the FireRed/LeafGreen outdoor
tileset, [sheet 3863](https://www.spriters-resource.com/game_boy_advance/pokemonfireredleafgreen/asset/3863/)
("Ripped by fabnt — No credit needed").

| File | Sprite | Edits |
|------|--------|-------|
| `ground-lake.png` | Sand tile | Crop only |
| `grass-lake.png` | Rippled open water | Crop only |

Required attribution text: Pokémon and the source sprite artwork © Nintendo /
Creatures Inc. / GAME FREAK inc.; sheets 3870 and 3863 from The Spriters
Resource, ripped by Hoeloe and fabnt. Non-commercial fan project.
