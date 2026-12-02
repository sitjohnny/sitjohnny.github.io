import { describe, expect, it } from 'vitest'
import { duelConfig } from '@/data/duelConfig'
import {
  TIER_COPY,
  createSequentialDuel,
  damageFor,
  effectiveness,
  resolveDuelAnswer,
  tierFor,
  type DuelTeamMember,
} from './duel'

const FERN_TEAM: DuelTeamMember[] = [
  { speciesId: 1, hearts: 1 },
  { speciesId: 2, hearts: 2 },
  { speciesId: 3, hearts: 3 },
]

describe('effectiveness', () => {
  it.each([
    ['water', ['fire'], 2],
    ['electric', ['water', 'flying'], 4],
    ['grass', ['fire'], 0.5],
    ['electric', ['ground'], 0],
    ['normal', ['ghost'], 0],
    ['fire', ['water', 'rock'], 0.25],
    ['fighting', ['normal', 'flying'], 1],
  ] as const)('%s vs %j = %s', (attack, defenders, expected) => {
    expect(effectiveness(attack, defenders)).toBe(expected)
  })

  it('multiplies dual-type defenders', () => {
    expect(effectiveness('grass', ['water', 'ground'])).toBe(4)
    expect(effectiveness('ice', ['dragon', 'flying'])).toBe(4)
    expect(effectiveness('fire', ['grass', 'water'])).toBe(1)
  })

  it('defaults to neutral for missing chart entries and empty defenders', () => {
    expect(effectiveness('normal', ['normal'])).toBe(1)
    expect(effectiveness('unknown-type', ['fire'])).toBe(1)
    expect(effectiveness('fire', [])).toBe(1)
  })

  it('is case- and whitespace-insensitive', () => {
    expect(effectiveness(' Water ', [' Fire '])).toBe(2)
  })
})

describe('tier and damage mapping', () => {
  it.each([
    [0, 'immune', 0],
    [0.25, 'resist', 1],
    [0.5, 'resist', 1],
    [1, 'neutral', 1],
    [2, 'super', 2],
    [4, 'super', 2],
  ] as const)('%s → %s / %s damage', (multiplier, tier, damage) => {
    expect(tierFor(multiplier)).toBe(tier)
    expect(damageFor(multiplier)).toBe(damage)
  })

  it('exports the approved tier copy', () => {
    expect(TIER_COPY).toEqual({
      super: 'Super effective!',
      neutral: 'A solid hit!',
      resist: 'Not very effective…',
      immune: 'No effect — try another teammate!',
    })
  })
})

describe('sequential Warden duel', () => {
  it('config uses three shared player hearts', () => {
    expect(duelConfig.playerHearts).toBe(3)
    const state = createSequentialDuel(FERN_TEAM)
    expect(state.playerHearts).toBe(3)
    expect(state.hearts).toEqual([1, 2, 3])
  })

  it('knocks out lead → mid → ace in order without resetting player hearts', () => {
    let state = createSequentialDuel(FERN_TEAM)
    state = resolveDuelAnswer(state, { correct: true, damage: 2 })
    expect(state).toMatchObject({ activeIndex: 1, hearts: [0, 2, 3], playerHearts: 3 })
    state = resolveDuelAnswer(state, { correct: true, damage: 2 })
    expect(state).toMatchObject({ activeIndex: 2, hearts: [0, 0, 3], playerHearts: 3 })
    state = resolveDuelAnswer(state, { correct: true, damage: 2 })
    expect(state).toMatchObject({
      activeIndex: 2,
      hearts: [0, 0, 1],
      playerHearts: 3,
      result: null,
    })
    state = resolveDuelAnswer(state, { correct: true, damage: 1 })
    expect(state.result).toBe('win')
  })

  it('correct answers damage only the active Warden', () => {
    const state = resolveDuelAnswer(createSequentialDuel(FERN_TEAM), {
      correct: true,
      damage: 1,
    })
    expect(state.hearts).toEqual([0, 2, 3])
    expect(state.activeIndex).toBe(1)
  })

  it('wrong answers cost one shared heart and never damage the Warden', () => {
    let state = createSequentialDuel(FERN_TEAM)
    state = resolveDuelAnswer(state, { correct: false, damage: 2 })
    expect(state).toMatchObject({
      playerHearts: 2,
      hearts: [1, 2, 3],
      result: null,
    })
    state = resolveDuelAnswer(state, { correct: false, damage: 2 })
    expect(state.playerHearts).toBe(1)
    state = resolveDuelAnswer(state, { correct: false, damage: 2 })
    expect(state).toMatchObject({ playerHearts: 0, result: 'lose' })
  })

  it('an immune correct answer deals no damage and does not win', () => {
    const state = resolveDuelAnswer(createSequentialDuel(FERN_TEAM), {
      correct: true,
      damage: 0,
    })
    expect(state.hearts).toEqual([1, 2, 3])
    expect(state.result).toBeNull()
  })

  it('wins when all three Wardens are down, even at one player heart', () => {
    let state = createSequentialDuel(FERN_TEAM)
    state = resolveDuelAnswer(state, { correct: false, damage: 1 })
    state = resolveDuelAnswer(state, { correct: false, damage: 1 })
    state = resolveDuelAnswer(state, { correct: true, damage: 1 })
    state = resolveDuelAnswer(state, { correct: true, damage: 2 })
    state = resolveDuelAnswer(state, { correct: true, damage: 3 })
    expect(state.playerHearts).toBe(1)
    expect(state.result).toBe('win')
  })

  it('has no tie or sudden-death path', () => {
    let state = createSequentialDuel(FERN_TEAM)
    for (let index = 0; index < 40; index += 1) {
      state = resolveDuelAnswer(state, {
        correct: index % 2 === 0,
        damage: 1,
      })
      if (state.result !== null) break
    }
    expect(state.result === 'win' || state.result === 'lose').toBe(true)
  })

  it('ignores answers after a terminal result', () => {
    const lost = resolveDuelAnswer(createSequentialDuel(FERN_TEAM, 1), {
      correct: false,
      damage: 1,
    })
    expect(resolveDuelAnswer(lost, { correct: true, damage: 2 })).toEqual(lost)
  })
})
