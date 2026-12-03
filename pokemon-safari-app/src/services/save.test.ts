import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createQuestBoardFromSeed } from '@/game/quests'
import { WORLD_SPAWN } from '@/data/worldConfig'
import { CACHE_KEY, EDU_STATS_KEY, SAVE_KEY } from '@/services/pokeapi/keys'
import {
  DEFAULT_QUEST_BOARD_SEED,
  clearSave,
  defaultEducationSettings,
  defaultExploreSave,
  defaultLoadedSave,
  defaultQuestsSave,
  loadSave,
  loadSaveWithMeta,
  persistSave,
  resetSaveForTests,
} from '@/services/save'
import type { DexData, ExploreSave, LoadedSave } from '@/types/save'

const SEEDED_CACHE = JSON.stringify({
  version: 1,
  fetchedAt: '2026-01-01T00:00:00.000Z',
  pokemon: [{ id: 1, name: 'bulbasaur' }],
})
const SEEDED_EDU = JSON.stringify({
  version: 1,
  facts: { '7x8': { correct: 1, incorrect: 0 } },
})

const SAMPLE_DEX: DexData = {
  '1': {
    seen: true,
    firstEncounteredAt: '2026-07-26T12:00:00.000Z',
    firstCapturedAt: '2026-07-26T12:05:00.000Z',
    catchCount: 1,
    shinyOwned: false,
  },
  '4': {
    seen: true,
    firstEncounteredAt: '2026-07-26T12:00:00.000Z',
    firstCapturedAt: '2026-07-26T12:05:00.000Z',
    catchCount: 1,
    shinyOwned: true,
  },
}

const SAMPLE_EXPLORE: ExploreSave = { x: 3, y: -2, facing: 'left', biome: 'forest' }

function sampleSave(): LoadedSave {
  return {
    ...defaultLoadedSave(),
    dex: SAMPLE_DEX,
    explore: SAMPLE_EXPLORE,
    team: { speciesIds: [1, 4] },
  }
}

beforeEach(() => {
  localStorage.removeItem(SAVE_KEY)
  localStorage.setItem(CACHE_KEY, SEEDED_CACHE)
  localStorage.setItem(EDU_STATS_KEY, SEEDED_EDU)
  resetSaveForTests()
})

function assertNeighborKeysUntouched() {
  expect(localStorage.getItem(CACHE_KEY)).toBe(SEEDED_CACHE)
  expect(localStorage.getItem(EDU_STATS_KEY)).toBe(SEEDED_EDU)
}

describe('save service v3', () => {
  it('round-trips dex, explore, team, Wardens, quests, and settings as version 3', () => {
    const data = sampleSave()
    expect(persistSave(data)).toBe('ok')
    expect(loadSave()).toEqual(data)
    const envelope = JSON.parse(localStorage.getItem(SAVE_KEY)!) as {
      version: number
      data: LoadedSave
    }
    expect(envelope.version).toBe(3)
    expect(envelope.data.team).toEqual({ speciesIds: [1, 4] })
    expect(envelope.data.quests.active).toHaveLength(3)
    expect(envelope.data.settings).toEqual(defaultEducationSettings())
    expect(envelope.data).not.toHaveProperty('pendingEncounters')
    assertNeighborKeysUntouched()
  })

  it('missing SAVE_KEY returns full defaults without marking recovered', () => {
    expect(loadSaveWithMeta()).toEqual({
      data: defaultLoadedSave(),
      recovered: false,
    })
    assertNeighborKeysUntouched()
  })

  it('empty SAVE_KEY string returns defaults without marking recovered', () => {
    localStorage.setItem(SAVE_KEY, '')
    expect(loadSaveWithMeta()).toEqual({
      data: defaultLoadedSave(),
      recovered: false,
    })
  })

  it('corrupt JSON and unknown versions recover to defaults', () => {
    localStorage.setItem(SAVE_KEY, '{ not json')
    expect(loadSaveWithMeta()).toEqual({
      data: defaultLoadedSave(),
      recovered: true,
    })
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 99,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: { dex: SAMPLE_DEX, explore: SAMPLE_EXPLORE },
      }),
    )
    expect(loadSaveWithMeta().data).toEqual(defaultLoadedSave())
  })

  it('migrates v1: keeps dex and defaults every v3 slice', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: { dex: SAMPLE_DEX },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.recovered).toBe(false)
    expect(result.data).toEqual({
      ...defaultLoadedSave(),
      dex: SAMPLE_DEX,
      explore: defaultExploreSave(),
    })
    expect(persistSave(result.data)).toBe('ok')
    expect(
      (JSON.parse(localStorage.getItem(SAVE_KEY)!) as { version: number }).version,
    ).toBe(3)
    assertNeighborKeysUntouched()
  })

  it('migrates v2: preserves dex and explore and starts new slots at defaults', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 2,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: { dex: SAMPLE_DEX, explore: SAMPLE_EXPLORE },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.recovered).toBe(false)
    expect(result.data).toEqual({
      ...defaultLoadedSave(),
      dex: SAMPLE_DEX,
      explore: SAMPLE_EXPLORE,
    })
    expect(result.data.team).toEqual({ speciesIds: [] })
    expect(result.data.wardens).toEqual({ defeatedIds: [], master: false })
    expect(result.data.settings).toEqual({
      subjects: { science: false, world: false },
      questionLevel: 'sprout',
    })
    persistSave(result.data)
    expect(
      (JSON.parse(localStorage.getItem(SAVE_KEY)!) as { version: number }).version,
    ).toBe(3)
  })

  it('filters team to roster species that are caught, unique, ordered, max 3', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          team: { speciesIds: [4, 4, 1, 9999, 999999, 25, 7, 9] },
        },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.data.team.speciesIds).toEqual([4, 1])
    expect(result.recovered).toBe(true)
  })

  it('drops uncaught team members and records recovery', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          team: { speciesIds: [25, 1, 4] },
        },
      }),
    )
    expect(loadSaveWithMeta().data.team.speciesIds).toEqual([1, 4])
  })

  it('sanitizes Wardens to known unique ids and a boolean master flag', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          wardens: {
            defeatedIds: ['forest-warden', 'forest-warden', 'lake-warden', 3],
            master: 'yes',
          },
        },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.data.wardens).toEqual({
      defeatedIds: ['forest-warden', 'lake-warden'],
      master: false,
    })
    expect(result.recovered).toBe(true)
  })

  it('derives master from defeats and ignores a forged master flag', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          wardens: { defeatedIds: [], master: true },
        },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.data.wardens).toEqual({ defeatedIds: [], master: false })
    expect(result.recovered).toBe(true)
  })

  it('uses the template target for quest progress instead of a forged target', () => {
    const board = defaultQuestsSave().active
    const forgedIndex = board.findIndex((quest) => quest.target > 1)
    const forged = board.map((quest, index) =>
      index === forgedIndex ? { ...quest, target: 1, progress: 1 } : quest,
    )
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: { ...sampleSave(), quests: { ...defaultQuestsSave(), active: forged } },
      }),
    )
    const result = loadSaveWithMeta()
    const templateTarget = result.data.quests.active[forgedIndex]?.target
    expect(templateTarget).toBeGreaterThan(1)
    expect(result.data.quests.active[forgedIndex]?.progress).toBeLessThanOrEqual(
      templateTarget!,
    )
  })

  it('regenerates an invalid quest board from its seed', () => {
    const boardSeed = 4242
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          quests: {
            active: [{ templateId: 'not-real', kind: 'catch-type', target: 3, progress: 0, claimed: false }],
            completedTemplateIds: ['catch-bug', 'bogus'],
            stamps: ['Bug Scout', 'Bug Scout'],
            lurePending: 'yes',
            boardSeed,
          },
        },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.data.quests.active).toEqual(
      createQuestBoardFromSeed(
        boardSeed,
        ['catch-bug'],
        defaultEducationSettings(),
      ),
    )
    expect(result.data.quests.completedTemplateIds).toEqual(['catch-bug'])
    expect(result.data.quests.stamps).toEqual(['Bug Scout'])
    expect(result.data.quests.lurePending).toBe(false)
    expect(result.recovered).toBe(true)
  })

  it('defaults invalid settings and uses them for a fresh board', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          settings: { subjects: { science: 'yes' }, questionLevel: 'college' },
        },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.data.settings).toEqual(defaultEducationSettings())
    expect(result.data.quests.active).toHaveLength(3)
    expect(result.recovered).toBe(true)
  })

  it('persistSave sanitizes invalid explore and team before writing', () => {
    persistSave({
      dex: SAMPLE_DEX,
      explore: { x: 1.5, y: 0, facing: 'north' as ExploreSave['facing'] },
      team: { speciesIds: [4, 4, 1, 2, 25] },
    })
    expect(loadSave()).toEqual({
      ...defaultLoadedSave(),
      dex: SAMPLE_DEX,
      explore: defaultExploreSave(),
      team: { speciesIds: [4, 1] },
    })
    assertNeighborKeysUntouched()
  })

  it('marks recovered when dex entries are dropped but keeps the rest', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          dex: {
            ...SAMPLE_DEX,
            '26': {
              seen: 'yes',
              firstEncounteredAt: null,
              firstCapturedAt: null,
              catchCount: 1,
              shinyOwned: false,
            },
          },
        },
      }),
    )
    const result = loadSaveWithMeta()
    expect(result.data.dex).toEqual(SAMPLE_DEX)
    expect(result.data.explore).toEqual(SAMPLE_EXPLORE)
    expect(result.recovered).toBe(true)
  })

  it('QuotaExceededError returns quota without touching neighbor keys', () => {
    const originalSetItem = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === SAVE_KEY) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      }
      return originalSetItem.call(this, key, value)
    })

    expect(persistSave(sampleSave())).toBe('quota')
    assertNeighborKeysUntouched()
    vi.restoreAllMocks()
  })

  it('clearSave removes only SAVE_KEY', () => {
    persistSave(sampleSave())
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull()
    clearSave()
    expect(localStorage.getItem(SAVE_KEY)).toBeNull()
    assertNeighborKeysUntouched()
  })

  it('round-trips sightings per trail', () => {
    const sightings = { forest: [1, 4], lake: [7], mountain: [] }
    persistSave({ ...sampleSave(), sightings })

    expect(loadSave().sightings).toEqual(sightings)
  })

  it('sanitizes sightings to roster ids once per trail and records recovery', () => {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: {
          ...sampleSave(),
          sightings: { forest: [1, 1, 4, 999999], lake: 'no', mountain: [7], cave: [2] },
        },
      }),
    )
    const result = loadSaveWithMeta()

    expect(result.data.sightings).toEqual({ forest: [1, 4], lake: [], mountain: [7] })
    expect(result.recovered).toBe(true)
  })

  it('starts every trail at zero for a v3 save written before per-trail counts', () => {
    const withoutSightings: Record<string, unknown> = { ...sampleSave() }
    delete withoutSightings.sightings
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: 3,
        savedAt: '2026-07-26T00:00:00.000Z',
        data: withoutSightings,
      }),
    )
    const result = loadSaveWithMeta()

    expect(result.data.dex).toEqual(SAMPLE_DEX)
    expect(result.data.sightings).toEqual({ forest: [], lake: [], mountain: [] })
    expect(result.recovered).toBe(false)
  })

  it('default quest seed is stable and has three distinct quests', () => {
    expect(DEFAULT_QUEST_BOARD_SEED).toBe(defaultQuestsSave().boardSeed)
    const active = defaultQuestsSave().active
    expect(active).toHaveLength(3)
    expect(new Set(active.map((quest) => quest.templateId)).size).toBe(3)
    expect(new Set(active.map((quest) => quest.kind)).size).toBe(3)
  })

  it('default explore points at the world spawn', () => {
    expect(defaultExploreSave()).toEqual({
      x: WORLD_SPAWN.x,
      y: WORLD_SPAWN.y,
      facing: 'down',
      biome: 'forest',
    })
  })
})
