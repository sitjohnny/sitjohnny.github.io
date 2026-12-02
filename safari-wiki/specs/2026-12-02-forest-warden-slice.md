# Forest Warden vertical slice — implementation spec

**Status:** draft for approval
**Date:** 2026-12-02
**Decisions:** ADR 0001–0005; [design direction](../pages/design-direction.md)
**Source root:** `pokemon-safari-app/`

## 1. Goal

Ship the smallest playable slice that proves the progression spine:

- Wild encounters fail forward and can ask Math, Science, or World questions.
- Caught Pokémon form a Fixed Team of three on the Pokédex page.
- The Forest Warden appears at 10 catches, guards a trailhead, and duels in three rounds.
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
| Fixed Team sheet on the Dex page | Audio, accounts, cloud save |
| Forest Warden, type chart, duel overlay | Procedural Wardens, seasonal events |
| Three Field Quests + story quest | Full 151/Mega team building or stats |
| Decor prop layer, type affinity, landmark | New collision or walkable terrain |

## 3. Player flow

### 3.1 First session

1. Boot fills the PokéAPI cache and lands in the Forest.
2. A ranger post and sign stand at `(14, -6)`, in a carved clearing. The trail is closed; no Warden.
3. The player catches Pokémon. At 10 catches, the story quest advances and Warden Fern appears at the post.
4. The player opens **Dex → Team**, picks three caught Pokémon, and returns.
5. Adjacent to the Warden, a **Talk** prompt appears. It opens the duel intro.
6. Win: Green Trail Badge, a guaranteed rare encounter, and the Lake unlock derived from the Warden's defeat. Lose: free retry.

### 3.2 Wild encounter after this slice

`appear → question → feedback → timing → shake → result | failBeat → timing → result | flee → recap?`

- **Correct**: `+15%` catch bonus, three throws.
- **Wrong**: no bonus, one throw, catch chance multiplied by `captureModifiers.education.incorrectMultiplier` (proposed `0.25`). The encounter continues; it does not flee before the throw.
- A failed final throw routes to flee, then the recap with the correct answer and explanation.
- A catch on the single wrong-answer throw routes to result, then the recap because the education answer was wrong.

### 3.3 Warden duel

`intro → choose → question → feedback → attack → choose … → result`

- Three rounds. Both sides start with three hearts.
- Each round: choose any Fixed Team member (repeat allowed), answer one Education Question.
- Correct: damage the Warden using the type chart.
- Wrong: lose one heart, no damage.
- After three rounds: zero hearts loses; otherwise more hearts wins; a tie goes to one sudden-death question (correct wins, wrong loses).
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

- 20 questions per subject per band, 120 total.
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
  wardenHearts: 3,
  playerHearts: 3,
  rounds: 3,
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
export type WardenDef = {
  id: 'forest-warden'
  biome: 'forest'
  name: string
  title: string
  speciesId: number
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
    speciesId: 3, // Venusaur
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

World marker:

- `src/components/map/WardenMarker.tsx`: the ranger-post prop plus a 16×20 Warden sprite anchored at the Warden tile, with a pulsing `!` when eligible. The sprite is hidden before the threshold. Decorative, `aria-hidden`.
- A separate **Talk** `PixelButton` renders in `GameScreen` when the player is within Chebyshev distance 1 and the Warden is eligible.
- Before 10 catches, the post and sign are visible; the Warden sprite and marker are hidden.

Interaction:

- `src/hooks/useWardenInteraction.ts`:
  - Reads player tile, team, dex catch count, Warden eligibility.
  - Listens for `Space`, `Enter`, `KeyE`; ignores repeats, encounters, duels, and focused inputs.
  - Returns `{ near, eligible, canTalk, openDuel }`.
- `GameScreen` renders the Talk button and `DuelOverlay`.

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
  | 'suddenDeath'
  | 'error'

type DuelState = {
  stage: DuelStage
  wardenId: string | null
  team: number[]
  round: number // 1..3
  wardenHearts: number
  playerHearts: number
  memberIndex: number | null
  question: EducationQuestion | null
  feedback: { ok: boolean; message: string } | null
  attack: { multiplier: number; tier: EffectivenessTier; damage: 0 | 1 | 2 } | null
  result: 'win' | 'lose' | null
  suddenDeath: boolean
  start: (wardenId: string) => void
  close: () => void
}
```

`src/hooks/useDuelFlow.ts` (new) owns the impure orchestration:

- `start(wardenId)`: load the Warden and its Pokémon; set `intro` even when the team is short. `begin` requires three caught members.
- `begin()`: set `choose`, `round = 1`, hearts from `duelConfig`.
- `chooseMember(index)`: set member, request a question, set `question`.
- `submitAnswer(raw)`:
  - Validate; set feedback.
  - Correct: `effectiveness(primaryType, wardenTypes)`, `damageFor`, reduce Warden hearts, set `attack`.
  - Wrong: reduce player hearts, set `attack: null`.
  - Hold feedback for the configured time, then advance.
- `advance()`:
  - If Warden hearts 0 → win.
  - If player hearts 0 → lose.
  - If round < 3 → round + 1, choose.
  - Compare hearts; tie → `suddenDeath`; else result.
- `submitSuddenDeath(raw)`: correct → win, wrong → lose.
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
| `src/components/duel/*` | Intro, round, result, overlay |
| `src/components/quests/QuestSheet.tsx` | New |
| `src/components/map/WardenMarker.tsx` | New, includes the Warden sprite |
| `src/assets/warden/warden-fern.png` | New 16×20 Warden sprite |
| `src/components/map/TerrainCanvas.tsx` | Decor images |
| `src/screens/GameScreen.tsx` | Quest button, Talk, DuelOverlay |
| `src/screens/SettingsScreen.tsx` | Subjects, question level, credits |
| `src/hooks/useEncounterFlow.ts` | Fail-forward, type affinity, lure |
| `src/hooks/useDuelFlow.ts` | New |
| `src/hooks/useWardenInteraction.ts` | New |
| `src/hooks/useExploreLoop.ts` | Pause on duel, pocket progress |
| `src/hooks/usePlayerInput.ts` | Block movement during duel |

## 6. State machines

### 6.1 Duel

| From | Event | Guard | To |
| --- | --- | --- | --- |
| idle | start | team length 3 | intro |
| intro | begin | Warden + cache ready | choose |
| intro | close | — | idle |
| choose | chooseMember | round ≤ 3 | question |
| question | submit | valid answer | feedback |
| feedback | hold complete | correct | attack |
| feedback | hold complete | wrong | choose or result |
| attack | hold complete | round < 3 | choose |
| attack | hold complete | round = 3 | result |
| result | close | — | idle |
| result | retry | loss | intro |
| any | error | missing cache | error |

Win when Warden hearts reach 0; lose when player hearts reach 0; otherwise compare hearts after round 3; tie → `suddenDeath`; correct sudden-death answer wins, wrong loses.

### 6.2 Quest lifecycle

`active → progress → complete → claim → replaced`.

- Claim is disabled until `progress >= target`.
- Claimed template ids are excluded from the board until the pool cycles.
- A claim sets `lurePending`; the next wild encounter consumes it.

### 6.3 Encounter fail-forward

`question → feedback → timing (1 throw, no bonus) → shake → result or flee → recap`.

- Delete the `doFleeAfterWrong` branch.
- Keep `captureThrowLimits.educationIncorrect = 1`.
- Timing copy shows `One throw only — make it count!` when `maxThrows === 1`.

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

- A small **Quests** button at the top-right; opens `QuestSheet`.
- A **Talk** button bottom-center when adjacent to an eligible Warden.
- DPad hides while the quest sheet, team sheet, or duel is open.
- Movement pauses while any modal is open.

### 7.4 Quest sheet

- Story quest card: catch 10 → challenge → defeat, with progress.
- Three field quest cards: title, description, progress bar, stamp, Claim button.
- Claimed quests are replaced immediately; the sheet stays open.
- Reduced-motion friendly; no confetti requirement.

### 7.5 Duel overlay

- **Intro**: Warden name/title, Venusaur artwork + type badges, three team slots + type badges, Challenge/Leave. If the team is short, Challenge is disabled with a "Build a team" hint.
- **Round**: Warden hearts left, player hearts right, round `n/3`; three member buttons; question card; feedback; attack result.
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
- Duel: tier/damage mapping; three-round resolution; tie → sudden death; win/lose rewards.
- Encounter: type affinity weights; habitat + type; non-empty pool; forced rare; fallback.
- Decor: deterministic; no obstacle decor; pocket mapping; landmark tile.
- Chunk: Warden clearing is ground; spawn carve unchanged.
- Question bank: 20 per subject per band; unique ids; three options; valid correct index; explanation non-empty.
- Generator: Math-only; Science-only; disabled subjects never selected; empty bank falls back to Math; immediate repeat excluded.
- Validator: bank correct/wrong/invalid.
- Quests: board respects settings; no duplicates; claim replaces; lure set.
- Progress store: team validation; catch/answer/pocket progress; idempotent Warden win.
- Encounter flow: wrong answer reaches timing with one throw; correct has three; lure forces rare; recap shows explanation.
- Duel flow: win/lose/tie/sudden death.

Components:

- `TeamSheet`: select three, remove, duplicate prevention, fewer-than-three copy.
- `EducationQuestion`: choice buttons submit the right index; math input unchanged.
- `DuelOverlay`: intro, hearts, feedback, result, reduced motion.
- `QuestSheet`: progress, claim, story step.
- `DexScreen`: team button, badge row.
- `SettingsScreen`: subject toggles, Math locked, question level, credits.

Manual:

- Cold Boot → catch 10 → Warden appears → team → win → badge + rare encounter.
- Lose a duel → retry, no save change.
- Wrong wild answer → one throw → recap.
- Toggle Science/World → encounter questions change.
- Walk each pocket → props match the pocket → type-biased encounters.
- Credits visible; no console errors; reduced-motion pass.

## 11. Implementation order

1. **Save v3 + progress store** — types, migration, sanitization, flush. Acceptance: V2 fixture migrates; V3 round-trips.
2. **Question bank + settings + fail-forward** — schema, 120 questions, selector, settings UI, encounter changes. Acceptance: toggles change questions; wrong answer still throws.
3. **Type chart + duel rules** — chart, helpers, duel config, unit tests. Acceptance: known matchups and damage tiers.
4. **Team sheet + Dex header** — team selection, persistence, badge row shell. Acceptance: three caught members persist across reload.
5. **Warden world + duel** — data, clearing, marker, interaction, duel store/flow/UI, rewards. Acceptance: full win/lose path from the world.
6. **Quests** — templates, board, progress hooks, QuestSheet, story card, lure. Acceptance: claim replaces; lure forces rare.
7. **World visuals + type affinity** — decor config, decorAt, canvas pass, assets, affinity weighting, credits. Acceptance: props match pockets; pools stay non-empty.
8. **Verification** — full test suite, lint, build, manual pass. Acceptance: definition of done.

Phases 1–6 are the core slice; phase 7 can follow immediately after. Do not start Lake or Mountain work until this slice is playable.

## 12. Risks and open items

- **Asset licenses** — every chosen asset needs a recorded term; ripped tilesets are the fallback, not the default.
- **Question quality** — 120 authored questions need human review for accuracy, reading level, and distractor quality.
- **Balance** — `incorrectMultiplier: 0.25`, type weight `3×`, and three hearts are first-pass values; playtest with a child and adjust.
- **Save migration** — test against a real V2 fixture; never drop dex/explore.
- **Warden reachability** — the clearing carve must make the post reachable from spawn; add a test and a manual walk.
- **Scope** — the slice is large; ship phases 1–6 before visual polish if needed.
- **Performance** — decor is one extra image draw per tile; keep the canvas pass allocation-free.
- **Approval** — this spec is not implemented until the owner approves the content and balance assumptions.
