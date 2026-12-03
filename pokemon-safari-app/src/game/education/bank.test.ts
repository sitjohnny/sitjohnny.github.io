import { describe, expect, it } from 'vitest'
import { QUESTION_BANK } from '@/data/questions'
import { SCIENCE_QUESTIONS } from '@/data/questions/science'
import { WORLD_QUESTIONS } from '@/data/questions/world'
import { selectBankQuestion } from '@/game/education/bank'
import type { BankQuestion } from '@/game/education/questionTypes'

const BANDS = ['sprout', 'explorer'] as const
const SUBJECTS = ['science', 'world'] as const

function questionFor(
  subject: 'science' | 'world',
  band: 'sprout' | 'explorer',
  index = 0,
): BankQuestion {
  return QUESTION_BANK.filter(
    (question) => question.subject === subject && question.band === band,
  )[index]!
}

describe('Science and World question bank', () => {
  it('has 240 questions with 60 in each subject and band', () => {
    expect(QUESTION_BANK).toHaveLength(240)
    expect(SCIENCE_QUESTIONS).toHaveLength(120)
    expect(WORLD_QUESTIONS).toHaveLength(120)
    for (const subject of SUBJECTS) {
      for (const band of BANDS) {
        expect(
          QUESTION_BANK.filter(
            (question) => question.subject === subject && question.band === band,
          ),
          `${subject} ${band}`,
        ).toHaveLength(60)
      }
    }
  })

  it('uses unique, predictable ids', () => {
    const ids = QUESTION_BANK.map((question) => question.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const subject of SUBJECTS) {
      for (const band of BANDS) {
        const prefix = subject === 'science' ? 'sci' : 'world'
        for (let i = 1; i <= 60; i += 1) {
          expect(ids).toContain(
            `${prefix}-${band}-${String(i).padStart(3, '0')}`,
          )
        }
      }
    }
  })

  it('has three plausible options, one valid correct index, and an explanation', () => {
    for (const question of QUESTION_BANK) {
      expect(question.options, question.id).toHaveLength(3)
      expect(new Set(question.options).size, question.id).toBe(3)
      for (const option of question.options) {
        expect(option.trim().length, question.id).toBeGreaterThan(0)
      }
      expect([0, 1, 2], question.id).toContain(question.correctOption)
      expect(question.prompt.trim().length, question.id).toBeGreaterThan(0)
      expect(question.explanation.trim().length, question.id).toBeGreaterThan(0)
      expect(question.topic.trim().length, question.id).toBeGreaterThan(0)
    }
  })
})

describe('selectBankQuestion', () => {
  it('selects the requested subject and band', () => {
    const question = selectBankQuestion(
      { next: () => 0 },
      QUESTION_BANK,
      'science',
      'sprout',
    )
    expect(question.subject).toBe('science')
    expect(question.band).toBe('sprout')
    expect(question.factKey).toBe('bank:sci-sprout-001')
  })

  it('excludes an immediate repeat when another question is available', () => {
    const excluded = questionFor('world', 'explorer', 0)
    const question = selectBankQuestion(
      { next: () => 0 },
      QUESTION_BANK,
      'world',
      'explorer',
      `bank:${excluded.id}`,
    )
    expect(question.factKey).not.toBe(`bank:${excluded.id}`)
  })

  it('skips every fact key in the recent window', () => {
    const band = QUESTION_BANK.filter(
      (question) => question.subject === 'science' && question.band === 'sprout',
    )
    const recent = band.slice(0, band.length - 1).map((question) => `bank:${question.id}`)
    const question = selectBankQuestion(
      { next: () => 0 },
      QUESTION_BANK,
      'science',
      'sprout',
      null,
      recent,
    )
    expect(question.factKey).toBe(`bank:${band[band.length - 1]!.id}`)
  })

  it('still returns a band question when the recent window covers it all', () => {
    const band = QUESTION_BANK.filter(
      (question) => question.subject === 'world' && question.band === 'explorer',
    )
    const recent = band.map((question) => `bank:${question.id}`)
    const question = selectBankQuestion(
      { next: () => 0 },
      QUESTION_BANK,
      'world',
      'explorer',
      null,
      recent,
    )
    expect(question.subject).toBe('world')
    expect(question.band).toBe('explorer')
    expect(recent).toContain(question.factKey)
  })

  it('falls back to the subject across bands when the band is empty', () => {
    const sproutOnly: BankQuestion[] = [
      {
        ...questionFor('science', 'sprout', 0),
        options: ['Roots', 'Leaves', 'Flowers'],
      },
    ]
    const question = selectBankQuestion(
      { next: () => 0 },
      sproutOnly,
      'science',
      'explorer',
    )
    expect(question.band).toBe('sprout')
    expect(question.factKey).toBe(`bank:${sproutOnly[0]!.id}`)
  })

  it('throws when the subject bank is empty', () => {
    expect(() =>
      selectBankQuestion({ next: () => 0 }, [], 'world', 'sprout'),
    ).toThrow(/empty world bank/)
  })

  it('rotates options deterministically and remaps the correct index', () => {
    const source = questionFor('science', 'sprout', 0)
    const first = selectBankQuestion(
      { next: () => 0 },
      [source],
      'science',
      'sprout',
    )
    const second = selectBankQuestion(
      { next: () => 0 },
      [source],
      'science',
      'sprout',
    )

    expect(first.options).toEqual(second.options)
    expect(first.correctOption).toBe(second.correctOption)
    expect(first.options[first.correctOption]).toBe(
      source.options[source.correctOption],
    )
    expect(first.expected).toBe(source.options[source.correctOption])
  })

  it('spreads the rendered correct answer across A, B, and C', () => {
    const counts = [0, 0, 0]
    for (const question of QUESTION_BANK) {
      const rendered = selectBankQuestion(
        { next: () => 0 },
        [question],
        question.subject,
        question.band,
      )
      counts[rendered.correctOption] += 1
    }
    expect(counts.every((count) => count > 0)).toBe(true)
  })
})
