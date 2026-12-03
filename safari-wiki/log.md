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

## [2026-12-02] direction | Arcade round chosen; root-ring arena pass

- Arcade is the chosen Warden Duel round: a full-screen dusk root-ring, large grounded fighters, corner hearts and type badges, type-tinted auras, a paper question box, and a dark team rail.
- The shared intro/result shell stays paper; Field Guide and Trail Map remain in the prototype for comparison until sign-off.
- The implementation spec waits on owner approval; no production code changed.

## [2026-12-02] refinement | Warden becomes a trainer; editable team; biome arena

- Fern is now a person: the Green Trail Warden, represented in the prototype by a Pokémon Ranger trainer sprite (temporary placeholder).
- Fern has a three-Pokémon roster: Bulbasaur (1 heart, lead), Ivysaur (2 hearts, mid), Venusaur (3 hearts, ace). The ace has the most hearts and is the active duelist in the current slice; the other two are shown as team reserves.
- Before the challenge, the player can pick any three of five caught Pokémon on the intro sheet. The challenge is disabled until three are chosen, and the selection carries into the duel and a rematch.
- The Forest arena is now an ancient hollow trunk and cut-stump floor with bark, moss, roots, and fireflies; Fern stands on a root ledge. The round background now derives from the biome rather than a generic root-ring.
- Added reactive Warden motion (flinch on a hit; command on a counter) and a fighter-swap entrance. The team picker stays instant; motion is transform/opacity, 200–300ms ease-out, and respects reduced motion.
- Prototype only. The implementation spec and production code are unchanged pending owner sign-off; the Warden team's bench is visual, not a three-Pokémon battle sequence.

## [2026-12-02] refinement | Warden team fights in sequence; any caught can join the player team

- Fern now sends out Bulbasaur (1 heart), Ivysaur (2), then Venusaur (3) as each is knocked out. The player has 3 shared hearts, not per-fighter hearts; a correct answer damages the active Warden, a KO sends out the next, all three Warden KOs win, and 0 player hearts loses. The old three-question/3-round resolution and sudden-death tie-break are retired.
- The duplicate ace-health row in the arena is gone; the Warden team cards are the only Warden health display (gold active, DOWN for knocked out, fainted sprites).
- Player team members are reusable every question; the `used`/`OUT` state is gone. The intro's inline caught roster was replaced by an Edit action and a dedicated team builder: three slots plus a scrollable grid of every caught Pokémon, scalable past the five-species cap.
- Added Rattata, Oddish, and Poliwag to the prototype caught pool (8 total) to exercise the builder.
- The prototype is now Arcade-only: the Field Guide and Trail Map variants and the top prototype picker are removed, and the single Warden flow starts from a centered paper intro.
- Prototype only. The implementation spec, production code, and save format are unchanged pending owner sign-off.

## [2026-12-02] polish | Intro ace highlight removed; badge art

- The intro no longer pre-highlights Venusaur. All three Warden cards sit at equal weight with their 1/2/3 hearts, and only the arena marks the active card, which is where the health meaning lives.
- The result badge is now gym-badge sprite art (PokeAPI's Earth Badge, reused as the invented Green Trail Badge) inside a gold medal ring with a ribbon. A loss shows the badge greyed out instead of a placeholder dash.
- Type badges get an enamel-pin finish: tighter corners, a top highlight, and a bottom inner shade.
- Prototype only. No spec or production changes.

## [2026-12-02] decision | Forest Warden prototype approved

- Approved the Warden-as-trainer fight: Fern sends Bulbasaur (1 heart), Ivysaur (2), then Venusaur (3); the player has 3 shared hearts and no round limit. The old three-round/sudden-death resolution is retired.
- Approved the any-caught Chosen Team builder: three unique caught Pokémon, no demo trio requirement.
- The prototype's intro trail pass, Reset trail, and single `cleared` localStorage flag are demo-only. Production keeps the Dex badge row and derives the Lake unlock from `wardens.defeatedIds`.
- The spec still needs its amendments.

## [2026-12-02] decision | Authored question bank is 120 (30 per subject per band)

- Science and World each carry 30 Sprout and 30 Explorer questions; one band therefore offers 60 authored questions, 120 total.
- This supersedes the earlier 20-per-band assumption; math remains generated by the existing engine.

## [2026-12-02] reconciliation | Spec matches sequential duel and 12 tickets; trailhead study moves in-game

- Reconciled the Forest Warden spec with the approved duel: Fern's team is a sequential Bulbasaur (1 heart) → Ivysaur (2) → Venusaur (3); the player has three shared hearts; there is no round limit, heart comparison, tie, or sudden death. Removed `rounds`/`wardenHearts` from `duelConfig`, replaced the single Warden `speciesId` with a `team`, and updated the duel state machine, UI, tests, risks, and implementation order.
- The implementation order is now the 12-ticket sequence with blockers: 01 Fail Forward; 02 Chosen Team; 03 Science; 04 World; 05 Duel rules; 06 Fern arrives; 07 Duel Fern; 08 Badge/Lake/retry; 09 Field Quests; 10 Story/Lure; 11 Pockets/affinity; 12 Ship. The local tickets live under `.scratch/forest-warden-slice/issues/`.
- The Forest Trailhead study now embeds the live game at `127.0.0.1:5175` and overlays the three unchanged treatments on the real Forest, D-pad, and bottom nav. The mock scene, mock player, and in-scene catch button are no longer rendered; `SIMULATE CATCH +1` is a labelled harness control that drives only the study's progress state.
- Prototype only. Production code, save format, and published build are untouched; ticket 06 is the production integration point.

## [2026-12-02] refinement | Compact trail-progress button explored

- Added a fourth in-game trailhead variant: a compact top-right Trail button with ten pips and a count. Tap opens a small progress panel; tap again closes it.
- At 10 sightings the button turns gold, gains a `!` badge, and nudges. The trainer stays hidden until the button is tapped; tapping opens the trailhead panel and Fern, and tapping again dismisses both so the player can remain on the current screen.
- Talk keeps the shared Warden sheet and challenge handoff. The existing Field Note, Trail Sign, and Trail Pass remain in the picker for comparison; the `HARNESS` chip drives only the study's catch count.
- Study only. No spec or ticket change until the owner picks a discovery treatment; if the button is kept, ticket 06's marker/Talk treatment changes.

## [2026-12-02] decision | Trail Button kept; ready cue and challenge cards refined

- The top-right Trail Button is the Forest discovery treatment; the Trail Sign treatment is dropped. It shows ten pips/count and toggles a non-modal Warden panel. Fern stays hidden until the ready button is tapped; tapping again dismisses both and leaves movement running.
- The ready state now plays a 620ms one-shot bloom, a 1.9s expanding ring, and a 2.9s slow sway instead of the old 2.1s nudge. Reduced motion falls back to static gold and `!`.
- The challenge sheet's team cards are now vertical 113×68 cards at phone width, with 68px sprites and 10px names, instead of 30px thumbnails.
- Updated the spec (§3.1, §4.5, §7.3, §7.5, §10, §11), design direction, ticket 06, ticket 07's card requirement, and ticket 12's manual path. Prototype live at `?v=4`; production code and saves unchanged.

## [2026-12-02] refinement | Bell-swing sign, in-sheet team roster, larger challenge text

- The ready Trail Button now hangs from a visible top pin and rings like a forest sign: a 1.45s decaying swing (about ±6.5°) plus a 3.8s idle rock. The 620ms bloom and 1.9s ring remain; reduced motion falls back to static gold and `!`.
- The challenge sheet now has a **Change team** control. It expands a six-Pokémon caught roster in the sheet; tapping a chosen card removes it, tapping an unselected card adds it, and Challenge is disabled below three. A fourth pick is refused with a full-team notice. The selection survives sheet close and reopen for the study.
- Challenge type is larger again: 12px names, 9px types, 10px labels, 14px quote, 12px roster names, and 68px card sprites. No 30px thumbnails.
- Updated spec §3.1/§4.5/§7.5/§10/§11, design direction, tickets 06/07/12, and the prototype. Prototype only; no production source, save, or build changes.

## [2026-12-02] refinement | Combined the Forest Duel pre-duel into the trailhead study

- Talk now opens the Forest Duel paper pre-duel card over a dimmed, blurred live game: Fern's large portrait, quote, 3/3/2× rules strip, lead/mid/ace role-and-heart cards, and the player's Chosen Team cards with type badges and matchup copy.
- **Edit team** opens the full-screen caught-team builder from the Forest Duel prototype. Three slots; selected cards raise; unselected cards are disabled at three; removing reopens picks; Lock in returns to the pre-duel. Challenge remains gated on exactly three.
- The study's HARNESS chip hides while the pre-duel, builder, or handoff is open; reduced motion still skips the sheet entrance. The Trail Button bell cue is unchanged.
- Text holds at 12px names and 9px type/matchup in the pre-duel; builder names are 12px and caught sprites 42px. No 30px thumbnails.
- Updated spec §3.1/§7.5/§10/§11, design direction, tickets 06/07/12, and the prototype. Prototype only; production source, save, and published build untouched.

## [2026-12-02] decision | Combined Forest Duel pre-duel and builder kept for the trailhead

- The Trailhead challenge entry is the Forest Duel paper pre-duel over the dimmed live game: Fern's portrait, quote, rules strip, lead/mid/ace role cards, and the player's Chosen Team type badges and matchups. **Edit team** opens the full-screen caught-team builder; Challenge stays gated on exactly three. The old bottom-sheet challenge and in-sheet roster are retired.
- Tickets 06, 07, 08, and 12 now describe this entry, its builder, and the manual path. Other tickets are unchanged because they do not own the challenge UI.
- Prototype only; production source, save, and published build untouched.

## [2026-12-02] study | Habitats and biomes rebuilt on real Pokémon assets

- The first world study was original procedural art and did not read as Pokémon. It was rebuilt on the game's real assets: the production ground, grass, and obstacle tiles; the 16×20 Red walk cycle; and eight Gen V Pokémon sprites (Bulbasaur, Butterfree, Caterpie, Oddish, Pidgey, Poliwag, Rattata, Spearow).
- Three variants share the picker: **Ground** (pocket palette leads), **Props** (decor density leads), and **Trails** (a connected path network leads). Forest, Lake (sand and water), and Mountain (rock and snow) apply the same rules to each.
- The world remains a study: procedural pockets on a tiled canvas, deterministic seeds, biome and pocket labels, and 1×–3× zoom. It is not production map generation.
- Field Quests remain unstarted and are not required for the world study. If they are cut, tickets 09/10 and the Lure's source need rewriting; the Lure currently has no other source.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] decision | Trails kept; pocket encounters replace visible Pokémon

- **Trails** is the world treatment; Ground and Props are dropped. The study is now a single route through Forest, Lake, and Mountain.
- Pokémon no longer stand in the world. Each successful step rolls an encounter against the current habitat pocket; the chance starts at that pocket's rate, rises with the steps taken there, and resets after a sighting. A light paper card names the find; it is not a battle.
- The habitat readout is always visible: pocket, types, live per-step chance, and steps here. The Forest/Lake/Mountain switch now sits in the phone UI; zoom, seed, and boundary labels stay in the study bar.
- The prototype still loads its state from the URL (`b`, `z`, `seed`, `labels`); `v` is retired.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] refinement | Trail pass locks; encounters go straight to solve and catch

- Removed the habitat pill and every live steps/chance readout. The biome plate is now location and seed only; the old three-button switch is retired.
- The phone's **Trail pass** tag opens a bottom ticket sheet: 3×3 terrain thumbnails, habitat names, an active **Here** stamp, and a disabled Mountain card with the reason “Defeat the Lake Warden to open this trail.” Locked trailheads cannot be selected; `?b=mountain` falls back to Forest.
- Encounter odds are now internal. The tile underfoot sets the chance (dense grass > water/snow > ground > trail) and biases the species type (grass → Grass/Bug, water → Water, snow → Water/Ice, trail → Normal/Flying); pocket affinity layers on top. No step heat, and no UI exposure.
- A sighting opens straight into the answer screen. A correct answer grants three throws; a wrong answer grants one, matching Fail Forward. The timing throw leads to either **Gotcha!** or **It got away.**; the intermediate wild-encounter card is gone.
- The sample state has Forest and Lake open; Mountain is locked behind the Lake Warden. This is a study state, not a save migration.
- Screenshots: `safari-wiki/prototypes/world-habitats/shot-trail-pass.png` (tag), `shot-trail-pass-final.png` (sheet), `shot-encounter-solve.png`, `shot-encounter-catch.png`, `shot-encounter-caught.png`, and `shot-trail-pass-lake.png` (Lake active).
- Verified in the local preview: Lake switches and persists in the URL; Mountain is disabled and its URL falls back; a real eight-step walk opened a Bulbasaur answer screen; a correct answer reached a three-throw catch and **Gotcha!**; a wrong answer reached one throw and **It got away.**; console clean.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] refinement | Wrong answers flee; Poké Ball catch animation; seed leaves the plate

- A wrong answer now ends the sighting before any throw: feedback, then **It got away.** The one-throw fallback is gone. This mirrors the shipped wrong-answer flee; [Fail Forward](adr/0002-fail-forward-education.md) remains a separate product decision.
- A correct answer still grants three throws. Each Capture plays a copied 16×16 Poké Ball sequence: toss in, three shakes with a ring and sparkles for a catch; two shakes and an open puff for a break-free; the timing screen returns if throws remain, otherwise the flee result.
- The biome plate names the location only; the seed stays in the URL and the New seed control.
- Ball frames copied from `pokemon-safari-app/src/assets/encounter/` and recorded in `ASSET-SOURCES.md`.
- Verified in the local preview: wrong answer → result with no catch; correct answer → three throws; hit → toss/shake/Gotcha; miss → break-free and retry; third miss → flee; ball sprite 64px with the name clear; console clean.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] refinement | Catch bands, slower ball sway, stamped trail record

- The timing track now mirrors main's three nested catch bands: Good +5%, Great +15%, Perfect +25%, with the +15% math boost in the header. The study uses main's rare-band geometry and rare base catch chance; a band hit rolls against the base plus the math and band boosts, while a miss always breaks free. The odds stay hidden.
- The ball sway now uses main's 520ms shake with 240ms gaps, alternating direction, and a 620ms beat before the first shake so the grade can land.
- The toss sheet carries the throw count, pips, grade chip, and “Locked in.”; it no longer repeats “Gotcha!” under the species name. A catch becomes a trail record with a rotated ink “Gotcha!” stamp, habitat line, and dashed specimen ring; flee results stay plain.
- Updated `prototypes/README.md`, `pages/world-visuals.md`, and `index.md`.
- Verified in the local preview: bands at 24–76%, 35–65%, and 46–54%; legend +5/+15/+25; math +15; grade chip; 520ms computed shake and opposite-direction retry sway; a perfect first throw broke free and the second was caught, so the chance path is live; stamped caught record and plain flee record; console clean. The browser tab was hidden, so the motion was state-checked rather than watched.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] fix | Ball stays visible through the wobble

- The toss entrance lived on `.ball-sprite`; swapping the shake class dropped that animation and brought `ball-toss-in` back from `opacity: 0` in each gap. The ball blinked out and flew in again between shakes.
- Moved the entrance to `.ball-slot`, with its `translateX(-50%)` centering folded into the keyframes, so the sprite is free for the shake and the slot stays at opacity 1. Reduced motion now covers the slot too.
- Verified computed styles: slot and sprite opacity 1 before, during, and after both LTR/RTL shakes; the sprite animation is `none` after the shake class is removed; the two shake matrices are opposite; `node --check` and console clean. The browser tab was hidden, so the motion was state-checked rather than watched.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] refinement | Mobile D-pad, one biome label, quieter trail pass

- The D-pad now uses `clamp(44px, 12vw, 48px)` keys with a recentered hub. At 390×844 the keys are about 47 px; at 320×568 they are 44 px and still clear the bottom Trail pass tag by 4 px.
- Removed the top-left biome plate and its JS references; the bottom Trail pass tag is the only location label.
- Removed the trail pass “Safari Zone” kicker, lede, and per-trail habitat subtitles. The title, trail names and status stamps, Mountain lock reason, and footer remain.
- Updated `pages/world-visuals.md` and `prototypes/README.md`.
- Verified at 390×844 and 320×568: D-pad keys are 47/44 px, the D-pad clears the trail tag, the trail pass fits without internal scroll at 320, and there are no kicker, lede, habitat-subtitle, or top-plate nodes; `node --check` and console clean. The browser was resized to the mobile viewport for the screenshots.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] refinement | Habitat lines restored after review

- Fresh-eyes review: dropping the per-trail habitat lines went beyond removing “subtitle texts.” The header kicker and lede were subtitle chrome; the habitat names are content and the only place the pass names each biome's habitats.
- Restored the Forest and Lake habitat lines under the existing `trail-note` style. Kept the no-kicker, no-lede header and the Mountain lock reason.
- Simplified the remaining markup and CSS: removed the now-empty header wrapper and the dead habitat-pill rules left from the earlier readout removal.
- Verified the restored cards and the 390/320 layouts; `node --check` and console clean.
- Prototype only; production source, spec, tickets, save, and published build untouched.

## [2026-12-02] spec | Trails prototype mobile HUD

- Published a study-only spec for the reviewed mobile HUD: 44–48 px D-pad keys, one biome label in the bottom Trail pass tag, a title-only trail pass header, and retained habitat/lock content.
- The spec explicitly rejects dropping the habitat lines as subtitle chrome; they are the pass's trail content. Production is out of scope because its D-pad is already larger and its trail pass remains demo-only.
- The spec is linked from `index.md`.

## [2026-12-02] tickets | Trails prototype mobile HUD

- Published three unblocked acceptance/regression tickets under `.scratch/trails-mobile-hud/issues/`: D-pad touch sizing, single location label, and trail pass title/content.
- All three protect behavior already present in the study; no production tickets were created. The habitat lines are explicitly part of the trail-pass ticket, not subtitle chrome.

## [2026-12-03] implementation | Trails mobile HUD tickets verified and closed

- All three `.scratch/trails-mobile-hud/issues/` tickets are done against the study as published: D-pad keys measure 44 px at 320×568 and 46.8 px at 390×844 with 4 px of clearance to the Trail pass tag, the hub stays centred, the plate is gone and the bottom tag is the only location label (Forest on load, Lake after switching), and the pass header is the title plus close control with Forest/Lake habitat lines, the Mountain lock reason, and the footer.
- The pass fits without internal scrolling at both sizes; the tag's `aria-haspopup`/`aria-expanded`/`aria-controls` and the dialog's `aria-labelledby` are intact; `node --check` and the console are clean.
- Removed the CSS left behind by three retired treatments: the three-button biome switch, the intermediate wild-encounter card (and its `encounter-in` keyframes and reduced-motion block), and the prototype picker. No class in the stylesheet is now unreferenced.
- The study is gitignored, so this entry is the durable record; the spec status is `implemented`.

## [2026-12-03] decision | Prototype versioning follows citation

- Settled how `safari-wiki/prototypes/` is versioned. The folder stays ignored, but the studies a tracked page, spec, or ADR cites as a reference source are now named exceptions in `.gitignore` instead of surviving through undisclosed `git add -f`: Forest Duel and Habitats and Biomes. That matches `prototypes/README.md`'s existing rule that a study can be deleted unless a page links to it.
- Forest Trailhead and Forest Field Quests stay local; they are about 13 MB together, mostly screenshot variants, and no doc links to either folder.
- Inside a versioned study, the HTML, JS, CSS, and referenced assets are committed. Loose screenshots and spare sprites stay local; an image is force-added only once the study or a doc references it, the one `-f` the policy now allows.
- Updated the new Versioning section in `prototypes/README.md` and the Prototypes entry in `index.md`, which now labels both local-only studies as absent from a clone. This supersedes the previous entry's "the study is gitignored": Habitats and Biomes is tracked.
- Verified: `git check-ignore` ignores Forest Trailhead, Forest Field Quests, and loose images inside the two versioned studies, while `README.md`, both study pages, and the cited shots remain commit-able; no tracked file is ignored; 69 tracked prototype files are unchanged; doc links resolve; working tree shows only the three edited files.

## [2026-12-03] refinement | Wrong answers keep one throw in the Trails study

- The Habitats and Biomes study ended the sighting the moment an answer was wrong: `submitAnswer` jumped to `showResult(false)` with `maxThrows: 0` and the copy "Not quite. It slips away." A wrong answer therefore got no throw at all, contradicting ADR 0002 and the app, where a wrong answer forgoes the bonus and keeps one throw (`captureThrowLimits.educationIncorrect: 1`).
- The study now enters the catch screen with one throw on a wrong answer, shows **No math boost** and **One throw only — make it count!**, drops the `+15%` math boost from the chance, and applies main's `education.incorrectMultiplier` (0.25) instead. A miss still ends the sighting with **It got away.**
- Updated the three places that described a wrong-answer flee: `pages/world-visuals.md`, `prototypes/README.md`, and the Prototypes entry in `index.md`.
- The study script still parses (`node --check`); the wrong-answer round was not played through in a browser.

## [2026-12-03] refinement | Forest Duel matches the prototype HUD

- The duel intro showed a 16×20 green Fern walker scaled up, rotated-square hearts, and a 320×180 arena PNG under a flat green wash. It now uses the prototype's 59×77 trainer portrait, the prototype's 7×6 pixel heart (Warden red, player gold, paper when empty), and the prototype's 390×500 forest-arena.svg with its vignette.
- The intro card scrolls its body and pins Challenge and Leave in a footer, so Leave no longer falls below the fold on a phone.
- Asset records updated: the portrait is a Pokémon Showdown trainer sprite (fan art, non-commercial), now listed as shipped in ASSET-SOURCES.md, ATTRIBUTION.md, and credits.ts; the arena moves from PNG to SVG in all three. The 16×20 map sprite stays original art.
- Not changed: Lake and Mountain. BiomeId is forest-only and the slice spec puts Lake, Mountain, biome UI, and post-win travel in Phase 7, so a win still cannot open a second biome.

## [2026-12-03] change | Lake and Mountain trails, no catch phase on a miss, and duel art parity

- `BiomeId` is now `forest | lake | mountain`. `src/data/biomes.ts` owns each trail's seed, palette wash, props, signature encounter types, Warden, and gate. `explore.biome` is saved; older saves load into the Forest.
- The Trail Button panel carries the trail pass: Forest / Lake / Mountain rows with a **Here** stamp, a **Travel** action for opened trails, and the gate reason on a closed one. Forest is always open, Warden Fern opens Lake, and Warden Brook opens Mountain.
- Lake and Mountain have their own Wardens, teams, badges, portraits, arena palette, and badge tint. Fern's intro, team, and copy are unchanged.
- A wrong encounter answer now ends the encounter with no timing bar and no throw; the recap still shows the correct answer. This supersedes the one-throw half of ADR 0002 (amended today).
- The world marker now uses the Warden portrait (`warden-fern-portrait.png`), the same trainer the duel and Trail panel show.
- Removed the baked grey shadow from `ball-closed.png`; the throw sprite is the ball only.
- Verified: `tsc --noEmit`, `npm run build`, `eslint .`, and 650 tests pass. At 390×844 the duel intro keeps Leave inside the viewport with no card scroll, the trail pass opens and gates travel correctly, Lake and Mountain render their own palettes and props, the marker `<img>` src equals the panel portrait, and the throw sprite shows no bottom shadow. The wrong-answer skip and the duel win/loss paths were covered by tests, not clicked through in the browser.

## [2026-12-03] change | One portrait set, biome art, and a real duel field

- Brook and Rook are rebuilt as 59×77 full-body pixel sprites generated on a chroma-key background, keyed, despilled, cropped, and reduced to 24 colours. Fern, Brook, and Rook now share one framing and pixel density, and all three use the same transparent treatment in the intro, Trail panel, and map marker.
- The biome wash is gone. Lake and Mountain now ship their own recoloured 16×16 tile sets, made from the Forest art with the World Habitats study ramps: sand ground, water shallows, and dark reed-green obstacles for Lake; rock ground, snow, and dark slate obstacles for Mountain. New script-drawn `pine` and `snow-rock` props give Mountain its own silhouettes.
- The duel field is rebuilt from the Forest Duel study: both fighters stand on the arena facing each other, the Warden's trainer stands on a ledge, each side has its own dark plate with that side's hearts and type badges, and a VS marker sits between them. Lake and Mountain get their own generated 720×1280 arena backgrounds; Forest keeps the prototype SVG. Intro portraits are unframed now, so the full sprite reads.
- Fixed the trail counter to clamp at the threshold (Lake showed 22/20) and scaled the pips proportionally for 20- and 30-catch trails.
- Verified: typecheck, lint, build, and the full test suite. Visually checked at phone width: Lake and Mountain worlds, the Lake duel field with Brook and Psyduck vs Squirtle, the Mountain field with Rook and Geodude, the Forest field with Fern and Bulbasaur, and the three portraits side by side.

## [2026-12-03] change | One generated Wardens set and a full-bleed duel arena

- Fern joins Brook and Rook as a generated original. The new portrait is a full-body pixel sprite keyed off its magenta field, despilled, cropped to the same 59×77 canvas with the boots on the bottom row, and reduced to 24 colours. All three Wardens now share framing, pixel density, and a staff silhouette; the Pokémon Showdown trainer sprite is retired from the app and from the three credit tables.
- The duel arena no longer clips the fighters into a framed 5/4 panel. The biome backdrop is the stage: the Warden's trainer stands at 96 px on the back bank, the Warden's Pokémon holds the far side of the clearing, the player's Pokémon stands in the foreground, and each keeps a soft ground shadow. Lake keeps its shore, Mountain lifts and zooms its stone ring into place, and Forest keeps the stump floor.
- The prompt tray is compact and pinned to the bottom edge (`p-3`, tighter header), so the field keeps more height for the fighters and their plates. Hearts stay on each side's plate.
- Verified: typecheck, lint, build, and 650 tests. Visually checked at 390×844: Forest, Lake, and Mountain arenas with plates and shadows, the Lake and Mountain question trays, and the Lake/Mountain worlds with their recoloured tiles and props. Browser captures are still frames because the hidden tab pauses animation; nothing was clicked through beyond the duel flow itself.

## [2026-12-03] change | One effectiveness line, FRLG terrain, and no pool under the ball

- The duel printed the effectiveness twice: `QuestionBody`'s feedback line stayed up through the attack beat, and the arena added a second "Super effective / Not very effective" callout. The callout is gone; the feedback line is the single source.
- Forest, Lake, and Mountain terrain now use Pokémon FireRed/LeafGreen overworld tiles instead of the script-drawn set. Forest is mint grass with a darker encounter patch; Lake is yellow sand with deep water; Mountain is grey rock with blue-grey snow. Obstacles are ground tiles with an FRLG tree or boulder baked in, so every impassable tile reads as a real prop rather than a flat colour block.
- Decor now draws in a second pass at its source aspect (16×16 → 48×48, pines 16×35 → 48×105) and bottom-centre on its tile, so trees, pines, flowers, mushrooms, and rocks keep their FRLG silhouettes. New `tree` prop joins the Forest pockets; Lake gets reeds, white flowers, and shore trees; Mountain keeps pines, moss rock, and snow rock. Pocket densities were retuned for the larger silhouettes.
- The throw scene no longer draws the pale clearing pool behind the shaking ball, removing the disc that read as a shadow while it rocked.
- Recorded the two ripped tilesets (3863, and 3870 by Hoeloe) in `credits.ts`, both `ATTRIBUTION.md` files, and `ASSET-SOURCES.md` under ADR 0005.
- Verified: typecheck, lint, build, and the full test suite. Visually checked Forest, Lake, and Mountain worlds and the arena at phone width.

## [2026-12-03] change | Terrain reverted to project tiles, FRLG props kept

- The FRLG terrain fields read as the wrong surfaces: grey rock was static noise, the Mountain "snow" was a brown floor tile, and one obstacle read as a white urn. All nine terrain tiles are back to the project's smooth art (green ground, tall grass, sand, wave water, grey rock, snow); the Lake and Mountain obstacle tiles are rebuilt from their project ground plus an FRLG rock.
- The Forest encounter patch keeps a Pokémon silhouette: the project ground with the FRLG 16×8 tall-grass tuft along its bottom edge, so a patch reads as grass instead of dark coral.
- Props stay FRLG: trees, pines, flowers, mushrooms, rocks, reeds, and the `tree` decor. `snow-rock` is palette-tinted cool grey to sit on snow; the mountain obstacle uses the grey boulder.
- Verified in a visible tab at 390×844: forced a caught throw, paused `.ball-rock` mid-sway, and confirmed `.encounter-clearing-pool` is absent with no shadow under the ball; captured Forest, Lake, and Mountain. Typecheck, lint, tests, and build pass.

## [2026-12-03] change | A real lake, a darker grass patch, and arena sides

- The Lake was a dry sand field with scattered blue. Generation is now biome-aware: the Lake uses a low-frequency water field plus a soft pond boost beside spawn, so a body of water with an organic shoreline is in view on arrival. Rocks only sit on the dry side, and the spawn and Warden clearing stay sand.
- `grass-lake.png` is the FRLG open-water tile; the Lake obstacle is the FRLG grey rock on sand, so boulders no longer float on a blue base. The sand ring beside water grows reeds and pale flowers, and land props no longer stand in the lake.
- The Forest encounter patch is the project ground darkened with the FRLG tall-grass tuft along the bottom, so a patch reads as a field instead of rows on bare ground.
- The duel arena puts the Warden's Pokémon on the left and the player's on the right, with the Warden trainer behind the left fighter, both plates at the top of their halves, and VS centred between the two fighters. The player's sprite is mirrored to face inward.
- Verified in a visible tab at 390×844: Lake water and shore, the Forest patch, and the arena with Bulbasaur left / Charmander right. Typecheck, lint, tests, and build pass.

## [2026-12-03] change | Player on the left, FRLG lake and grass tiles

- The duel arena now puts the player's Pokémon bottom-left and the Warden's bottom-right. Both fighters face inward (the left sprite is drawn as-is, the right one is mirrored), the Warden trainer stands behind the right fighter, and each plate sits at the top of its own half with the VS marker between the fighters.
- The Forest encounter patch fills its whole tile: the FRLG tall-grass tuft sits in both halves of a darkened project ground tile, the lower row shifted 8px, so a patch no longer shows bare ground above a bottom-edge tuft.
- The Lake uses the FireRed/LeafGreen outdoor tiles: the FRLG sand tile for the ground, the FRLG open-water tile for the lake, and the FRLG rock on FRLG sand for obstacles. The Lake sand and water are credited to sheet 3863 (ripped by fabnt) alongside sheet 3870.
- Verified: typecheck, lint, tests, and build pass; Lake, Forest patch, and arena checked as stills at 390×844.

## [2026-12-03] change | Rippled lake water and solid props

- The Lake water is the FRLG rippled water tile (wave arcs) instead of the flat blue crop, so the water body reads as water at a glance.
- Trees, pines, moss rocks, and snow rocks now block their tile: the world provider reports them, collision consults that, and a step into one is refused. Flowers, mushrooms, reeds, cattails, lilies, stumps, the sign, and the ranger post stay walkable, and solid props never change encounter eligibility.
- Verified in the running app: the Lake shows wave lines, and on the Mountain a step into a pine/rock tile is refused while the same step onto open ground moves. Typecheck, lint, and 654 tests pass.

## [2026-12-03] fix | Arena fighters face each other

- The PokeAPI front sprites face left, so the earlier mirroring put both fighters back to back. The left fighter is now mirrored and the right one is not, which turns the player's Pokemon and the Warden's toward the centre and each other. The Warden portrait stays unmirrored: it is front-facing art, so mirroring only swaps which hand holds the staff.

## [2026-12-03] change | A won duel hands over a legendary

- Winning a Warden duel now awards a random legendary on top of the trail. The pick comes from the curated `LEGENDARY_IDS` set, skipping species already caught until the whole set is owned, and it lands through the normal catch path, so it shows up in the Pokédex and the team builder without joining the team.
- The win card's Continue no longer closes the duel: it fades and shrinks the badge card out over 140ms, then the reward stage rises in the same arena backdrop with the existing caught-Pokémon card, a gold "Legendary reward" stamp, one gold bloom behind the artwork, and a line naming the trail the win opened. Reduced motion cuts straight to the card.
- The reward is keyed to warden plus team, so a re-render cannot hand out a second legendary, and the opened trail is computed from the defeats recorded before the win so the line only appears when the win actually unlocks something.
- Recorded as ADR 0007 and folded into the current-loop page.
- Verified: typecheck, lint, the reward and duel-overlay tests, and the full suite pass; the result card and the reward card checked as stills at 390×844 against the Forest arena with Articuno.

## [2026-12-03] change | One catch cap for every Warden

- The Trail Button capped each biome separately (Forest 10, Lake 20, Mountain 30 catches), so after a win the player moved onto a larger requirement and the bar dropped back from full. Every Warden now asks for the same count, defined once as `WARDEN_CATCH_THRESHOLD` in `src/data/wardens.ts`; the HUD reads the same cap in every biome.
- The quest sheet's Green Trail story steps hardcoded 10 in their label, count, and copy while readiness already read the Warden's threshold. All four now come from the constant, so the story cannot disagree with the HUD.
- The count stays the Pokédex total, as before, so the gate is catches rather than per-biome sightings; because one cap now covers every biome, reaching it also makes the next Warden available as soon as its trail opens.
- Tuning only: the decision that Wardens gate biomes (ADR 0004) is unchanged.

## [2026-12-03] change | Each trail counts its own sightings

- The one shared catch count let a Forest win make Brook available at once, because the bar was the Pokédex total rather than what the player caught on that trail. Saves now carry `sightings`, one set of species per trail, and a successful wild catch adds to the trail the player is on. The Warden gates the same 30 for every trail, but each bar fills only from catches made there.
- The Trail Button, its panel copy, and the quest sheet's Green Trail story read the current trail's count, so the top bar follows the biome in view and a win elsewhere leaves the next bar empty. Legendary duel rewards land in the dex without a sighting: they are awarded, not caught on a trail.
- Counts start empty for every trail. Older saves carried no trail on their catches, so the Dex total is not credited to a trail; the guide and the badge stay, and each trail has to be filled where it is walked.
- Verified: typecheck, lint, and the full suite pass (667 tests); the live HUD in the Mountain read "Mountain trail progress, 0 of 30 sightings", and the flushed save carried `sightings` next to `explore.biome`.

## [2026-12-03] change | The catch loop keeps the card's footprint

- The ball sway and the caught/flee/recap screens stretched to the viewport (`height: calc(100dvh - 40px)`, capped at 820px) while the appear, question, and timing steps were paper cards, so the overlay jumped to near full screen when the ball came out and shrank back after.
- The scene shell now uses the same paper card as `.gba-dialog`: 2px border, 8px radius, the same offset shadow, and content-driven height. Inside it, the clearing behaves like the card's stage (240px minimum for the artwork, name, and badges) and the sheet is the card body with a top rule instead of a floating panel with its own border.
- Kept the type-tinted clearing and the ball sway; only the footprint changed. Verified by measuring representative markup in the running app at 390×844: all three shells 358px wide with the same frame, timing card 414px tall, caught card 400px, throw card 328px (previously ~804px).

## [2026-12-03] change | The Forest's grass patches come back from main

- The Forest map read as one dark-green field instead of separate patches: `updates to biomes` had replaced `grass.png` with the FRLG tuft mirrored over a darkened ground so blades filled the whole 16×16 tile.
- Restored the tile from `main`, where the tuft sits as distinct clumps on the lighter ground, and moved `grass.png` back into the original-art rows of `tiles/ATTRIBUTION.md` and `credits.ts`. No tile uses the tuft now.
- Only the Forest tile changed: the Lake water and Mountain grass variants keep their own art.

## [2026-12-03] change | The Forest grows trees, stumps, flowers, and reeds only

- Forest props come from the pocket pools, and two reads did not belong on a green trail: the canopy pool mixed in the icy moss rock, and woodland mixed in the red and brown mushrooms, so rocks and mushrooms appeared between the trees as if they were Mountain dressing.
- The Forest pools are now wetland (reed, pale flower, tree), meadow (red, blue, and white flowers), woodland (stump, tree), and canopy (tree). Density is unchanged, so the same tiles carry props; only the choices shrank. The Lake shore and the Mountain's own rock-and-pine set are untouched.

## [2026-12-03] change | The Forest drops the stump prop

- The stump (brown cut trunk with green sprigs on top) read as a weed patch sitting on the grass, so the Forest's woodland pool now places trees only; canopy was already trees only.
- Forest props are now trees, wildflowers, and reeds, plus the trailhead post and sign. Density is unchanged; the Lake shore and the Mountain set are untouched, and the stump art stays in the asset set unused.

## [2026-12-03] change | No reeds on the Lake or Forest, and the Mountain pines carry snow

- The reed clump read as an odd green tuft on both trails, so it is out of the Forest's wetland pool and out of the Lake's fixed prop set and shore set. The Lake shore now grows only pale flowers, which still soften the water's tile-step edge.
- The Mountain pines were the same summer-green sprite as a Forest tree. `pine.png` is the same FireRed/LeafGreen pine recoloured through a snow ramp (white and ice highlights, cold greens, trunk untouched), so the trail reads as snow-covered rather than green with grey rocks around it.

## [2026-12-03] decision | The prototypes folder leaves the repo

- Nothing under `safari-wiki/prototypes/` is tracked any more. `.gitignore` ignores the whole folder instead of naming the studies a page cites, and the 69 committed files are removed from the index while staying on this machine.
- The studies are still the evidence behind the specs — `2026-12-02-trails-prototype-mobile-hud.md` cites the Habitats and Biomes code and screenshots — so those links now resolve only where the folder exists. The index entry and the folder's README keep the convention: a study is throwaway, and whatever settles is written up in `pages/`, `specs/`, or `adr/`.

## [2026-12-03] change | The question bank doubles to 240

- Each subject and band held 30 questions, and the picker's only guard is skipping the immediately previous fact key, so a session met the same Science or World prompt again quickly.
- Added 30 questions per subject per band in the existing row format: Science gains more living things, earth and space, matter and energy, and health prompts; World gains maps, geography, community, and cultures prompts. Sprout stays the simpler wording and Explorer the grade 3–4 one.
- The bank is now 120 per subject, 60 per band, with no repeated prompt or repeated option within a question. Selection logic is unchanged: the immediate-repeat exclusion is still the only guard, so a long session can still meet a question twice after other questions intervene.

## [2026-12-03] change | Recently asked questions are skipped

- The picker only excluded the immediately previous fact key, so with 60 questions in a band a run of encounters still met the same prompt again after one or two others.
- `selectBankQuestion` now also skips a recent window: the last 40 Science and World fact keys, kept beside the adaptive stats in `EDU_STATS_KEY` (old envelopes read as an empty window; facts and the window survive each other's writes). Both the encounter and duel flows pass the window in and remember the question they served. Math and spelling are untouched.
- The pools narrow rather than fail: band without repeat or recent, band without repeat only, same across the subject's bands, then the untouched band, so a window covering a whole band still serves a question. The window sits in `bankRecencyWindow` in `src/data/educationConfig.ts`, below a band's 60 to keep fresh questions available.
