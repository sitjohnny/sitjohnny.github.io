import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  grassOutcomeWeights,
  educationCaptureBonus,
  captureThrowLimits,
  encounterTimingMs,
  shinyRate,
  dexSaveDebounceMs,
} from '@/data/rates'
import { biomeEncounterTables } from '@/data/encounterTables'
import { LEGENDARY_IDS } from '@/data/legendaryIds'
import { MEGA_CATALOG } from '@/data/megaCatalog'
import { GEN2_TO_5_RARE_IDS, NATIONAL_RARE_IDS } from '@/data/nationalRareIds'
import {
  digitRanges,
  levelDigitPairs,
  DEFAULT_MATH_EDUCATION_SETTINGS,
  mathSettingsCopy,
  maxEnumeratePoolSize,
  adaptiveWeights,
  masteryThreshold,
  feedbackCopy,
  spellingMixProbability,
  spellingChallengeProbability,
  spellingHintReveal,
  spellingCopy,
} from '@/data/educationConfig'
import {
  spellingWords,
  allSpellingFactKeys,
  spellingWordByFactKey,
  spellingWordsByTier,
} from '@/data/spellingWords'
import { biomeUnlockThresholds } from '@/data/unlocks'
import { dailyRewardAmounts } from '@/data/dailyRewards'
import { captureModifiers } from '@/data/captureModifiers'
import { timingBar } from '@/data/timingBar'
import { primaryTypeColor, typeColors } from '@/data/typeColors'
import {
  POCKET_NOISE_SCALE,
  pocketHabitats,
  pocketHabitatWeights,
  pocketThresholds,
  pocketTypes,
  pocketTypeWeights,
  type PocketId,
} from '@/data/pocketConfig'
import { decorDensity, pocketDecor } from '@/data/decorConfig'
import { NATIONAL_DEX_COUNT } from '@/services/pokeapi/keys'

const srcRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

function listSourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) {
      out.push(...listSourceFiles(full))
      continue
    }
    if (!/\.(tsx?)$/.test(name)) continue
    if (/\.test\.tsx?$/.test(name)) continue
    out.push(full)
  }
  return out
}

function stripCommentLines(source: string): string {
  return source
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim()
      return !(trimmed.startsWith('//') || trimmed.startsWith('*'))
    })
    .join('\n')
}

describe('DATA-03 config surface', () => {
  it('exports grassOutcomeWeights with 1% legendary among Pokémon outcomes', () => {
    expect(Object.keys(grassOutcomeWeights).sort()).toEqual(
      ['legendary', 'nothing', 'pokemon', 'rare'].sort(),
    )
    expect(grassOutcomeWeights.pokemon).toBe(80)
    expect(grassOutcomeWeights.nothing).toBe(45)
    expect(grassOutcomeWeights.rare).toBe(19)
    expect(grassOutcomeWeights.legendary).toBe(1)
    expect('item' in grassOutcomeWeights).toBe(false)

    const pokemonTotal =
      grassOutcomeWeights.pokemon +
      grassOutcomeWeights.rare +
      grassOutcomeWeights.legendary
    expect(pokemonTotal).toBe(100)
    expect(grassOutcomeWeights.legendary / pokemonTotal).toBe(0.01)

    for (const w of Object.values(grassOutcomeWeights)) {
      expect(Number.isInteger(w)).toBe(true)
    }
  })

  it('exports educationCaptureBonus and encounterTimingMs knobs', () => {
    expect(educationCaptureBonus.correct).toBe(0.15)
    expect(educationCaptureBonus.incorrect).toBe(0)
    expect(educationCaptureBonus.incorrectMultiplier).toBe(0.25)
    expect(captureThrowLimits).toEqual({
      educationCorrect: 3,
      educationIncorrect: 1,
    })
    for (const key of [
      'appearFlash',
      'spriteReveal',
      'feedbackHold',
      'reducedFeedbackHold',
      'incorrectFeedbackHold',
      'reducedIncorrectFeedbackHold',
      'timingFreezeHold',
      'reducedTimingFreezeHold',
      'gradeFlash',
      'reducedGradeFlash',
      'failBeat',
      'reducedFailBeat',
      'shakeOnce',
      'reducedShakeOnce',
      'shakeGap',
      'reducedShakeGap',
      'shakeResolve',
      'reducedShakeResolve',
      'shakeOpen',
      'shakeEscapeHold',
    ] as const) {
      expect(typeof encounterTimingMs[key]).toBe('number')
    }
  })

  it('forest partitions National 1..649 with no gaps/dupes', () => {
    const { common, rare, legendary } = biomeEncounterTables.forest

    const nationalRare = rare.filter((id) => id <= NATIONAL_DEX_COUNT)
    const megaRare = rare.filter((id) => id > NATIONAL_DEX_COUNT)
    expect(megaRare.sort((a, b) => a - b)).toEqual(MEGA_CATALOG.map((e) => e.id))

    const national = [...common, ...nationalRare, ...legendary]
    expect(national).toHaveLength(NATIONAL_DEX_COUNT)
    expect(new Set(national).size).toBe(NATIONAL_DEX_COUNT)
    expect([...national].sort((a, b) => a - b)).toEqual(
      Array.from({ length: NATIONAL_DEX_COUNT }, (_, i) => i + 1),
    )
  })

  it('preserves Gen 1 rare list exactly', () => {
    const expectedRare = [
      3, 6, 9, 12, 15, 18, 22, 24, 26, 28, 31, 34, 36, 38, 40, 45, 47, 49, 51, 53, 55, 57,
      59, 62, 65, 68, 71, 73, 76, 78, 80, 82, 85, 87, 89, 91, 94, 97, 99, 101, 103, 105,
      106, 107, 110, 112, 113, 115, 117, 119, 121, 122, 123, 124, 125, 126, 127, 128, 130,
      131, 132, 134, 135, 136, 137, 139, 141, 142, 143, 149,
    ]
    expect(NATIONAL_RARE_IDS.filter((id) => id <= 151).sort((a, b) => a - b)).toEqual(
      expectedRare,
    )
  })

  it('legendary list is Gen 1-5 curated set', () => {
    expect([...biomeEncounterTables.forest.legendary].sort((a, b) => a - b)).toEqual(
      [...LEGENDARY_IDS].sort((a, b) => a - b),
    )
  })

  it('keeps national rares complete and disjoint from legendaries', () => {
    expect(GEN2_TO_5_RARE_IDS.length).toBeGreaterThan(0)
    expect(new Set(NATIONAL_RARE_IDS).size).toBe(NATIONAL_RARE_IDS.length)

    const legendary = new Set(LEGENDARY_IDS)
    for (const id of NATIONAL_RARE_IDS) {
      expect(legendary.has(id)).toBe(false)
    }
  })

  it('exports math level digit ranges, pairs, defaults, and settings copy', () => {
    expect(digitRanges).toEqual({
      1: { min: 1, max: 9 },
      2: { min: 10, max: 99 },
      3: { min: 100, max: 999 },
    })
    expect(levelDigitPairs[2]).toEqual([1, 2])
    expect(levelDigitPairs[6]).toEqual([3, 3])
    expect(DEFAULT_MATH_EDUCATION_SETTINGS.operators.addition).toBe(true)
    expect(DEFAULT_MATH_EDUCATION_SETTINGS.levels[2]).toBe(true)
    expect(DEFAULT_MATH_EDUCATION_SETTINGS.levels[1]).toBe(false)
    expect(mathSettingsCopy.levels[2].description).toMatch(
      /one-digit with two-digit/i,
    )
    expect(maxEnumeratePoolSize).toBe(12_000)
  })

  it('exports education adaptive knobs and copy with {boost} placeholder', () => {
    expect(typeof adaptiveWeights.starterWeight).toBe('number')
    expect(typeof adaptiveWeights.missBonus).toBe('number')
    expect(typeof adaptiveWeights.correctPenalty).toBe('number')
    expect(typeof adaptiveWeights.minWeight).toBe('number')
    expect(typeof adaptiveWeights.masteredReviewWeight).toBe('number')
    expect(typeof masteryThreshold.accuracy).toBe('number')
    expect(typeof masteryThreshold.minAttempts).toBe('number')
    expect(feedbackCopy.correct.length).toBeGreaterThan(0)
    expect(feedbackCopy.incorrect.length).toBeGreaterThan(0)
    expect(feedbackCopy.correctSuffix).toContain('{boost}')
    expect(feedbackCopy.correctSuffix).not.toMatch(/\b15\b/)
  })

  it('exports unlock thresholds, daily rewards, and capture modifiers', () => {
    expect(biomeUnlockThresholds.lake).toBe(10)
    expect(biomeUnlockThresholds.mountain).toBe(30)
    expect(typeof dailyRewardAmounts.pokeball).toBe('number')
    expect(typeof dailyRewardAmounts.greatball).toBe('number')
    expect(typeof dailyRewardAmounts.berry).toBe('number')
    expect(typeof captureModifiers).toBe('object')
    expect(captureModifiers).not.toBeNull()
    expect(Object.keys(captureModifiers.timing).sort()).toEqual(
      ['good', 'great', 'miss', 'perfect'].sort(),
    )
  })

  it('exports timingBar period, zones, and sweet-spot config', () => {
    expect(typeof timingBar.periodMs).toBe('number')
    expect(typeof timingBar.reducedMotionScale).toBe('number')
    expect(timingBar.zones.common).toBeDefined()
    expect(timingBar.zones.rare).toBeDefined()
    expect(timingBar.zones.legendary).toBeDefined()
    expect(timingBar.sweetSpotOffsets.length).toBeGreaterThanOrEqual(3)
  })

  it('exports steeper capture rarity bases (common easiest, legendary hardest)', () => {
    expect(captureModifiers.rarity).toEqual({
      common: 0.75,
      rare: 0.25,
      legendary: 0.05,
    })
    expect(captureModifiers.rarity.common).toBeGreaterThan(captureModifiers.rarity.rare)
    expect(captureModifiers.rarity.rare).toBeGreaterThan(
      captureModifiers.rarity.legendary,
    )
  })

  it('exports steeper timingBar zones with common > rare > legendary widths', () => {
    expect(timingBar.zones.common).toEqual({
      perfect: 0.12,
      great: 0.32,
      good: 0.5,
    })
    expect(timingBar.zones.rare).toEqual({
      perfect: 0.04,
      great: 0.15,
      good: 0.26,
    })
    expect(timingBar.zones.legendary).toEqual({
      perfect: 0.02,
      great: 0.08,
      good: 0.14,
    })

    for (const key of ['perfect', 'great', 'good'] as const) {
      expect(timingBar.zones.common[key]).toBeGreaterThan(timingBar.zones.rare[key])
      expect(timingBar.zones.rare[key]).toBeGreaterThan(timingBar.zones.legendary[key])
    }
  })

  it('exports typeColors for Dex chip types and primaryTypeColor helper', () => {
    const dexTypes = [
      'normal',
      'fire',
      'water',
      'electric',
      'grass',
      'ice',
      'fighting',
      'poison',
      'ground',
      'flying',
      'psychic',
      'bug',
      'rock',
      'ghost',
      'dragon',
      'dark',
      'steel',
      'fairy',
    ]
    for (const name of dexTypes) {
      expect(typeColors[name]).toMatch(/^#[0-9A-Fa-f]{6}$/)
    }
    expect(primaryTypeColor(['fire', 'flying'])).toBe(typeColors.fire)
    expect(primaryTypeColor([])).toBe('#787878')
    expect(primaryTypeColor(['unknown'])).toBe('#787878')
  })

  it('exports forest pocket thresholds, habitats, and habitat weights', () => {
    expect(POCKET_NOISE_SCALE).toBe(14)
    expect(pocketThresholds).toEqual({
      wetland: 0.22,
      meadow: 0.45,
      woodland: 0.72,
    })
    expect(pocketHabitatWeights).toEqual({
      match: 5,
      miss: 1,
      meadowNull: 2,
      meadowUrban: 2,
    })
    const ids: PocketId[] = ['woodland', 'meadow', 'wetland', 'canopy']
    for (const id of ids) {
      expect(Array.isArray(pocketHabitats[id])).toBe(true)
      expect(pocketHabitats[id].length).toBeGreaterThan(0)
    }
    expect(pocketHabitats.woodland).toEqual(['forest', 'grassland'])
    expect(pocketHabitats.meadow).toEqual(['grassland'])
    expect(pocketHabitats.wetland).toEqual(['waters-edge'])
    expect(pocketHabitats.canopy).toEqual(['forest', 'rare'])
  })

  it('exports pocket type affinity and a complete prop set per pocket', () => {
    expect(pocketTypeWeights).toEqual({ match: 3, miss: 1 })
    expect(pocketTypes.wetland).toEqual(['water', 'grass'])
    expect(pocketTypes.meadow).toEqual(['bug', 'grass', 'fairy'])
    expect(pocketTypes.woodland).toEqual(['bug', 'grass', 'poison'])
    expect(pocketTypes.canopy).toEqual(['flying', 'bug', 'grass'])
    expect(pocketDecor.wetland).toEqual(['reed', 'lily', 'cattail'])
    expect(pocketDecor.meadow).toEqual([
      'flower-red',
      'flower-blue',
      'flower-white',
    ])
    expect(pocketDecor.woodland).toEqual([
      'stump',
      'mushroom-red',
      'mushroom-brown',
      'fern',
    ])
    expect(pocketDecor.canopy).toEqual(['fern', 'moss-rock'])
    for (const pocket of ['wetland', 'meadow', 'woodland', 'canopy'] as const) {
      expect(decorDensity[pocket]).toBeGreaterThan(0)
      expect(decorDensity[pocket]).toBeLessThan(1)
    }
  })

  it('exports spelling mix, tier probability, hint ratios, and copy', () => {
    expect(spellingMixProbability).toBe(0)
    expect(spellingChallengeProbability).toBe(0.3)
    expect(spellingHintReveal).toEqual({ minRatio: 0.5, maxRatio: 0.5 })
    expect(spellingCopy.prompt.length).toBeGreaterThan(0)
    expect(spellingCopy.loading.length).toBeGreaterThan(0)
    expect(spellingCopy.hint.length).toBeGreaterThan(0)
    expect(spellingCopy.attribution).toContain('{name}')
  })

  it('spelling word bank has 75 well-formed entries with tier depth', () => {
    expect(spellingWords).toHaveLength(75)
    const early = spellingWordsByTier('early')
    const challenge = spellingWordsByTier('challenge')
    expect(early.length).toBeGreaterThanOrEqual(40)
    expect(challenge.length).toBeGreaterThanOrEqual(25)
    expect(early.length + challenge.length).toBe(75)

    const keys = new Set<string>()
    for (const w of spellingWords) {
      expect(w.word).toMatch(/^[a-z]+$/)
      expect(w.factKey).toBe(`spell:${w.word}`)
      expect(w.imageUrl.startsWith('https://images.pexels.com/')).toBe(true)
      expect(w.pexelsUrl.startsWith('https://www.pexels.com/')).toBe(true)
      expect(w.photographer.length).toBeGreaterThan(0)
      expect(keys.has(w.factKey)).toBe(false)
      keys.add(w.factKey)
    }
    expect(allSpellingFactKeys()).toHaveLength(75)
  })

  it('maps table to a dining-table photo (not train suspension 209205)', () => {
    const table = spellingWordByFactKey('spell:table')
    expect(table).toBeDefined()
    expect(table!.pexelsUrl).toBe('https://www.pexels.com/photo/8583931/')
    expect(table!.imageUrl).toContain('/8583931/')
    expect(table!.imageUrl).not.toContain('/209205/')
  })

  it('exports shinyRate and dexSaveDebounceMs for Phase 6 dex (DATA-03)', () => {
    expect(typeof shinyRate).toBe('number')
    expect(shinyRate).toBeGreaterThan(0)
    expect(shinyRate).toBeLessThanOrEqual(1)
    expect(shinyRate).toBe(1 / 50)
    expect(typeof dexSaveDebounceMs).toBe('number')
    expect(dexSaveDebounceMs).toBeGreaterThan(0)
    expect(dexSaveDebounceMs).toBe(800)
  })
})

describe('DATA-03 rate-literal policy', () => {
  it('keeps rate decimals and percent strings out of components and screens', () => {
    const dirs = [join(srcRoot, 'components'), join(srcRoot, 'screens')]
    const rateLiteral =
      /(?<![\w.])(?:0\.45|0\.25|0\.2|0\.08|0\.02|0\.15)(?![\w.])|45%|25%|20%|8%|2%|15%/

    for (const dir of dirs) {
      for (const file of listSourceFiles(dir)) {
        const body = stripCommentLines(readFileSync(file, 'utf8'))
        expect(body, `${file} must not hardcode rate literals`).not.toMatch(rateLiteral)
      }
    }
  })

  it('forbids Math.random( under src/game/', () => {
    const gameDir = join(srcRoot, 'game')
    if (!existsSync(gameDir)) return
    for (const file of listSourceFiles(gameDir)) {
      const body = stripCommentLines(readFileSync(file, 'utf8'))
      expect(body, `${file} must not call Math.random(`).not.toMatch(/Math\.random\s*\(/)
    }
  })
})
