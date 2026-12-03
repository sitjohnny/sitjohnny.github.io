import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadSave } from '@/services/save'
import { cancelPendingSaveFlush } from '@/services/saveFlush'
import { SAVE_KEY } from '@/services/pokeapi/keys'
import {
  hydrateFromStorage,
  resetCacheMemoryForTests,
} from '@/services/pokeapi/cache'
import {
  clearPokeCacheKey,
  makeFullRosterDtos,
  makePokemonDto,
  seedPokeCache,
} from '@/test/pokeapi-test-helpers'
import { useDexStore } from '@/store/dexStore'
import {
  resetProgressStoreForTests,
  useProgressStore,
} from '@/store/progressStore'
import type {
  EducationSettingsSave,
  QuestProgress,
  QuestsSave,
} from '@/types/save'

const SETTINGS: EducationSettingsSave = {
  subjects: { science: false, world: false },
  questionLevel: 'sprout',
}

function seedTypedRoster(): void {
  const roster = makeFullRosterDtos().map((pokemon) => {
    if (pokemon.id === 7) {
      return makePokemonDto(7, { name: 'squirtle', types: ['water'] })
    }
    if (pokemon.id === 10) {
      return makePokemonDto(10, { name: 'caterpie', types: ['bug'] })
    }
    if (pokemon.id === 16) {
      return makePokemonDto(16, { name: 'pidgey', types: ['flying'] })
    }
    return pokemon
  })
  seedPokeCache(roster)
  hydrateFromStorage()
}

function quest(
  templateId: string,
  kind: QuestProgress['kind'],
  target: number,
  progress = 0,
): QuestProgress {
  return { templateId, kind, target, progress, claimed: false }
}

function caughtDex(ids: number[]): NonNullable<ReturnType<typeof useDexStore.getState>['dex']> {
  return Object.fromEntries(
    ids.map((id) => [
      String(id),
      {
        seen: true,
        firstEncounteredAt: '2026-01-01T00:00:00.000Z',
        firstCapturedAt: '2026-01-01T00:00:00.000Z',
        catchCount: 1,
        shinyOwned: false,
      },
    ]),
  )
}

function setQuests(
  active: QuestProgress[],
  overrides: Partial<QuestsSave> = {},
): void {
  useProgressStore.setState({
    quests: {
      active,
      completedTemplateIds: [],
      stamps: [],
      lurePending: false,
      boardSeed: 1234,
      ...overrides,
    },
  })
}

beforeEach(() => {
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  seedTypedRoster()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: caughtDex([1, 7, 10, 16]), saveSoftFail: false })
  useProgressStore.setState({ settings: SETTINGS })
})

afterEach(() => {
  cancelPendingSaveFlush()
  resetProgressStoreForTests()
  useDexStore.setState({ dex: {}, saveSoftFail: false })
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  localStorage.removeItem(SAVE_KEY)
})

describe('Chosen Team', () => {
  it('keeps unique cache ids in order and caps the team at three', () => {
    useProgressStore.getState().setTeam([7, 7, 10, 999999, 16, 1])

    expect(useProgressStore.getState().team.speciesIds).toEqual([7, 10, 16])
  })

  it('persists the team through a v3 save flush', () => {
    useProgressStore.getState().setTeam([7, 10])
    useProgressStore.getState().flushNow()

    expect(loadSave().team.speciesIds).toEqual([7, 10])
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!) as { version: number }).toMatchObject({
      version: 3,
    })
  })
})

describe('Warden rewards', () => {
  it('records Fern, sets the Lure, and leaves the Warden set incomplete', () => {
    useProgressStore.getState().recordWardenWin('forest-warden')

    expect(useProgressStore.getState().wardens).toEqual({
      defeatedIds: ['forest-warden'],
      master: false,
    })
    expect(useProgressStore.getState().quests.lurePending).toBe(true)
  })

  it('does not re-add the Warden or re-set a consumed Lure on a rematch', () => {
    const store = useProgressStore.getState()
    store.recordWardenWin('forest-warden')
    store.consumeLure()
    expect(useProgressStore.getState().quests.lurePending).toBe(false)

    useProgressStore.getState().recordWardenWin('forest-warden')

    expect(useProgressStore.getState().wardens.defeatedIds).toEqual([
      'forest-warden',
    ])
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
  })

  it('ignores unknown Warden ids', () => {
    useProgressStore.getState().recordWardenWin('not-a-warden')

    expect(useProgressStore.getState().wardens).toEqual({
      defeatedIds: [],
      master: false,
    })
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
  })

  it('persists the defeat and Lure through a save flush and reload', () => {
    useProgressStore.getState().recordWardenWin('forest-warden')
    useProgressStore.getState().flushNow()

    expect(loadSave().wardens.defeatedIds).toEqual(['forest-warden'])
    expect(loadSave().quests.lurePending).toBe(true)

    resetProgressStoreForTests()
    expect(useProgressStore.getState().wardens).toEqual({
      defeatedIds: ['forest-warden'],
      master: false,
    })
    expect(useProgressStore.getState().quests.lurePending).toBe(true)
  })
})

describe('Trail sightings', () => {
  it('counts a species once per trail and persists each trail separately', () => {
    useProgressStore.getState().recordSighting('forest', 1)
    useProgressStore.getState().recordSighting('forest', 1)
    useProgressStore.getState().recordSighting('lake', 7)

    expect(useProgressStore.getState().sightings).toEqual({
      forest: [1],
      lake: [7],
      mountain: [],
    })

    useProgressStore.getState().flushNow()
    expect(loadSave().sightings).toEqual({ forest: [1], lake: [7], mountain: [] })

    resetProgressStoreForTests()
    expect(useProgressStore.getState().sightings).toEqual({
      forest: [1],
      lake: [7],
      mountain: [],
    })
  })
})

describe('Field Quest progress', () => {
  it('increments a matching catch-type quest and clamps at its target', () => {
    setQuests([
      quest('catch-water', 'catch-type', 3),
      quest('catch-bug', 'catch-type', 3, 2),
    ])

    for (let i = 0; i < 5; i += 1) {
      useProgressStore.getState().progressCatch(7)
    }

    const active = useProgressStore.getState().quests.active
    expect(active.find((entry) => entry.templateId === 'catch-water')?.progress).toBe(3)
    expect(active.find((entry) => entry.templateId === 'catch-bug')?.progress).toBe(2)
  })

  it('only counts correct answers for enabled subjects', () => {
    setQuests([
      quest('answer-math', 'answer-subject', 10),
      quest('answer-science', 'answer-subject', 10),
      quest('answer-world', 'answer-subject', 10),
    ])

    useProgressStore.getState().progressAnswer('math', true)
    useProgressStore.getState().progressAnswer('math', false)
    useProgressStore.getState().progressAnswer('science', true)
    useProgressStore.getState().progressAnswer('world', true)

    let active = useProgressStore.getState().quests.active
    expect(active.find((entry) => entry.templateId === 'answer-math')?.progress).toBe(1)
    expect(active.find((entry) => entry.templateId === 'answer-science')?.progress).toBe(0)
    expect(active.find((entry) => entry.templateId === 'answer-world')?.progress).toBe(0)

    useProgressStore.getState().setSettings({
      ...SETTINGS,
      subjects: { science: true, world: true },
    })
    useProgressStore.getState().progressAnswer('science', true)
    useProgressStore.getState().progressAnswer('world', true)
    active = useProgressStore.getState().quests.active
    expect(active.find((entry) => entry.templateId === 'answer-science')?.progress).toBe(1)
    expect(active.find((entry) => entry.templateId === 'answer-world')?.progress).toBe(1)
  })

  it('increments a matching explore-pocket quest', () => {
    setQuests([
      quest('visit-wetland', 'explore-pocket', 1),
      quest('visit-meadow', 'explore-pocket', 1),
    ])

    useProgressStore.getState().progressPocket('wetland')
    useProgressStore.getState().progressPocket('wetland')

    const active = useProgressStore.getState().quests.active
    expect(active.find((entry) => entry.templateId === 'visit-wetland')?.progress).toBe(1)
    expect(active.find((entry) => entry.templateId === 'visit-meadow')?.progress).toBe(0)
  })
})

describe('Field Quest claims', () => {
  it('does nothing until the quest is complete', () => {
    setQuests([quest('catch-water', 'catch-type', 3, 2)])

    useProgressStore.getState().claimQuest('catch-water')

    expect(useProgressStore.getState().quests.active).toHaveLength(1)
    expect(useProgressStore.getState().quests.stamps).toEqual([])
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
  })

  it('adds a stamp and Lure and replaces the quest with a same-kind template', () => {
    setQuests([
      quest('catch-water', 'catch-type', 3, 3),
      quest('catch-bug', 'catch-type', 3),
      quest('visit-wetland', 'explore-pocket', 1),
    ])

    useProgressStore.getState().claimQuest('catch-water')

    const { active, stamps, completedTemplateIds, lurePending } =
      useProgressStore.getState().quests
    expect(active).toHaveLength(3)
    expect(active.some((entry) => entry.templateId === 'catch-water')).toBe(false)
    expect(active[0]?.kind).toBe('catch-type')
    expect(active[0]?.templateId).toBe('catch-flying')
    expect(new Set(active.map((entry) => entry.templateId)).size).toBe(3)
    expect(stamps).toEqual(['Water Watcher'])
    expect(completedTemplateIds).toEqual(['catch-water'])
    expect(lurePending).toBe(true)
  })

  it('cannot claim the same quest twice after it is replaced', () => {
    setQuests([quest('catch-water', 'catch-type', 3, 3)])

    useProgressStore.getState().claimQuest('catch-water')
    useProgressStore.getState().claimQuest('catch-water')

    expect(useProgressStore.getState().quests.stamps).toEqual(['Water Watcher'])
    expect(
      useProgressStore
        .getState()
        .quests.active.filter((entry) => entry.templateId === 'catch-water'),
    ).toHaveLength(0)
  })

  it('persists the replacement, stamp, and Lure through a save flush', () => {
    setQuests(
      [
        quest('catch-water', 'catch-type', 3, 3),
        quest('catch-bug', 'catch-type', 3),
        quest('visit-wetland', 'explore-pocket', 1),
      ],
      { boardSeed: 99 },
    )

    useProgressStore.getState().claimQuest('catch-water')
    useProgressStore.getState().flushNow()

    const saved = loadSave().quests
    expect(saved.stamps).toEqual(['Water Watcher'])
    expect(saved.completedTemplateIds).toEqual(['catch-water'])
    expect(saved.lurePending).toBe(true)
    expect(saved.active).toHaveLength(3)
    expect(saved.active.some((entry) => entry.templateId === 'catch-water')).toBe(false)
  })
})

describe('settings filtering', () => {
  it('replaces an active Science answer quest when Science is disabled', () => {
    useProgressStore.setState({
      settings: { ...SETTINGS, subjects: { science: true, world: false } },
    })
    setQuests([
      quest('answer-science', 'answer-subject', 5, 2),
      quest('catch-water', 'catch-type', 3),
      quest('visit-meadow', 'explore-pocket', 1),
    ])

    useProgressStore.getState().setSettings(SETTINGS)

    const active = useProgressStore.getState().quests.active
    expect(active).toHaveLength(3)
    expect(active.some((entry) => entry.templateId === 'answer-science')).toBe(false)
    expect(active.find((entry) => entry.kind === 'answer-subject')?.templateId).toBe(
      'answer-math',
    )
    expect(useProgressStore.getState().settings).toEqual(SETTINGS)
  })
})

describe('Lure', () => {
  it('consumes a pending Lure exactly once', () => {
    setQuests([], { lurePending: true })

    useProgressStore.getState().consumeLure()
    expect(useProgressStore.getState().quests.lurePending).toBe(false)

    useProgressStore.getState().consumeLure()
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
  })
})
