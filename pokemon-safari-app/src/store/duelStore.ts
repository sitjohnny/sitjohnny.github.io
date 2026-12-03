import { create } from 'zustand'
import { duelConfig } from '@/data/duelConfig'
import { WARDENS, wardenById } from '@/data/wardens'
import type { EffectivenessTier } from '@/game/duel'
import type { EducationQuestion } from '@/game/education/questionTypes'
import type { BiomeId } from '@/types/map'

export type DuelStage =
  | 'idle'
  | 'intro'
  | 'choose'
  | 'question'
  | 'feedback'
  | 'attack'
  | 'result'
  | 'reward'
  | 'error'

/** The legendary a won duel hands over, plus the trail that opened with it. */
export type DuelReward = {
  speciesId: number
  openedTrailId: BiomeId | null
}

export type DuelAttack = {
  multiplier: number
  tier: EffectivenessTier
  damage: 0 | 1 | 2
}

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
  attack: DuelAttack | null
  result: 'win' | 'lose' | null
  reward: DuelReward | null
  lastFactKey: string | null
  start: (wardenId: string, team: number[]) => void
  begin: () => void
  choose: (memberIndex: number, question: EducationQuestion) => void
  applyAnswer: (args: {
    feedback: { ok: boolean; message: string }
    attack: DuelAttack | null
  }) => void
  toAttack: () => void
  /** Returns the terminal result when this answer ended the duel. */
  advance: () => 'win' | 'lose' | null
  /** Move from the win result to the legendary card; ignored without a reward. */
  showReward: () => void
  retry: () => void
  fail: () => void
  close: () => void
}

function initialState() {
  return {
    stage: 'idle' as DuelStage,
    wardenId: null as string | null,
    team: [] as number[],
    wardenIndex: 0,
    wardenHearts: 0,
    playerHearts: duelConfig.playerHearts,
    memberIndex: null as number | null,
    question: null as EducationQuestion | null,
    feedback: null as { ok: boolean; message: string } | null,
    attack: null as DuelAttack | null,
    result: null as 'win' | 'lose' | null,
    reward: null as DuelReward | null,
    lastFactKey: null as string | null,
  }
}

export const useDuelStore = create<DuelState>((set, get) => ({
  ...initialState(),

  start: (wardenId, team) => {
    const warden = wardenById(wardenId)
    if (!warden) {
      set({ ...initialState(), stage: 'error' })
      return
    }
    set({
      ...initialState(),
      stage: 'intro',
      wardenId,
      team: [...team],
      wardenHearts: warden.team[0]?.hearts ?? 0,
    })
  },

  begin: () => {
    const state = get()
    const warden = state.wardenId ? wardenById(state.wardenId) : undefined
    if (!warden || state.team.length !== 3) return
    set({
      stage: 'choose',
      wardenIndex: 0,
      wardenHearts: warden.team[0]?.hearts ?? 0,
      playerHearts: duelConfig.playerHearts,
      memberIndex: null,
      question: null,
      feedback: null,
      attack: null,
      result: null,
    })
  },

  choose: (memberIndex, question) =>
    set({
      stage: 'question',
      memberIndex,
      question,
      feedback: null,
      attack: null,
      lastFactKey: question.factKey,
    }),

  applyAnswer: ({ feedback, attack }) =>
    set({ stage: 'feedback', feedback, attack }),

  toAttack: () => set({ stage: 'attack' }),

  advance: () => {
    const state = get()
    if (state.stage === 'result' && state.result) return state.result

    if (state.playerHearts <= 0) {
      set({ stage: 'result', result: 'lose', question: null })
      return 'lose'
    }

    const warden = state.wardenId ? wardenById(state.wardenId) : undefined
    if (!warden) {
      set({ stage: 'error' })
      return null
    }

    if (state.attack && state.wardenHearts <= 0) {
      const nextIndex = state.wardenIndex + 1
      if (nextIndex >= warden.team.length) {
        set({ stage: 'result', result: 'win', question: null })
        return 'win'
      }
      set({
        stage: 'choose',
        wardenIndex: nextIndex,
        wardenHearts: warden.team[nextIndex]?.hearts ?? 0,
        memberIndex: null,
        question: null,
        feedback: null,
        attack: null,
      })
      return null
    }

    if (state.stage === 'attack' || state.stage === 'feedback') {
      set({
        stage: 'choose',
        memberIndex: null,
        question: null,
        feedback: null,
        attack: null,
      })
    }
    return null
  },

  showReward: () => {
    const state = get()
    if (state.stage !== 'result' || !state.reward) return
    set({ stage: 'reward' })
  },

  retry: () => {
    const state = get()
    const warden = state.wardenId ? wardenById(state.wardenId) : undefined
    if (!warden) {
      set({ ...initialState(), stage: 'error' })
      return
    }
    set({
      ...initialState(),
      stage: 'intro',
      wardenId: warden.id,
      team: [...state.team],
      wardenHearts: warden.team[0]?.hearts ?? 0,
    })
  },

  fail: () => set({ stage: 'error' }),

  close: () => set(initialState()),
}))

/** Pause signal shared by the explore loop and input. */
export function isDuelActive(): boolean {
  return useDuelStore.getState().stage !== 'idle'
}

export function activeWarden() {
  const state = useDuelStore.getState()
  if (!state.wardenId) return undefined
  const warden = wardenById(state.wardenId)
  if (!warden) return undefined
  return warden.team[state.wardenIndex]
}

export const DUEL_WARDENS = WARDENS
