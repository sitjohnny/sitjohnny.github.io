# Asset sourcing prefers fan-made packs but allows ripped Nintendo tilesets

**Status:** accepted

The project is a free, non-commercial fan game with a small audience, and it already ships a ripped player sprite under a documented exception. We will prefer original fan-made tilesets with artist credit, use original or script-assisted art for props and landmarks, and allow ripped Nintendo tilesets where a needed tile has no suitable alternative. Every imported asset is recorded with its source and terms; the project stays non-commercial and does not sell or license the art.

## Considered options

- **Fan-made and original art only** — rejected: it limits the visual target and slows the biome work; the owner accepts the risk for a low-exposure, non-commercial project.
- **Ripped tilesets first** — rejected: fan-made packs fit the style and honor artists; ripped assets are a fallback, not the default.

## Consequences

- `ASSET-SOURCES.md` and per-folder `ATTRIBUTION.md` are mandatory for every import.
- The existing player-sprite exception is now the first instance of a broader policy, not an isolated one.
- The project must remain non-commercial: no paywalls, ads, or asset resale.
- Provenance is auditable, so a takedown request can be handled by removing the named files.
