# Trails prototype mobile HUD — implementation spec

**Status:** implemented
**Date:** 2026-12-02
**Implemented:** 2026-12-03
**Decisions:** [World visuals](../pages/world-visuals.md); 2026-12-02 mobile HUD review
**Source:** [Habitats and Biomes study](../prototypes/world-habitats/index.html)

> **Scope guard:** This is a study-only spec. Production already uses a 208 px D-pad with 64 px arms, has no top-left biome plate, and does not have the study's trail pass. The production trail pass remains demo-only; this spec does not authorize adding it to the Safari.

## Problem Statement

On a phone, the Trails study asks the player to walk with 30 px D-pad keys, which are below a comfortable thumb target. The biome is named twice — once on the top-left plate and again on the bottom Trail pass tag — so the screen spends attention on a duplicate. The trail pass also leads with a kicker and a paragraph before the actual trail choices, making a short list feel longer than it is.

The habitat lines under each trail are content, not header chrome: they are the only place the pass says what each trail contains. A previous pass removed them along with the subtitle copy, which went beyond the request.

## Solution

The study uses thumb-sized D-pad keys that scale with the phone viewport, keeps one biome label in the bottom Trail pass tag, and removes the trail pass kicker and lede. The trail cards keep their habitat lines, status stamps, the Mountain lock reason, and the footer. The empty header wrapper and dead habitat-readout CSS are removed.

## User Stories

1. As a phone player, I want D-pad keys of at least 44 px, so I can walk without aiming at a small target.
2. As a phone player, I want the D-pad to grow with wider phones, so it still feels substantial at 390 px.
3. As a small-phone player, I want the D-pad to stay clear of the bottom Trail pass tag, so walking right does not open the pass.
4. As a player, I want the D-pad hub to stay centred, so the four directions read as one control.
5. As a player, I want the existing WASD movement unchanged, so the study still works with a keyboard.
6. As a player, I want one biome label, so I do not read the same location twice.
7. As a player switching from Forest to Lake, I want the remaining bottom label to update, so I trust where I am.
8. As a player, I want the bottom Trail pass tag to remain the way into the pass, so the label and the control stay together.
9. As a trail pass reader, I want the title to lead directly to the trail choices, so the sheet is scannable.
10. As a trail pass reader, I want each trail's habitat names, so I know what the trail contains before choosing it.
11. As a trail pass reader, I want the active and locked stamps, so I can tell at a glance which trail is current and which is closed.
12. As a trail pass reader, I want the Mountain lock reason, so I know the Lake Warden is the gate.
13. As a trail pass reader, I want the footer's open count and badge note, so the pass still states the progression rule.
14. As a small-phone reader, I want the pass to fit at 320 px without internal scrolling, so I can see all three trails.
15. As a screen reader user, I want the Trail pass tag, dialog, close control, and trail cards to keep their labels and pressed state, so the sheet remains operable.
16. As a reduced-motion player, I want no new motion from this change, so the pass and D-pad do not become busier.
17. As a prototype viewer, I want the existing URL state (`b`, `z`, `seed`, `labels`) to keep working, so the study remains reproducible.
18. As a maintainer, I want the removed header copy to leave no empty wrapper or dead CSS, so the study stays easy to read.
19. As a reviewer, I want the habitat lines treated as trail content rather than subtitle chrome, so future trims do not remove information by accident.

## Implementation Decisions

- **Scope:** the standalone Habitats and Biomes study only. No production app, save, spec, ticket, or published-build changes.
- **D-pad sizing:** the key size is a viewport-scaled value with a 44 px floor and a 48 px ceiling. At 320 px it resolves to 44 px; at 390 px it is about 47 px; at desktop width it reaches 48 px. The grid gap and left/bottom placement are unchanged.
- **D-pad hub:** the hub receives a centred grid layout and an 8 px dot so it stays aligned at every key size. The input handlers are not changed.
- **Touch order:** the D-pad stays first in the world layer; the bottom Trail pass tag keeps its raised z-index and its existing hit area.
- **Single location label:** remove the top-left biome plate and its three JS references. The bottom Trail pass tag remains the sole location label and continues to receive the biome mark and name from the existing habitat update.
- **Trail pass header:** remove the "Safari Zone" kicker and the "Three trailheads..." lede. The header contains the `Trail pass` title and the close button only.
- **Trail pass content:** keep each trail's habitat line, the Here/Locked stamps, the disabled Mountain card and its lock reason, and the footer. Use one shared note style for the habitat lines and the lock reason.
- **Markup and CSS cleanup:** remove the empty header wrapper and the dead habitat-pill/odds rules left behind when the old readout was removed. Do not introduce a second note class.
- **Accessibility:** preserve the tag's `aria-haspopup`, `aria-expanded`, and `aria-controls`; preserve the dialog's `aria-labelledby`, the close labels, the disabled Mountain card, and `aria-describedby` for the lock reason.
- **No new dependencies, routes, state, or assets.** The inline script remains syntax-checkable and the page remains a static study.
- **Documentation:** the world visuals page and prototype README describe the one-label rule and the trimmed trail pass without losing the habitat content. The append-only log records both the original trim and the restoration.

## Testing Decisions

- **Highest seam:** the single rendered study page. The study has no test runner; this change does not justify inventing one for a throwaway prototype.
- **Good behavior checks:** assert what a reader sees and can do — key box size, the gap between the D-pad and the trail tag, the visible header text, the habitat lines, the lock reason, the active/stamped state, and the bottom label after switching trails. Do not assert internal class names beyond the existing study conventions.
- **Viewports:** check 320×568 and 390×844. At 320, confirm the D-pad's right edge clears the Trail pass tag and the pass sheet does not need internal scrolling. At 390, confirm the keys are about 47 px and the pass reads as a short list.
- **Keyboard and semantics:** confirm WASD movement still works (the study has no arrow-key binding, and this change adds none), the trail pass opens from the tag, the close control closes it, and the Mountain card remains disabled and described.
- **Static checks:** extract the inline script and run `node --check`; open the page and confirm the console is clean.
- **Prior art:** the existing prototype README and review screenshots are the closest evidence; there is no component test harness in the study.

## Out of Scope

- Any `pokemon-safari-app/` production change, including production D-pad sizing (already 64 px arms) and the production Trail Button.
- Productionizing the trail pass, or changing the documented "demo-only" status without an ADR.
- New gameplay, encounters, capture behavior, seeds, biome content, Lake/Mountain work, or asset changes.
- Removing the habitat lines again. This spec treats them as required trail content.
- Deployment, publication, or changes to the published build.

## Further Notes

The review evidence lives in the [Trails prototype screenshots](../prototypes/world-habitats/shot-mobile-controls.png) and the [reviewed trail pass](../prototypes/world-habitats/shot-trail-pass-reviewed.png). The route remains:

`?b=forest|lake&z=1|2|3&seed=1337&labels=1`

The local ticket sequence is published under `.scratch/trails-mobile-hud/issues/`; all three tickets are unblocked acceptance/regression slices. The study is still disposable: when the Trails direction is accepted for production, write the production spec and topic-specific ADRs rather than promoting this study file directly.
