# Forest Warden vertical slice — implementation spec

**Status:** approved for implementation (2026-12-02)
**Date:** 2026-12-02
**Decisions:** ADR 0001–0005; [design direction](../pages/design-direction.md)
**Source root:** `pokemon-safari-app/`

> **Approved amendments (2026-12-02):** Fern's team fights in sequence (Bulbasaur 1 heart → Ivysaur 2 → Venusaur 3); the player has 3 shared hearts and no round limit. The Chosen Team can use any caught Pokémon, unique, max 3. The prototype's intro trail pass, Reset trail, and single `cleared` localStorage flag are demo-only; production keeps the Dex badge row and derives Lake from `wardens.defeatedIds`. The authored question bank is 120 total: 30 per subject per band (30 Sprout + 30 Explorer for Science and World), 60 per band. The execution breakdown is the 12-ticket sequence in §11.
>
> **Biome amendment (2026-12-03):** The owner asked for the Lake and Mountain biomes to ship now, ahead of Phase 7. `BiomeId` is `forest | lake | mountain`; each trail owns its world seed, its own recoloured terrain tiles, props, encounter signature types, Warden, and trail pass entry. The Forest Warden opens Lake and the Lake Warden opens Mountain. A wrong encounter answer now ends the encounter with no catch phase, which supersedes the "one throw" rule in §3.2 and §6.3.
>
> **Trail Button decision (2026-12-02):** The Forest discovery treatment is the compact top-right Trail Button. It shows ten sightings as a progress button; tapping toggles a non-modal Warden panel. At 10 it turns gold, gains a `!`, and plays a one-shot bloom plus a decaying bell-like sign swing. The panel and Fern appear only when the ready button is tapped; tapping again dismisses both. The Trail Sign treatment is dropped.

## 1. Goal

Ship the smallest playable slice that proves the progression spine:

- Wild encounters fail forward and can ask Math, Science, or World questions.
- Caught Pokémon form a Chosen Team of three on the Pokédex page.
- The Forest Warden appears at 10 catches, guards a trailhead, and duels with a three-Pokémon team fought in sequence.
- Three Field Quests steer play and reward a guaranteed rare encounter.
- Forest pockets are visually readable and bias Pokémon types.
- No Lake or Mountain world, no balls, berries, currency, or daily rewards.

**Definition of done**

- A new player can catch 10 Pokémon, build a team, find the Warden, win or lose, and see the badge.
- An existing V2 save migrates without losing its dex or explore position.
- A Math-only player sees no new subjects and no regression beyond fail-forward.
- Enabling Science or World changes encounter and duel questions immediately.
- Type affinity never empties a rarity pool.
- `npm run build`, `npm run lint`, and `npm test` pass in `pokemon-safari-app/`.

## 2. Scope

| In | Out |
| --- | --- |
| Save v3, team, settings, quests, Warden progress | Lake, Mountain, Champion, rematch ladder |
| 120 authored Science/World questions + schema | Reading/vocabulary subject |
| Multiple-choice question UI | Balls, berries, currency, shop, daily rewards |
| Fail-forward wild encounters | Macro terrain (paths, ponds, cliffs) |
| Chosen Team sheet on the Dex page | Audio, accounts, cloud save |
| Forest Warden, type chart, duel overlay | Procedural Wardens, seasonal events |
| Three Field Quests + story quest | Full 151/Mega team building or stats |
| Decor prop layer, type affinity, landmark | New collision or walkable terrain |

## 3. Player flow

### 3.1 First session

1. Boot fills the PokéAPI cache and lands in the Forest.
2. A ranger post and a small world sign mark the Forest trailhead at `(14, -6)`, in a carved clearing. The trail is closed; no Warden is visible. The top-right Trail Button shows the Dex catch count as ten pips.
3. The player catches Pokémon. At 10 catches the button turns gold, gains `!`, and plays its ready cue; the story quest advances. Fern stays hidden until the player opens the button.
4. Tapping the Trail Button opens the Warden panel and reveals Fern at the trailhead. Tapping it again dismisses both and leaves the player on the current screen.
5. **Talk** in the panel opens the duel's pre-duel card, adapted from the Forest Duel prototype: Fern's portrait, quote, three rules, her lead/mid/ace role cards, and the player's type-badge cards. **Edit team** opens the caught builder; Challenge is disabled until exactly three are chosen.
6. Win: Green Trail Badge, a guaranteed rare encounter, and the Lake unlock derived from the Warden's defeat. Lose: free retry.

### 3.2 Wild encounter after this slice

`appear → question → feedback → timing → shake → result | failBeat → timing → result | flee → recap?`

- **Correct**: `+15%` catch bonus, three throws.
- **Wrong**: the encounter ends. No timing bar, no throw. It routes to flee, then the recap with the correct answer and explanation.
- A failed final throw after a correct answer routes to flee, then the result.

### 3.3 Warden duel

`intro → choose → question → feedback → attack → choose … → result`

- Fern's team fights in sequence: Bulbasaur (1 heart) → Ivysaur (2) → Venusaur (3).
- The player has three shared hearts; there is no round limit.
- Each question: choose any Chosen Team member (repeat allowed), answer one Education Question.
- Correct: damage the active Warden using the type chart; a knockout sends out the next Warden.
- Wrong: lose one shared player heart, no damage.
- Win when all three Warden Pokémon are down; lose at 0 player hearts. There is no heart comparison, tie, or sudden death.
- Win: badge, `lurePending`, Lake unlock derived from the defeat, no duplicate rewards on rematch.
- Lose: return to the intro; no save change.

### 3.4 Field Quests

- Three active quests, one each of catch / answer / explore where possible.
- Story quest is derived, not stored: catch 10 → challenge the Warden → defeat the Warden.
- Claim a completed quest for a stamp and a lure (`lurePending`); the next wild encounter is forced rare.
- A replacement quest of the same kind is generated immediately.

## 4. Data model

### 4.1 Save v3

`src/types/save.ts`:

```ts
export type TeamSave = { speciesIds: number[] } // max 3, unique, caught

export type WardensSave = {
  defeatedIds: string[]
  master: boolean
}

export type QuestKind = 'catch-type' | 'answer-subject' | 'explore-pocket'

export type QuestProgress = {
  templateId: string
  kind: QuestKind
  target: number
  progress: number
  claimed: boolean
}

export type QuestsSave = {
  active: QuestProgress[]
  completedTemplateIds: string[]
  stamps: string[]
  lurePending: boolean
  boardSeed: number
}

export type EducationSettingsSave = {
  subjects: { science: boolean; world: boolean }
  questionLevel: 'sprout' | 'explorer'
}

export type SaveEnvelopeV3 = {
  version: 3
  savedAt: string
  data: {
    dex: DexData
    explore: ExploreSave
    team: TeamSave
    wardens: WardensSave
    quests: QuestsSave
    settings: EducationSettingsSave
  }
}

export type LoadedSave = SaveEnvelopeV3['data']
```

Defaults:

```ts
team: { speciesIds: [] }
wardens: { defeatedIds: [], master: false }
quests: generated from a fresh boardSeed
settings: { subjects: { science: false, world: false }, questionLevel: 'sprout' }
```

Migration and sanitization in `src/services/save.ts`:

- `SAVE_SCHEMA_VERSION = 3`.
- V1 → V3: default explore, team, wardens, quests, settings.
- V2 → V3: preserve dex and explore; add defaults.
- Unknown/corrupt → current empty-save behavior with `recovered: true`.
- `team.speciesIds`: keep only integers present in the roster, caught in `dex`, unique, in order, max 3.
- `wardens.defeatedIds`: keep only ids in `WARDENS`.
- `quests`: validate template ids, kinds, targets, progress; if invalid, regenerate the board from `boardSeed`.
- `settings`: booleans for Science/World; `questionLevel` enum; defaults on invalid.
- Lake unlock is derived from `wardens.defeatedIds.includes('forest-warden')`; no separate field until Lake ships.
- `persistSave(data: LoadedSave)` writes V3.
- `flushSaveNow()` in `src/services/saveFlush.ts` reads dex, explore, and the new progress store.

### 4.2 Progress store

`src/store/progressStore.ts` (new):

```ts
type ProgressState = {
  team: TeamSave
  wardens: WardensSave
  quests: QuestsSave
  settings: EducationSettingsSave
  setTeam: (speciesIds: number[]) => void
  recordWardenWin: (wardenId: string) => void
  progressCatch: (speciesId: number) => void
  progressAnswer: (subject: 'math' | 'science' | 'world', correct: boolean) => void
  progressPocket: (pocket: PocketId) => void
  claimQuest: (templateId: string) => void
  setSettings: (next: EducationSettingsSave) => void
  flushNow: () => void
}
```

Rules:

- Hydrates from `loadSave()` once.
- Every mutation schedules `scheduleSaveFlush()`.
- `setTeam` filters to caught, unique, max 3.
- `progressCatch` uses `getPokemon(id).types`; any active `catch-type` quest whose target type appears increments.
- `progressAnswer` increments only on correct answers and only for active `answer-subject` quests. Math categories normalize to `'math'`.
- `progressPocket` increments matching `explore-pocket` quests; slice 1 targets are 1.
- `recordWardenWin` is idempotent: adds the id, sets `lurePending: true`, and does not duplicate the reward.
- `claimQuest` requires `progress >= target`; adds the stamp, sets `lurePending`, removes the active quest, and generates a replacement.

Call sites:

- `useEncounterFlow.onShakeComplete` calls `progressCatch` after `recordCatch`.
- `useEncounterFlow.submitAnswer` and `useDuelFlow.submitAnswer` call `progressAnswer`.
- `useExploreLoop`, on a committed step onto grass, calls `progressPocket` once per tile. Guard with a `lastProgressTile` ref.
- `useDuelFlow` calls `recordWardenWin` on a win.

### 4.3 Education questions

`src/game/education/questionTypes.ts`:

```ts
export type BankSubject = 'science' | 'world'
export type QuestionBand = 'sprout' | 'explorer' // 6–8, 9–10

export type BankQuestion = {
  id: string
  subject: BankSubject
  band: QuestionBand
  topic: string
  prompt: string
  options: [string, string, string]
  correctOption: 0 | 1 | 2
  explanation: string
}

export type BankEducationQuestion = {
  category: BankSubject
  factKey: `bank:${string}`
  prompt: string
  subject: BankSubject
  band: QuestionBand
  topic: string
  options: [string, string, string]
  correctOption: 0 | 1 | 2
  expected: string
  explanation: string
  recapLine: string
}

export type EducationQuestion =
  | MathEducationQuestion
  | SpellingEducationQuestion
  | BankEducationQuestion
```

`src/data/questions/science.ts`, `world.ts`, `index.ts`:

- 30 questions per subject per band, 120 total.
- Ids: `sci-sprout-001`, `sci-explorer-001`, `world-sprout-001`, `world-explorer-001`, etc.
- Exactly three options; exactly one correct; explanation one sentence.
- Topics: science — living things, earth/space, matter/energy, health; world — geography, maps, community, cultures.
- Reading level: Sprout roughly grade 1–2, Explorer roughly grade 3–4.

`src/game/education/bank.ts` (new):

```ts
export function selectBankQuestion(
  rng: Rng,
  bank: readonly BankQuestion[],
  subject: BankSubject,
  band: QuestionBand,
  excludeFactKey?: string | null,
): BankEducationQuestion
```

- Filter by subject and band; exclude `bank:${id}` equal to `excludeFactKey`.
- Fallback to subject and band, then subject across bands; throw if the bank is empty.
- Uniform pick via the injected `Rng`.

`src/game/education/questionGenerator.ts`:

```ts
export type NextQuestionOptions = {
  subjects: { science: boolean; world: boolean }
  questionLevel: QuestionBand
  spellingEnabled?: boolean
  mathSettings?: MathEducationSettings
  bank?: readonly BankQuestion[] // tests
}
```

- Build the enabled subject list: Math is always present; add Science and World when enabled.
- Pick a subject uniformly with `rng.next()`.
- Math → `mathEducationProvider.nextQuestion`.
- Science/World → `selectBankQuestion`.
- If the chosen bank is empty, fall back to Math rather than throwing.
- `excludeFactKey` prevents an immediate repeat.

`src/game/education/answerValidator.ts`:

- Bank questions: `raw` is `"0" | "1" | "2"`; invalid input returns `{ ok: false, parsed: null }`; valid input returns the selected option text as `parsed`.
- `captureBonusFor` is unchanged.

`src/types/encounter.ts`:

- `EncounterEducationOutcome` gains `explanation?: string`.
- `RecapCard` renders `explanation` under the equation when present.

### 4.4 Type chart and duel rules

`src/data/typeChart.ts` (new): the real 18-type chart, keyed by attack type; missing entries mean 1×.

```ts
export const TYPE_CHART: Record<string, Partial<Record<string, number>>> = {
  // normal, fire, water, electric, grass, ice, fighting, poison, ground,
  // flying, psychic, bug, rock, ghost, dragon, dark, steel, fairy
}
```

`src/game/duel.ts` (new):

```ts
export type EffectivenessTier = 'super' | 'neutral' | 'resist' | 'immune'

export function effectiveness(attack: string, defenderTypes: readonly string[]): number
export function tierFor(multiplier: number): EffectivenessTier
export function damageFor(multiplier: number): 0 | 1 | 2
```

- `effectiveness`: multiply the chart value for each defender type; defaults to 1.
- `tierFor`: `0 → immune`, `> 1 → super`, `< 1 → resist`, else neutral.
- `damageFor`: `0 → 0`, `> 1 → 2`, else `1`.
- `TIER_COPY`:
  - super: `Super effective!`
  - neutral: `A solid hit!`
  - resist: `Not very effective…`
  - immune: `No effect — try another teammate!`

`src/data/duelConfig.ts` (new):

```ts
export const duelConfig = {
  playerHearts: 3,
  feedbackHoldMs: 1600,
  incorrectFeedbackHoldMs: 2000,
  attackHoldMs: 700,
  reducedFeedbackHoldMs: 600,
  reducedAttackHoldMs: 300,
} as const
```

### 4.5 Warden

`src/data/wardens.ts` (new):

```ts
export type WardenTeamMember = {
  speciesId: number
  hearts: 1 | 2 | 3
}

// `team` is ordered lead → ace and must contain exactly three members.

export type WardenDef = {
  id: 'forest-warden'
  biome: 'forest'
  name: string
  title: string
  team: readonly WardenTeamMember[]
  tile: Vec2
  catchThreshold: number
  badgeName: string
  intro: string
  win: string
  lose: string
}

// import { FOREST_WARDEN_TILE } from '@/data/worldConfig'
export const WARDENS: readonly WardenDef[] = [
  {
    id: 'forest-warden',
    biome: 'forest',
    name: 'Warden Fern',
    title: 'Keeper of the Green Trail',
    team: [
      { speciesId: 1, hearts: 1 }, // Bulbasaur
      { speciesId: 2, hearts: 2 }, // Ivysaur
      { speciesId: 3, hearts: 3 }, // Venusaur
    ],
    tile: FOREST_WARDEN_TILE,
    catchThreshold: 10,
    badgeName: 'Green Trail Badge',
    intro: 'This trail is older than the trees. Show me you can read it.',
    win: 'The green trail is yours. The Lake road opens behind me.',
    lose: 'The trail keeps its secrets a little longer. Come back when your team is ready.',
  },
]

export function wardenById(id: string): WardenDef | undefined {
  return WARDENS.find((w) => w.id === id)
}

export const FOREST_WARDEN = WARDENS[0]!
```

`src/data/worldConfig.ts`:

```ts
export const FOREST_WARDEN_TILE = { x: 14, y: -6 }
export const FOREST_WARDEN_CLEARING_RADIUS = 3
```

`generateChunk.tileIdAt` checks the Warden clearing before noise and returns `ground`. Test the clearing and the spawn carve.

Trail Button and panel:

- `src/components/map/TrailButton.tsx` (new): a fixed top-right HUD button with a ten-pip progress bar and count. It reads the real Dex catch count, not a separate saved counter. It is visible throughout the Forest and has a 44px+ target.
- Tapping toggles a non-modal Warden panel. Below 10, the panel shows sightings. At 10, the button gets a gold ready state, `!`, and a one-shot bloom plus a decaying bell-like sign swing; the panel does not open automatically and Fern remains hidden.
- Tapping the ready button opens the panel and reveals Fern at the trailhead; tapping again closes the panel and hides Fern, leaving movement running. The panel is not modal and does not pause the DPad.
- The panel hosts the Talk button; there is no proximity check and no bottom-center Talk prompt.
- `src/components/map/WardenMarker.tsx` renders the ranger-post prop and the Warden sprite. The sprite is hidden unless the Trail Button panel is open and the Warden is eligible; the pulsing `!` lives on the button, not the world marker. Decorative, `aria-hidden`.
- `src/hooks/useWardenInteraction.ts`: reads Dex catch count, Chosen Team, and Warden eligibility; returns `{ progress, ready, panelOpen, togglePanel, openDuel }`. No player-tile or proximity state.
- `GameScreen` renders `TrailButton`, `WardenMarker`, and `DuelOverlay`.

### 4.6 Duel store and flow

`src/store/duelStore.ts` (new):

```ts
type DuelStage =
  | 'idle'
  | 'intro'
  | 'choose'
  | 'question'
  | 'feedback'
  | 'attack'
  | 'result'
  | 'error'

type DuelState = {
  stage: DuelStage
  wardenId: string | null
  team: number[]
  wardenIndex: number
  wardenHearts: number
  playerHearts: number
  memberIndex: number | null
  question: EducationQuestion | null
  feedback: { ok: boolean; message: string } | null
  attack: { multiplier: number; tier: EffectivenessTier; damage: 0 | 1 | 2 } | null
  result: 'win' | 'lose' | null
  start: (wardenId: string) => void
  close: () => void
}
```

`src/hooks/useDuelFlow.ts` (new) owns the impure orchestration:

- `start(wardenId)`: load the Warden and its three-Pokémon team; set `intro` even when the player's team is short. `begin` requires three chosen members.
- `begin()`: set `choose`, `wardenIndex = 0`, `wardenHearts` to the lead's hearts, and `playerHearts` from `duelConfig`.
- `chooseMember(index)`: set member, request a question, set `question`.
- `submitAnswer(raw)`:
  - Validate; set feedback.
  - Correct: `effectiveness(primaryType, activeWardenTypes)`, `damageFor`, reduce the active Warden's hearts, set `attack`.
  - Wrong: reduce player hearts, set `attack: null`.
  - Hold feedback for the configured time, then advance.
- `advance()`:
  - If the active Warden's hearts are 0 and more Warden Pokémon remain → advance `wardenIndex`, load the next Warden's hearts, and choose.
  - If all three Warden Pokémon are down → win.
  - If player hearts are 0 → lose.
  - Otherwise → choose the next member and question.
- Win: `progressStore.recordWardenWin`, result.
- Lose: result; `Try Again` returns to intro.
- Error: missing cache data → `error` with a Try Again / Leave card.

Question generation uses `nextEducationQuestion` with the progress settings and the last question key. The Warden's identity is flavor; it does not force a subject.

### 4.7 Quests

`src/data/questTemplates.ts` (new):

```ts
export type QuestTemplate = {
  id: string
  kind: QuestKind
  title: string
  description: string
  target: number
  params: {
    type?: string
    subject?: BankSubject | 'math'
    pocket?: PocketId
  }
  reward: { stamp: string; lure: boolean }
}
```

Initial templates:

| id | kind | target | params |
| --- | --- | --- | --- |
| `catch-water` | catch-type | 3 | water |
| `catch-bug` | catch-type | 3 | bug |
| `catch-flying` | catch-type | 3 | flying |
| `answer-math` | answer-subject | 10 | math |
| `answer-science` | answer-subject | 5 | science |
| `answer-world` | answer-subject | 5 | world |
| `visit-wetland` | explore-pocket | 1 | wetland |
| `visit-meadow` | explore-pocket | 1 | meadow |
| `visit-woodland` | explore-pocket | 1 | woodland |
| `visit-canopy` | explore-pocket | 1 | canopy |

`src/game/quests.ts` (new):

```ts
export function createQuestBoard(
  rng: Rng,
  completedTemplateIds: readonly string[],
  settings: EducationSettingsSave,
): QuestProgress[]
```

- Filter templates: exclude completed; exclude `answer-subject` for disabled Science/World.
- Pick one catch, one answer, one explore where possible; fill gaps from remaining.
- No duplicate template ids.
- If fewer than three candidates remain after filtering, completed templates become eligible again.
- Targets and params copied from the template.

Story quest is derived in the UI:

```ts
storyStep = defeated('forest-warden')
  ? 'done'
  : catchCount >= FOREST_WARDEN.catchThreshold
    ? 'challenge'
    : 'catch'
```

Lure:

- `progressStore` sets `lurePending` on a claim or Warden win.
- `useEncounterFlow` checks `lurePending` when draining the queue; passes `forcedRarity: 'rare'` to `resolveCandidate`, then clears the flag.
- `ResolveCandidateOptions` gains `forcedRarity?: RarityBand`; when present, skip `rollGrass` and use that rarity.

### 4.8 World decor and type affinity

`src/data/decorConfig.ts` (new):

```ts
export type DecorId =
  | 'reed'
  | 'lily'
  | 'cattail'
  | 'flower-red'
  | 'flower-blue'
  | 'flower-white'
  | 'stump'
  | 'mushroom-red'
  | 'mushroom-brown'
  | 'fern'
  | 'moss-rock'
  | 'sign'
  | 'ranger-post'

export const pocketDecor: Record<PocketId, readonly DecorId[]> = {
  wetland: ['reed', 'lily', 'cattail'],
  meadow: ['flower-red', 'flower-blue', 'flower-white'],
  woodland: ['stump', 'mushroom-red', 'mushroom-brown', 'fern'],
  canopy: ['fern', 'moss-rock'],
}

export const decorDensity: Record<PocketId, number> = {
  wetland: 0.16,
  meadow: 0.2,
  woodland: 0.18,
  canopy: 0.14,
}
```

`src/game/world/decor.ts` (new):

```ts
export function decorAt(seed: number, x: number, y: number): DecorId | null
```

- Returns `ranger-post` at `FOREST_WARDEN_TILE` and `sign` on the adjacent tile.
- Otherwise returns null on obstacles, the spawn 5×5, and non-grass/ground tiles.
- Otherwise uses two deterministic hashes: one for density, one for the prop index.
- Deterministic across chunk eviction.

`drawTerrain`:

- Extend images to `Partial<Record<TileId | DecorId, CanvasImageSource | null>>`.
- After drawing the base tile, draw `decorAt(world.seed, tx, ty)` if an image exists; missing images render nothing.
- No new collision, no new `TileId`.

`TerrainCanvas`:

- Load the 13 decor images explicitly; keep `null` on error.
- Keep the existing fallback colors for base tiles.

Type affinity in `src/data/pocketConfig.ts`:

```ts
export const pocketTypes: Record<PocketId, readonly string[]> = {
  wetland: ['water', 'grass'],
  meadow: ['bug', 'grass', 'fairy'],
  woodland: ['bug', 'grass', 'poison'],
  canopy: ['flying', 'bug', 'grass'],
}

export const pocketTypeWeights = { match: 3, miss: 1 } as const
```

`src/game/encounter.ts`:

```ts
export function speciesWeightForPocket(
  habitat: string | null,
  pocket: PocketId,
  types: readonly string[] = [],
): number
```

- Habitat match = 5, miss = 1; keep the meadow null/urban 2× cases.
- If any species type appears in `pocketTypes[pocket]`, multiply by 3.
- `pickSpeciesWeighted` gains `typesOf: (id: number) => string[]`.
- `ResolveCandidateOptions` gains `typesOf?` and `forcedRarity?`.
- `useEncounterFlow` passes `typesOf` from `getPokemon(id).types`.
- Every weight stays non-zero; fallback to equal-weight `pickSpecies` on any error.

## 5. Module map

| File | Change |
| --- | --- |
| `src/types/save.ts` | V3 team, wardens, quests, settings types |
| `src/types/encounter.ts` | `explanation`, `forcedRarity` |
| `src/services/save.ts` | V3 parse, sanitize, migrate, persist |
| `src/services/saveFlush.ts` | Include progress store |
| `src/store/progressStore.ts` | New |
| `src/store/duelStore.ts` | New |
| `src/game/education/questionTypes.ts` | Bank question union |
| `src/game/education/bank.ts` | New selector |
| `src/game/education/questionGenerator.ts` | Subject mix, question level |
| `src/game/education/answerValidator.ts` | Bank answers |
| `src/game/duel.ts` | New type chart helpers |
| `src/game/quests.ts` | New board generator |
| `src/game/world/decor.ts` | New deterministic decor |
| `src/game/world/generateChunk.ts` | Warden clearing |
| `src/game/world/drawTerrain.ts` | Decor pass |
| `src/game/encounter.ts` | Type affinity, forced rarity |
| `src/data/typeChart.ts` | New |
| `src/data/duelConfig.ts` | New |
| `src/data/wardens.ts` | New |
| `src/data/questTemplates.ts` | New |
| `src/data/decorConfig.ts` | New |
| `src/data/questions/*` | 120 authored questions |
| `src/data/educationConfig.ts` | Subject/level copy, fail-forward copy |
| `src/data/rates.ts` | `incorrectMultiplier: 0.25` (proposed) |
| `src/components/dex/TeamSheet.tsx` | New |
| `src/components/dex/DexHeader.tsx` | Team button, badge row |
| `src/screens/DexScreen.tsx` | Team sheet state |
| `src/components/questions/QuestionBody.tsx` | Shared prompt/input/choice/feedback body |
| `src/components/duel/*` | Intro, turn, result, overlay |
| `src/components/quests/QuestSheet.tsx` | New |
| `src/components/map/WardenMarker.tsx` | New, includes the Warden sprite |
| `src/components/map/TrailButton.tsx` | New top-right progress control and Warden panel |
| `src/assets/warden/warden-fern.png` | New 16×20 Warden sprite |
| `src/components/map/TerrainCanvas.tsx` | Decor images |
| `src/screens/GameScreen.tsx` | Trail Button, Quest button, Warden panel, DuelOverlay |
| `src/screens/SettingsScreen.tsx` | Subjects, question level, credits |
| `src/hooks/useEncounterFlow.ts` | Fail-forward, type affinity, lure |
| `src/hooks/useDuelFlow.ts` | New |
| `src/hooks/useWardenInteraction.ts` | New; Trail Button and panel state |
| `src/hooks/useExploreLoop.ts` | Pause on duel, pocket progress |
| `src/hooks/usePlayerInput.ts` | Block movement during duel |

## 6. State machines

### 6.1 Duel

| From | Event | Guard | To |
| --- | --- | --- | --- |
| idle | start | — | intro |
| intro | begin | three chosen + Warden/cache ready | choose |
| intro | close | — | idle |
| choose | chooseMember | player hearts > 0 | question |
| question | submit | valid answer | feedback |
| feedback | hold complete | correct | attack |
| feedback | hold complete | wrong, player hearts > 0 | choose |
| feedback | hold complete | wrong, player hearts 0 | result (lose) |
| attack | hold complete | active Warden still up | choose |
| attack | hold complete | active Warden down, more Warden remain | choose (next Warden) |
| attack | hold complete | all Warden down | result (win) |
| result | close | — | idle |
| result | retry | loss | intro |
| any | error | missing cache | error |

Win when all three Warden Pokémon are down; lose when the player's three shared hearts reach 0. There is no round counter, heart comparison, tie, or sudden death.

### 6.2 Quest lifecycle

`active → progress → complete → claim → replaced`.

- Claim is disabled until `progress >= target`.
- Claimed template ids are excluded from the board until the pool cycles.
- A claim sets `lurePending`; the next wild encounter consumes it.

### 6.3 Encounter fail-forward

`question → feedback → flee → recap` (wrong) or `question → feedback → timing (3 throws) → shake → result or failBeat → timing` (correct).

- A wrong answer never reaches timing; `captureThrowLimits` holds only the three correct-answer throws.
- The recap still shows the correct answer and explanation.

## 7. UI

### 7.1 Settings

Add above the Reset Save button:

- **Question subjects**: Math (checked, disabled, "Always on"), Science, World.
- **Question level**: Sprout (ages 6–8), Explorer (ages 9–10).
- **Credits**: a `<details>` block listing artists, asset names, and source URLs.

Copy lives in `src/data/educationConfig.ts` and `src/data/credits.ts`.

### 7.2 Dex team sheet

- A **Team 2/3** button in `DexHeader`.
- `TeamSheet` modal: three slots, a caught-species grid, tap to add/remove, max three.
- Fewer than three caught: "Catch 3 Pokémon to build a team."
- When three are selected, tapping an unselected species shows "Team is full" and does nothing; tapping a selected species removes it.
- Shiny marker and type badges on each slot.
- Save on change; close returns to the Dex.

### 7.3 Game HUD

- The **Trail Button** at the top-right; shows ten pips/count; toggles the non-modal Warden panel.
- A small **Quests** button at the top-left; opens `QuestSheet` (the top-right belongs to the Trail Button).
- The **Talk** button lives in the Warden panel; no bottom-center proximity prompt.
- DPad hides while the quest sheet, team sheet, or duel is open. It stays available while the Trail panel is open; movement does not pause for that panel.
- Movement pauses while any modal is open.

### 7.4 Quest sheet

- Story quest card: catch 10 → challenge → defeat, with progress.
- Three field quest cards: title, description, progress bar, stamp, Claim button.
- Claimed quests are replaced immediately; the sheet stays open.
- Reduced-motion friendly; no confetti requirement.

### 7.5 Duel overlay

- **Intro**: a full paper pre-duel card adapted from the Forest Duel prototype: Fern's portrait, name/title, quote, a three-cell rules strip (3 Warden Pokémon / 3 your hearts / 2× super effective), her three role-and-heart cards (lead/mid/ace), the player's three Chosen Team cards with type badges and matchups, and Challenge/Leave. **Edit team** opens the caught roster builder; tapping a chosen card removes it, tapping an unselected one adds it, and Challenge is disabled until exactly three are chosen. The pre-duel is a scrollable full card over a dimmed live game, not a bottom sheet.
- Pre-duel team cards keep a 56 px sprite, a 12 px name, and 9 px type badges at phone width; the builder's caught grid keeps a 42 px sprite with 12 px names and 8.5 px types. No 30 px thumbnails.
- **Turn**: the active Warden's hearts and the player's three shared hearts, the Warden team position (lead/mid/ace), three member buttons, question card, feedback, attack result. A knockout updates the active Warden and its hearts; it does not reset the player's hearts.
- The duel uses the approved Arcade presentation: a full-screen biome arena, corner hearts, a paper question box, and the team rail.
- **Question**: extract the presentational body of `EducationQuestion` into `src/components/questions/QuestionBody.tsx` (prompt, numeric input or three choice buttons, feedback). `EducationQuestion` and the duel question card both use it; validation stays in `answerValidator`. The correct answer reveals the explanation on the recap/result.
- **Result**: win/lose copy, badge on win, lure note, Continue/Try Again.
- `role="dialog"`, `aria-modal`, focus on open, restore focus on close; hearts have accessible labels; feedback is `aria-live="polite"`.

## 8. Content

### 8.1 Question examples

| Subject | Band | Prompt | Options | Correct | Explanation |
| --- | --- | --- | --- | --- | --- |
| Science | sprout | Which part of a plant takes in water? | Roots / Leaves / Flowers | Roots | Roots take in water from the soil. |
| Science | sprout | What do caterpillars eat? | Leaves / Stones / Seeds | Leaves | Caterpillars eat leaves before they become butterflies. |
| Science | explorer | Which planet is closest to the Sun? | Mercury / Earth / Mars | Mercury | Mercury is the closest planet to the Sun. |
| Science | explorer | What happens to water when it freezes? | It becomes solid / It disappears / It becomes gas | It becomes solid | Water turns to ice when it freezes. |
| World | sprout | Which tool tells you direction? | Compass / Ruler / Scale | Compass | A compass points north. |
| World | sprout | What is a map mostly for? | Finding places / Measuring weight / Cooking food | Finding places | A map shows where places are. |
| World | explorer | Which ocean lies between Africa and Australia? | Indian / Atlantic / Arctic | Indian | The Indian Ocean lies between Africa and Australia. |
| World | explorer | Which place helps a community borrow books? | Library / Fire station / Bank | Library | Libraries lend books to the community. |

### 8.2 Warden copy

- Intro: "This trail is older than the trees. Show me you can read it."
- Win: "The green trail is yours. The Lake road opens behind me."
- Lose: "The trail keeps its secrets a little longer. Come back when your team is ready."
- Badge: "Green Trail Badge."

### 8.3 Fail-forward copy

Replace the incorrect feedback pool with recoverable lines:

- "Not quite — you still get one throw!"
- "Close! One throw left — make it count!"

The recap shows the correct answer and explanation.

## 9. Assets

Policy is ADR 0005: fan-made first, original/script-assisted art for gaps, ripped tilesets allowed as a fallback, 16×16 only, all imports recorded.

Deliverables:

1. `safari-wiki/ASSET-SOURCES.md` table: asset, files, artist, source URL, terms, edits, credit text.
2. Append rows to `src/assets/tiles/ATTRIBUTION.md`.
3. `src/data/credits.ts` and the Settings credits block.
4. First budget: 13 props (including the ranger post and sign), 2 overlays, 1 Warden sprite (`src/assets/warden/warden-fern.png`, 16×20).
5. Forest shortlist: Ekat99 Safari Zone / Tall Grass; J-Treecko252 Tree Tiles, Path Tiles EX (Worn Grass), Animated Wildflowers; Magiscarf More Trees; ChaoticCherryCake Free Tileset 16×16.
6. Verify each asset page's terms before import. Do not rescale 32×32 assets.

## 10. Tests

Unit:

- Save V2 → V3 preserves dex/explore; invalid team is filtered; invalid quests regenerate; settings default.
- Type chart: known super/resist/immune matchups; dual types multiply; missing = neutral.
- Duel: tier/damage mapping; sequential Warden team; shared player hearts; all-Warden-down win; 0-heart loss; no tie or sudden death; win/lose rewards.
- Encounter: type affinity weights; habitat + type; non-empty pool; forced rare; fallback.
- Decor: deterministic; no obstacle decor; pocket mapping; landmark tile.
- Chunk: Warden clearing is ground; spawn carve unchanged.
- Question bank: 30 per subject per band; unique ids; three options; valid correct index; explanation non-empty.
- Generator: Math-only; Science-only; disabled subjects never selected; empty bank falls back to Math; immediate repeat excluded.
- Validator: bank correct/wrong/invalid.
- Quests: board respects settings; no duplicates; claim replaces; lure set.
- Progress store: team validation; catch/answer/pocket progress; idempotent Warden win.
- Encounter flow: wrong answer reaches timing with one throw; correct has three; lure forces rare; recap shows explanation.
- Duel flow: sequential knockouts, win, loss, retry, no tie path.
- Trail Button: real Dex count; ten-pip progress; tap toggles; below 10 no Fern; at 10 ready animation and Fern hidden; opening shows Fern/panel; closing dismisses; no proximity; reduced motion.
- Pre-duel: full card with portrait, rules, Fern roles/hearts, player type badges and matchups; Edit team opens the builder, add/remove updates the three, and Challenge disables below three. Team cards keep a 56 px sprite and 12 px name at 390px; builder caught cards keep 42 px.

Components:

- `TeamSheet`: select three, remove, duplicate prevention, fewer-than-three copy.
- `EducationQuestion`: choice buttons submit the right index; math input unchanged.
- `DuelOverlay`: intro, hearts, feedback, result, reduced motion; team cards readable at 390px.
- `TrailButton`: progress, ready state, panel toggle, dismiss, Fern visibility, reduced motion.
- `QuestSheet`: progress, claim, story step.
- `DexScreen`: team button, badge row.
- `SettingsScreen`: subject toggles, Math locked, question level, credits.

Manual:

- Cold Boot → catch 10 → Trail Button rings → open → Fern/panel → Talk → pre-duel → Edit team if needed → Challenge → win → badge + rare encounter.
- Tap the ready Trail Button, dismiss it, and reopen it; movement continues while the panel is open.
- Lose a duel → retry, no save change.
- Wrong wild answer → one throw → recap.
- Toggle Science/World → encounter questions change.
- Walk each pocket → props match the pocket → type-biased encounters.
- Credits visible; no console errors; reduced-motion pass.

## 11. Implementation order

The 12 tickets are the execution contract. Start tickets 01, 02, 05, and 11 in parallel; their blockers are empty. Every other ticket starts only after its listed blockers are complete.

1. **Fail Forward in wild Encounters** — no blockers. Remove the wrong-answer flee; one throw; recap explanation. Acceptance: a wrong answer still throws and then recaps.
2. **Chosen Team on the Dex** — no blockers. Save v3, V2 migration, any-three builder, reload persistence. Acceptance: three caught members persist across reload.
3. **Science questions and opt-in subjects** — blocked by 01, 02. 30+30 Science, three-choice UI, Science toggle, Question Level. Acceptance: toggles change questions.
4. **World questions** — blocked by 03. 30+30 World, World toggle, shared question body. Acceptance: World questions appear only when enabled.
5. **Duel rules and type chart** — no blockers. 18-type chart, tiers, Fern's sequential 1/2/3 team, shared hearts. Acceptance: known matchups and damage tiers.
6. **Trail Button and Fern arrives** — blocked by 02. Top-right progress button, non-modal panel, 10-catch ready bloom and bell swing, Fern hidden until tapped, dismiss, Talk. Acceptance: the button reads the Dex count; Fern appears only when the ready button opens the panel.
7. **Duel Fern** — blocked by 02, 03, 04, 05, 06. Pre-duel card adapted from the Forest Duel layout with readable team cards and a caught-team builder, full fight, type damage, clear result; no persistence. Acceptance: a full duel can be won or lost from the world.
8. **Badge, Lake, and retry** — blocked by 02, 07. Save the win, result/Dex badge, derived Lake, pending Lure, free retry. Acceptance: win persists; loss changes nothing.
9. **Field Quest board and claims** — blocked by 02, 03, 04, 05, 07. Three field quests, progress, sheet, claim/replace, stamps. Acceptance: claim replaces; progress survives reload.
10. **Story Quest and Lure** — blocked by 08, 09. Story card; Lure set by claims/win; next Encounter rare. Acceptance: story steps derive correctly; Lure forces a rare encounter.
11. **Forest pockets and Pocket Type Affinity** — no blockers. Pocket decor, 3× type weight, non-empty pools, credits. Acceptance: props match pockets; pools stay non-empty.
12. **Ship the Forest Warden slice** — blocked by 01–11. End-to-end verification, tests, lint, build. Acceptance: definition of done.

Do not start Lake or Mountain work until this slice is playable. The ticket set lives in `.scratch/forest-warden-slice/issues/` for this working session; the GitHub mirror, when created, is the durable tracker.

## 12. Risks and open items

- **Asset licenses** — every chosen asset needs a recorded term; ripped tilesets are the fallback, not the default.
- **Question quality** — 120 authored questions need human review for accuracy, reading level, and distractor quality.
- **Balance** — `incorrectMultiplier: 0.25`, type weight `3×`, three shared hearts, and Fern's 1/2/3 hearts are first-pass values; playtest with a child and adjust.
- **Save migration** — test against a real V2 fixture; never drop dex/explore.
- **Warden reachability** — the clearing carve must make the post reachable from spawn; add a test and a manual walk.
- **Trail Button discoverability** — the compact control must be obvious; the ready bloom and bell swing are the main cue. Test with a child at phone width.
- **Scope** — the slice is large; ship tickets 01–08 before visual polish if needed.
- **Performance** — decor is one extra image draw per tile; keep the canvas pass allocation-free.
- **Approval** — approved 2026-12-02. The 12 tickets are the execution contract; do not silently reorder blockers or reintroduce the abandoned round/tie rules.
