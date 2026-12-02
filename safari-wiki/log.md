# Log

Append-only history. Newest entries at the bottom.

## [2026-12-02] setup | Created the Safari design wiki

- Instantiated the LLM Wiki pattern: `raw/`, `pages/`, `index.md`, `log.md`, schema in root `AGENTS.md`.
- Seeded with the current loop, the emerging direction, and open questions.

## [2026-12-02] decision | Warden duels are set-piece encounters

- Recorded in ADR 0001.

## [2026-12-02] decision | Fail forward on wrong answers

- Recorded in ADR 0002.

## [2026-12-02] decision | School subjects are opt-in after math

- Recorded in ADR 0003.

## [2026-12-02] decision | Wardens gate biomes

- Recorded in ADR 0004.

## [2026-12-02] decision | Duel and team format settled

- Fixed Team of three, type-only, chosen on the Dex page.
- Three hearts each, three rounds, sudden-death tie-break, free retry.

## [2026-12-02] setup | Moved the wiki to a tracked path

- `docs/` is gitignored; the wiki and ADRs now live in `safari-wiki/` so they can be versioned.

## [2026-12-02] direction | World readability

- Added `pages/world-visuals.md`: pocket signatures, biome palettes, landmarks, and a decorative prop layer.

## [2026-12-02] decision | Round 3 settled

- Subjects are opt-in, mix uniformly, and Wardens draw only from enabled subjects.
- Wardens wait at visible trailhead landmarks; victory opens the next biome.
- Endgame is a Champion, then rematches and collection.
- Quests open in a HUD sheet; badges sit on the Dex page.
- Content is general knowledge, 20 questions per subject per age band.

## [2026-12-02] direction | World visuals and type affinity

- Variety is phased: place identity, props, and the Forest landmark first; macro terrain later.
- Pockets bias types as well as habitats, so the visible props predict encounters.
- Asset sourcing policy, 16×16 shortlist, and credit placement are open.

## [2026-12-02] decision | Round 5 settled

- Pocket type affinity layers on habitat; any type match is 3×, habitat is 5×, both 15×.
- Duels use the real 18-type chart with four effectiveness tiers.
- Science and World use a separate Question Level: Sprout (6–8) or Explorer (9–10).
- Asset policy is fan-made first, original art for gaps, ripped tilesets as fallback (ADR 0005).
- 16×16 grid and shortlist confirmed; credits go in the table, attribution files, and Settings.

## [2026-12-02] spec | Forest Warden vertical slice written

- Implementation-ready spec covers save v3, question bank, fail-forward, team, duel, quests, decor/type affinity, assets, tests, and build order.
- Awaiting owner approval before code.

## [2026-12-02] decision | The throw gets its own clearing

- `BallShake` now runs on one type-tinted clearing instead of a small dialog: ball on a light pool, name and type badge beneath, and a floating paper sheet carrying "Throw n of max" plus one pip per shake.
- Sway travels left↔right on the ball's base (±7px, 4°), mirrored each shake; the first sway runs at ~60% amplitude so it eases out of the landing. 520ms per sway, 240ms gaps.
- Caught is a burst: 460ms overshoot pop, expanding gold ring, pool bloom, four outward sparks, and a 320ms flash confined to the clearing so the sheet stays readable.

## [2026-12-02] decision | Telemetry now, retention later

- Add a small measurement layer before the progression spine ships: arrival and return, boot health, the encounter loop, session close, and the analytics switch itself.
- Arrival splits into Visitor, Visit, Active, and Played; DAU and WAU count Active Visitors.
- Retention is recorded, not managed, until the spine gives a player a reason to return.
- A persistent anonymous Analytics Id, on by default, no consent banner; recorded in ADR 0006.
- Anything naming an unshipped mechanic waits for that mechanic. See `pages/telemetry.md`.

## [2026-12-02] reconciliation | Wizard wiring corrected against the telemetry decisions

- The provider now starts after the first paint rather than after boot, so a player who bounces at the loading screen is still counted; it never blocks paint.
- Autocapture, session recording, surveys, pageviews, and person profiles are off; the identifier is in local storage, not a cookie.
- Only the agreed moments are sent. The wizard's extra Dex and Settings events were removed.
- The Settings switch and the in-app privacy page exist, and switching usage data off deletes the identifier.
- Boot and crash health are read as bugs, not engagement.

## [2026-12-02] decision | The recap keeps the result heading

- The recap is the same card as the result, so it keeps that card's heading — "Gotcha!" or "It got away!" — instead of announcing itself as "Quick recap". Only the sheet's content changes.
- The correction is pressed onto the sheet beneath the heading (260ms scale/rotate settle) rather than replacing the celebration, so a wrong answer reads as an addition to the catch, not a new screen.
- The heading is carried from the encounter outcome (`session.lastCaught`), not from copy inside the recap.

## [2026-12-02] decision | Prototypes live in the design wiki

- Design studies move to `safari-wiki/prototypes/`, one folder per study, served locally with a static file server.
- They never live in `pokemon-safari-app/public/`: everything there is copied into the build and published to GitHub Pages, which leaked an unfinished study earlier.
- Studies stay out of the app's toolchain — no bundler, no framework, no tests — and are deleted once their decision is written up.
