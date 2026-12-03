# Safari design wiki

Catalog of maintained design knowledge for Pokémon Safari. Read this first.

## Orientation

- [Current loop](pages/current-loop.md) — what the game does today, verified against `pokemon-safari-app/src`.
- [Design direction](pages/design-direction.md) — the emerging concept and how it addresses the four problems.
- [World visuals](pages/world-visuals.md) — making procedurally generated places read as distinct places.
- [Open questions](pages/open-questions.md) — decisions still on the frontier.

## Measurement

- [Telemetry](pages/telemetry.md) — what we measure, what we refuse to measure, and why now.

## Specs

- [Forest Warden vertical slice](specs/2026-12-02-forest-warden-slice.md) — implementation-ready plan for the first slice.
- [Trails prototype mobile HUD](specs/2026-12-02-trails-prototype-mobile-hud.md) — study-only acceptance plan for the phone D-pad, one-label HUD, and slimmer trail pass.

## Decisions

- [ADR 0001: Warden duels are set-piece encounters](adr/0001-battle-as-set-piece.md)
- [ADR 0002: Wrong answers cost power, not the encounter](adr/0002-fail-forward-education.md)
- [ADR 0003: School subjects are opt-in](adr/0003-opt-in-subjects.md)
- [ADR 0004: Wardens gate biomes](adr/0004-wardens-gate-biomes.md)
- [ADR 0005: Asset sourcing](adr/0005-asset-sourcing.md)
- [ADR 0006: Analytics identifier without a consent banner](adr/0006-analytics-identifier-without-consent-banner.md)
- [ADR 0007: A won duel hands over a legendary](adr/0007-won-duel-hands-over-a-legendary.md)

## Prototypes

- [Prototypes](prototypes/README.md) — throwaway studies, served locally; only studies cited as a reference source are versioned. Versioned: Forest Duel (Fern Warden Duel with team builder) and Habitats and Biomes (the Trails direction: paths through pocket habitats, with tile-biased encounters, a wrong-answer single throw, a three-band Poké Ball catch, a stamped trail record, and a lock-aware trail pass). Local-only, absent from a clone: Forest Trailhead (Trail Button is the kept Warden discovery treatment; older variants remain for comparison) and Forest Field Quests (three quest-board treatments, on hold).

## Sources

- [Raw source index](raw/README.md)
- [Tileset index](raw/tileset-index.md)
