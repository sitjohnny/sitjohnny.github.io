/**
 * Pure Warden Duel rules: type effectiveness, damage tiers, and the sequential
 * Warden team with shared player hearts. No React, Zustand, or browser globals.
 */

import { duelConfig } from '@/data/duelConfig'
import { TYPE_CHART } from '@/data/typeChart'

export type EffectivenessTier = 'super' | 'neutral' | 'resist' | 'immune'

export const TIER_COPY: Record<EffectivenessTier, string> = {
  super: 'Super effective!',
  neutral: 'A solid hit!',
  resist: 'Not very effective…',
  immune: 'No effect — try another teammate!',
}

function normalizeType(type: string): string {
  return type.trim().toLowerCase()
}

/** Multiplies the chart value for every defender type; missing entries are 1×. */
export function effectiveness(
  attack: string,
  defenderTypes: readonly string[],
): number {
  const chart = TYPE_CHART[normalizeType(attack)]
  let multiplier = 1
  for (const defenderType of defenderTypes) {
    const value = chart?.[normalizeType(defenderType)] ?? 1
    multiplier *= value
  }
  return multiplier
}

export function tierFor(multiplier: number): EffectivenessTier {
  if (multiplier === 0) return 'immune'
  if (multiplier > 1) return 'super'
  if (multiplier < 1) return 'resist'
  return 'neutral'
}

export function damageFor(multiplier: number): 0 | 1 | 2 {
  if (multiplier === 0) return 0
  if (multiplier > 1) return 2
  return 1
}

export type DuelTeamMember = {
  speciesId: number
  hearts: number
}

export type SequentialDuelState = {
  /** Remaining hearts per Warden Pokémon, in lead → ace order. */
  hearts: number[]
  activeIndex: number
  playerHearts: number
  result: 'win' | 'lose' | null
}

/** Starts a duel with full Warden hearts and three shared player hearts. */
export function createSequentialDuel(
  team: readonly DuelTeamMember[],
  playerHearts: number = duelConfig.playerHearts,
): SequentialDuelState {
  if (team.length === 0) {
    throw new Error('A Warden duel needs at least one team member')
  }
  return {
    hearts: team.map((member) => Math.max(0, Math.floor(member.hearts))),
    activeIndex: 0,
    playerHearts: Math.max(1, Math.floor(playerHearts)),
    result: null,
  }
}

function allWardensDown(hearts: readonly number[]): boolean {
  return hearts.every((value) => value <= 0)
}

function nextActiveIndex(hearts: readonly number[], from: number): number {
  for (let index = from + 1; index < hearts.length; index += 1) {
    if ((hearts[index] ?? 0) > 0) return index
  }
  return from
}

/**
 * Applies one answer. A correct answer damages only the active Warden and
 * advances through the team on knockout; a wrong answer costs one shared player
 * heart. The first terminal condition wins: no round limit, heart comparison,
 * tie, or sudden death.
 */
export function resolveDuelAnswer(
  state: SequentialDuelState,
  args: { correct: boolean; damage: 0 | 1 | 2 },
): SequentialDuelState {
  if (state.result !== null) return state
  if (state.playerHearts <= 0) return { ...state, result: 'lose' }

  if (!args.correct) {
    const playerHearts = Math.max(0, state.playerHearts - 1)
    return {
      ...state,
      playerHearts,
      result: playerHearts === 0 ? 'lose' : null,
    }
  }

  const hearts = [...state.hearts]
  hearts[state.activeIndex] = Math.max(
    0,
    (hearts[state.activeIndex] ?? 0) - args.damage,
  )
  if (allWardensDown(hearts)) {
    return { ...state, hearts, result: 'win' }
  }
  return {
    ...state,
    hearts,
    activeIndex: nextActiveIndex(hearts, state.activeIndex),
    result: null,
  }
}
