import { useEffect } from 'react'
import { BIOME_IDS, isBiomeUnlocked } from '@/data/biomes'
import { duelConfig } from '@/data/duelConfig'
import { wardenById } from '@/data/wardens'
import { damageFor, effectiveness, tierFor, TIER_COPY } from '@/game/duel'
import { pickLegendary } from '@/game/legendaryAward'
import {
  loadAdaptiveStats,
  loadRecentBankFactKeys,
  rememberBankFactKey,
} from '@/game/education/adaptiveStore'
import { validateAnswer } from '@/game/education/answerValidator'
import { loadMathEducationSettings } from '@/game/education/mathSettings'
import { nextEducationQuestion } from '@/game/education/questionGenerator'
import type { EducationQuestion } from '@/game/education/questionTypes'
import { getPokemon } from '@/services/pokeapi/cache'
import { useDexStore } from '@/store/dexStore'
import { useDuelStore, type DuelAttack } from '@/store/duelStore'
import { useProgressStore } from '@/store/progressStore'
import type { BiomeId } from '@/types/map'
import { getDefaultRng, type Rng } from '@/utils/rng'
import { prefersReducedMotion } from '@/hooks/useMapCamera'

type DuelFlowApi = {
  start: (wardenId: string) => void
  begin: () => void
  chooseMember: (index: number) => void
  submitAnswer: (raw: string) => void
  close: () => void
  retry: () => void
  leave: () => void
}

const flowRngRef: { current: Rng } = { current: getDefaultRng() }
const timerRef: { current: ReturnType<typeof setTimeout> | null } = { current: null }
let rewardedDuelKey: string | null = null

function clearTimer() {
  if (timerRef.current !== null) {
    clearTimeout(timerRef.current)
    timerRef.current = null
  }
}

function hold(ms: number) {
  clearTimer()
  timerRef.current = setTimeout(() => {
    timerRef.current = null
    const state = useDuelStore.getState()
    if (state.stage === 'feedback') {
      if (state.feedback?.ok && state.attack) {
        state.toAttack()
        hold(
          prefersReducedMotion()
            ? duelConfig.reducedAttackHoldMs
            : duelConfig.attackHoldMs,
        )
      } else {
        const result = state.advance()
        if (result === 'win') rewardWin()
      }
      return
    }
    if (state.stage === 'attack') {
      const result = state.advance()
      if (result === 'win') rewardWin()
    }
  }, ms)
}

/** The trail this win opens, or null when it was already open. */
function openedTrailFor(
  wardenId: string,
  defeatedBefore: readonly string[],
): BiomeId | null {
  const warden = wardenById(wardenId)
  if (!warden) return null
  const next = BIOME_IDS[BIOME_IDS.indexOf(warden.biome) + 1]
  if (!next) return null
  return isBiomeUnlocked(next, defeatedBefore) ? null : next
}

/** Record the legendary catch and return its species id, or null if it cannot load. */
function awardLegendary(): number | null {
  const owned = Object.entries(useDexStore.getState().dex)
    .filter(([, entry]) => entry.firstCapturedAt != null)
    .map(([id]) => Number(id))
  const speciesId = pickLegendary(getDefaultRng(), owned)
  try {
    getPokemon(speciesId)
  } catch {
    return null
  }
  useDexStore.getState().recordCatch({ speciesId, shiny: false })
  return speciesId
}

function rewardWin() {
  const state = useDuelStore.getState()
  if (!state.wardenId) return
  const key = `${state.wardenId}:${state.team.join(',')}`
  if (rewardedDuelKey === key) return
  rewardedDuelKey = key

  const progress = useProgressStore.getState()
  const openedTrailId = openedTrailFor(
    state.wardenId,
    progress.wardens.defeatedIds,
  )
  progress.recordWardenWin(state.wardenId)

  const speciesId = awardLegendary()
  if (speciesId !== null) {
    useDuelStore.setState({ reward: { speciesId, openedTrailId } })
  }
}

/** Bank subjects join the recency window; math and spelling do not. */
function rememberBankQuestion(question: EducationQuestion): void {
  if (question.category === 'science' || question.category === 'world') {
    rememberBankFactKey(question.factKey)
  }
}

function questionFor(memberSpeciesId: number, wardenSpeciesId: number): boolean {
  const state = useDuelStore.getState()
  try {
    getPokemon(memberSpeciesId)
    getPokemon(wardenSpeciesId)
  } catch {
    state.fail()
    return false
  }
  const settings = useProgressStore.getState().settings
  const question = nextEducationQuestion(
    flowRngRef.current,
    loadAdaptiveStats(),
    'rare',
    state.lastFactKey,
    {
      spellingEnabled: false,
      mathSettings: loadMathEducationSettings(),
      subjects: settings.subjects,
      questionLevel: settings.questionLevel,
      recentBankFactKeys: loadRecentBankFactKeys(),
    },
  )
  rememberBankQuestion(question)
  const memberIndex = state.team.indexOf(memberSpeciesId)
  state.choose(memberIndex, question)
  return true
}

function doChooseMember(index: number): void {
  const state = useDuelStore.getState()
  if (state.stage !== 'choose') return
  const memberSpeciesId = state.team[index]
  const warden = state.wardenId ? wardenById(state.wardenId) : undefined
  const active = warden?.team[state.wardenIndex]
  if (!memberSpeciesId || !active) {
    state.fail()
    return
  }
  questionFor(memberSpeciesId, active.speciesId)
}

function doSubmitAnswer(raw: string): void {
  const state = useDuelStore.getState()
  if (state.stage !== 'question' || !state.question || state.memberIndex === null) {
    return
  }
  const result = validateAnswer(state.question, raw)
  if (result.parsed === null) return

  const memberSpeciesId = state.team[state.memberIndex]
  const warden = state.wardenId ? wardenById(state.wardenId) : undefined
  const active = warden?.team[state.wardenIndex]
  if (!memberSpeciesId || !active) {
    state.fail()
    return
  }

  let attack: DuelAttack | null = null
  if (result.ok) {
    try {
      const member = getPokemon(memberSpeciesId)
      const defender = getPokemon(active.speciesId)
      attack = buildAttack(member.types[0] ?? 'normal', defender.types)
    } catch {
      state.fail()
      return
    }
  }

  const feedback = result.ok
    ? {
        ok: true,
        message:
          attack && attack.damage > 0
            ? `${TIER_COPY[attack.tier]} −${attack.damage} heart${attack.damage === 1 ? '' : 's'}`
            : TIER_COPY[attack?.tier ?? 'neutral'],
      }
    : { ok: false, message: 'Not quite — you lost a heart!' }

  if (result.ok && attack) {
    const nextHearts = Math.max(0, state.wardenHearts - attack.damage)
    useDuelStore.setState({
      wardenHearts: nextHearts,
      playerHearts: state.playerHearts,
    })
  } else if (!result.ok) {
    useDuelStore.setState({
      playerHearts: Math.max(0, state.playerHearts - 1),
    })
  }

  useDuelStore.getState().applyAnswer({ feedback, attack })
  const subject =
    state.question.category === 'science' || state.question.category === 'world'
      ? state.question.category
      : 'math'
  useProgressStore.getState().progressAnswer(subject, result.ok)
  hold(
    prefersReducedMotion()
      ? result.ok
        ? duelConfig.reducedFeedbackHoldMs
        : duelConfig.reducedFeedbackHoldMs
      : result.ok
        ? duelConfig.feedbackHoldMs
        : duelConfig.incorrectFeedbackHoldMs,
  )
}

function buildAttack(attackType: string, defenderTypes: string[]) {
  const multiplier = effectiveness(attackType, defenderTypes)
  return {
    multiplier,
    tier: tierFor(multiplier),
    damage: damageFor(multiplier),
  } as const
}

export function startDuel(wardenId: string): void {
  const team = useProgressStore.getState().team.speciesIds
  useDuelStore.getState().start(wardenId, team)
  rewardedDuelKey = null
}

export function useDuelFlow(options: { rng?: Rng } = {}): DuelFlowApi {
  flowRngRef.current = options.rng ?? getDefaultRng()

  useEffect(() => {
    return () => {
      clearTimer()
      useDuelStore.getState().close()
    }
  }, [])

  return {
    start: startDuel,
    begin: () => {
      const state = useDuelStore.getState()
      // The pre-duel builder can change the Chosen Team after startDuel().
      const currentTeam = useProgressStore.getState().team.speciesIds
      if (!state.wardenId || currentTeam.length !== 3) return
      useDuelStore.setState({ team: [...currentTeam] })
      useDuelStore.getState().begin()
    },
    chooseMember: (index) => doChooseMember(index),
    submitAnswer: (raw) => doSubmitAnswer(raw),
    close: () => {
      clearTimer()
      useDuelStore.getState().close()
    },
    retry: () => {
      clearTimer()
      useDuelStore.getState().retry()
    },
    leave: () => {
      clearTimer()
      useDuelStore.getState().close()
    },
  }
}
