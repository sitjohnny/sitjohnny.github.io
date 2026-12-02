# School subjects are opt-in; math is always available

**Status:** accepted

Math is the objective baseline every player can use. Science and World questions are useful in school but vary by age, curriculum, and family preference, so they are toggles in Settings rather than defaults. Math cannot be disabled; every Warden Duel and Field Quest draws only from enabled subjects.

## Considered options

- **All subjects always on** — rejected: it changes the existing game for every player and removes parent control over content.
- **A separate subject mode** — rejected: it fragments the encounter pool and doubles the progression surfaces.

## Consequences

- Settings owns a subject toggle group; the save stores it.
- Warden theming cannot lock progression behind a disabled subject.
- Quest generation must filter to enabled subjects.
