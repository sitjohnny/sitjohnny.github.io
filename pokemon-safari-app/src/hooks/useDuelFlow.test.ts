import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { duelConfig } from '@/data/duelConfig'
import { useDuelFlow } from '@/hooks/useDuelFlow'
import type { EducationQuestion } from '@/game/education/questionTypes'
import { hydrateFromStorage, resetCacheMemoryForTests } from '@/services/pokeapi/cache'
import { SAVE_KEY } from '@/services/pokeapi/keys'
import { clearSave } from '@/services/save'
import { useDuelStore } from '@/store/duelStore'
import { resetProgressStoreForTests, useProgressStore } from '@/store/progressStore'
import {
  clearPokeCacheKey,
  makeFullRosterDtos,
  makePokemonDto,
  seedPokeCache,
} from '@/test/pokeapi-test-helpers'

const TYPES: Record<number, string[]> = {
  1: ['grass'],
  2: ['fire'],
  3: ['water'],
  4: ['fire'],
  7: ['water'],
  25: ['electric'],
}

function seedTypedRoster(): void {
  seedPokeCache(
    makeFullRosterDtos().map((pokemon) =>
      TYPES[pokemon.id]
        ? makePokemonDto(pokemon.id, { types: TYPES[pokemon.id] })
        : pokemon,
    ),
  )
  hydrateFromStorage()
}

function correctRaw(question: EducationQuestion): string {
  if (question.category === 'science' || question.category === 'world') {
    return String(question.correctOption)
  }
  if (question.category === 'spelling') return question.word
  return String(question.expected)
}

function wrongRaw(question: EducationQuestion): string {
  if (question.category === 'science' || question.category === 'world') {
    return String((question.correctOption + 1) % 3)
  }
  if (question.category === 'spelling') return `${question.word}x`
  return String(question.expected + 1)
}

function renderFlow() {
  return renderHook(() => useDuelFlow())
}

function advanceFeedback() {
  act(() => {
    vi.advanceTimersByTime(duelConfig.feedbackHoldMs)
  })
}

function advanceAttack() {
  act(() => {
    vi.advanceTimersByTime(duelConfig.attackHoldMs)
  })
}

function advanceWrongFeedback() {
  act(() => {
    vi.advanceTimersByTime(duelConfig.incorrectFeedbackHoldMs)
  })
}

beforeEach(() => {
  cleanup()
  vi.useRealTimers()
  clearSave()
  localStorage.removeItem(SAVE_KEY)
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  seedTypedRoster()
  useDuelStore.getState().close()
  resetProgressStoreForTests()
  useProgressStore.setState({ team: { speciesIds: [4, 7, 25] } })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  useDuelStore.getState().close()
  clearSave()
  localStorage.removeItem(SAVE_KEY)
  clearPokeCacheKey()
  resetCacheMemoryForTests()
  resetProgressStoreForTests()
})

describe('useDuelFlow pre-duel', () => {
  it('starts at the intro and requires exactly three chosen members', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    expect(useDuelStore.getState().stage).toBe('intro')

    act(() => result.current.begin())
    expect(useDuelStore.getState().stage).toBe('choose')

    useDuelStore.getState().close()
    useProgressStore.setState({ team: { speciesIds: [4, 7] } })
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    expect(useDuelStore.getState().stage).toBe('intro')
  })

  it('uses the Chosen Team as edited after the pre-duel opened', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    expect(useDuelStore.getState().team).toEqual([4, 7, 25])

    act(() => {
      useProgressStore.setState({ team: { speciesIds: [7, 25, 4] } })
    })
    act(() => result.current.begin())

    expect(useDuelStore.getState().team).toEqual([7, 25, 4])
    expect(useDuelStore.getState().stage).toBe('choose')
  })
})

describe('useDuelFlow turn resolution', () => {
  it('lets any chosen member answer, applies real type damage, and advances the Warden team', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    expect(useDuelStore.getState().wardenIndex).toBe(0)
    expect(useDuelStore.getState().wardenHearts).toBe(1)

    act(() => result.current.chooseMember(0))
    expect(useDuelStore.getState().stage).toBe('question')
    expect(useDuelStore.getState().question).not.toBeNull()

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(correctRaw(useDuelStore.getState().question!)))

    const answered = useDuelStore.getState()
    expect(answered.stage).toBe('feedback')
    expect(answered.feedback?.ok).toBe(true)
    expect(answered.attack).toMatchObject({ multiplier: 2, tier: 'super', damage: 2 })
    expect(answered.wardenHearts).toBe(0)

    advanceFeedback()
    expect(useDuelStore.getState().stage).toBe('attack')

    advanceAttack()
    expect(useDuelStore.getState()).toMatchObject({
      stage: 'choose',
      wardenIndex: 1,
      wardenHearts: 2,
      playerHearts: 3,
    })
  })

  it('uses a different chosen member and still advances sequentially', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())

    act(() => result.current.chooseMember(1))
    vi.useFakeTimers()
    act(() => result.current.submitAnswer(correctRaw(useDuelStore.getState().question!)))
    expect(useDuelStore.getState().attack).toMatchObject({
      multiplier: 0.5,
      tier: 'resist',
      damage: 1,
    })

    advanceFeedback()
    advanceAttack()
    expect(useDuelStore.getState()).toMatchObject({
      stage: 'choose',
      wardenIndex: 1,
      wardenHearts: 2,
    })
  })

  it('costs one shared player heart on a wrong answer, never Warden hearts', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => result.current.chooseMember(0))

    vi.useFakeTimers()
    act(() => {
      useDuelStore.setState({ playerHearts: 2 })
    })
    act(() => result.current.submitAnswer(wrongRaw(useDuelStore.getState().question!)))

    expect(useDuelStore.getState()).toMatchObject({
      stage: 'feedback',
      playerHearts: 1,
      wardenHearts: 1,
      wardenIndex: 0,
    })
    advanceWrongFeedback()
    expect(useDuelStore.getState().stage).toBe('choose')
    expect(useDuelStore.getState().playerHearts).toBe(1)
  })

  it('reaches a loss at zero hearts without recording the badge', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => result.current.chooseMember(0))
    act(() => {
      useDuelStore.setState({ playerHearts: 1 })
    })

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(wrongRaw(useDuelStore.getState().question!)))
    advanceWrongFeedback()

    expect(useDuelStore.getState().stage).toBe('result')
    expect(useDuelStore.getState().result).toBe('lose')
    expect(useProgressStore.getState().wardens.defeatedIds).toEqual([])
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
  })
})

describe('useDuelFlow Field Quest progress', () => {
  it('counts a correct duel answer toward an active Math quest and not a wrong one', () => {
    const { result } = renderFlow()
    act(() => {
      useProgressStore.setState((state) => ({
        quests: {
          ...state.quests,
          active: [
            {
              templateId: 'answer-math',
              kind: 'answer-subject',
              target: 10,
              progress: 0,
              claimed: false,
            },
          ],
        },
      }))
    })
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => result.current.chooseMember(0))

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(correctRaw(useDuelStore.getState().question!)))
    advanceFeedback()
    expect(useProgressStore.getState().quests.active[0]?.progress).toBe(1)

    act(() => {
      vi.clearAllTimers()
      useDuelStore.setState({ stage: 'choose' })
    })
    act(() => result.current.chooseMember(0))
    act(() => result.current.submitAnswer(wrongRaw(useDuelStore.getState().question!)))
    advanceWrongFeedback()
    expect(useProgressStore.getState().quests.active[0]?.progress).toBe(1)
  })
})

describe('useDuelFlow rewards and exit paths', () => {
  it('records the final knockout once and sets the pending Lure', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())

    // Final ace, one heart left: a correct answer ends the duel.
    act(() => {
      useDuelStore.setState({ wardenIndex: 2, wardenHearts: 1, playerHearts: 3 })
    })
    act(() => result.current.chooseMember(0))

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(correctRaw(useDuelStore.getState().question!)))
    advanceFeedback()
    advanceAttack()

    expect(useDuelStore.getState()).toMatchObject({ stage: 'result', result: 'win' })
    expect(useProgressStore.getState().wardens).toEqual({
      defeatedIds: ['forest-warden'],
      master: false,
    })
    expect(useProgressStore.getState().quests.lurePending).toBe(true)
  })

  it('does not duplicate the badge or re-arm a consumed Lure on a rematch', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => {
      useDuelStore.setState({ wardenIndex: 2, wardenHearts: 1, playerHearts: 3 })
    })
    act(() => result.current.chooseMember(0))

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(correctRaw(useDuelStore.getState().question!)))
    advanceFeedback()
    advanceAttack()
    expect(useDuelStore.getState().result).toBe('win')

    act(() => result.current.close())
    act(() => {
      useProgressStore.setState((state) => ({
        quests: { ...state.quests, lurePending: false },
      }))
    })
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => {
      useDuelStore.setState({ wardenIndex: 2, wardenHearts: 1, playerHearts: 3 })
    })
    act(() => result.current.chooseMember(0))

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(correctRaw(useDuelStore.getState().question!)))
    advanceFeedback()
    advanceAttack()

    expect(useDuelStore.getState().result).toBe('win')
    expect(useProgressStore.getState().wardens.defeatedIds).toEqual(['forest-warden'])
    expect(useProgressStore.getState().quests.lurePending).toBe(false)
  })

  it('retries a loss at the intro without changing the save', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => result.current.chooseMember(0))
    act(() => {
      useDuelStore.setState({ playerHearts: 1 })
    })

    vi.useFakeTimers()
    act(() => result.current.submitAnswer(wrongRaw(useDuelStore.getState().question!)))
    advanceWrongFeedback()
    expect(useDuelStore.getState().result).toBe('lose')

    const saveBeforeRetry = localStorage.getItem(SAVE_KEY)
    act(() => result.current.retry())

    expect(useDuelStore.getState()).toMatchObject({
      stage: 'intro',
      result: null,
      wardenId: 'forest-warden',
    })
    expect(localStorage.getItem(SAVE_KEY)).toBe(saveBeforeRetry)
    expect(useProgressStore.getState().wardens.defeatedIds).toEqual([])
  })

  it('leave closes the duel', () => {
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.leave())
    expect(useDuelStore.getState().stage).toBe('idle')
  })

  it('fails to the error stage when the selected member is absent from cache', () => {
    useProgressStore.setState({ team: { speciesIds: [9999, 7, 25] } })
    const { result } = renderFlow()
    act(() => result.current.start('forest-warden'))
    act(() => result.current.begin())
    act(() => result.current.chooseMember(0))

    expect(useDuelStore.getState().stage).toBe('error')
  })
})
