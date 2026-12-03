/**
 * EducationProvider — adaptive math and spelling behind the D-22 seam.
 *
 * Selection and validation stay pure; config comes from data/. Keep free of
 * React, Zustand, and browser globals.
 */

import {
  subjectCopy,
  spellingCopy,
  spellingMixProbability,
} from '@/data/educationConfig'
import { QUESTION_BANK } from '@/data/questions'
import { spellingWordByFactKey } from '@/data/spellingWords'
import type { RarityBand } from '@/types/encounter'
import type { Rng } from '@/utils/rng'
import { selectFact } from './adaptiveLearning'
import { selectBankQuestion } from './bank'
import { validateAnswer } from './answerValidator'
import {
  defaultMathEducationSettings,
  type MathEducationSettings,
} from './mathSettings'
import { selectSpellingFact } from './spellingSelection'
import type {
  AdaptiveStats,
  BankQuestion,
  BankSubject,
  EducationProvider,
  EducationQuestion,
  MathEducationQuestion,
  QuestionBand,
  SpellingEducationQuestion,
  SpellingFactKey,
} from './questionTypes'

const FACT_KEY_PATTERN = /^(\d+)([xdpm])(\d+)$/

type MathFactKey = MathEducationQuestion['factKey']

function parseFactKey(key: string): {
  a: number
  b: number
  category: MathEducationQuestion['category']
} {
  const match = key.match(FACT_KEY_PATTERN)
  if (!match) {
    throw new Error(`parseFactKey: invalid math fact key ${key}`)
  }
  const [, aStr, operator, bStr] = match
  const a = Number(aStr)
  const b = Number(bStr)
  switch (operator) {
    case 'p':
      return { a, b, category: 'addition' }
    case 'm':
      return { a, b, category: 'subtraction' }
    case 'x':
      return { a, b, category: 'multiplication' }
    case 'd':
      return { a, b, category: 'division' }
    default:
      throw new Error(`parseFactKey: unknown operator ${operator}`)
  }
}

function buildMathQuestion(factKey: MathFactKey): MathEducationQuestion {
  const { a, b, category } = parseFactKey(factKey)
  if (category === 'addition') {
    const expected = a + b
    return {
      category: 'addition',
      prompt: `What is ${a} + ${b}?`,
      factKey,
      a,
      b,
      expected,
      recapLine: `${a} + ${b} = ${expected}`,
    }
  }
  if (category === 'subtraction') {
    const expected = a - b
    return {
      category: 'subtraction',
      prompt: `What is ${a} − ${b}?`,
      factKey,
      a,
      b,
      expected,
      recapLine: `${a} − ${b} = ${expected}`,
    }
  }
  if (category === 'division') {
    const expected = a / b
    return {
      category: 'division',
      prompt: `What is ${a} ÷ ${b}?`,
      factKey,
      a,
      b,
      expected,
      recapLine: `${a} ÷ ${b} = ${expected}`,
    }
  }
  const expected = a * b
  return {
    category: 'multiplication',
    prompt: `What is ${a} × ${b}?`,
    factKey,
    a,
    b,
    expected,
    recapLine: `${a} × ${b} = ${expected}`,
  }
}

function buildSpellingQuestion(factKey: SpellingFactKey): SpellingEducationQuestion {
  const entry = spellingWordByFactKey(factKey)
  if (!entry) {
    throw new Error(`buildSpellingQuestion: unknown factKey ${factKey}`)
  }
  const expected = entry.word.toLowerCase()
  return {
    category: 'spelling',
    prompt: spellingCopy.prompt,
    factKey,
    word: entry.word,
    imageUrl: entry.imageUrl,
    photographer: entry.photographer,
    pexelsUrl: entry.pexelsUrl,
    expected,
    recapLine: entry.word,
  }
}

export const mathEducationProvider: EducationProvider = {
  category: 'education',

  nextQuestion(
    rng: Rng,
    stats: AdaptiveStats,
    _rarity: RarityBand,
    excludeFactKey?: string | null,
    mathSettings?: MathEducationSettings,
  ): EducationQuestion {
    const settings = mathSettings ?? defaultMathEducationSettings()
    const factKey = selectFact(rng, stats, excludeFactKey ?? null, settings)
    return buildMathQuestion(factKey as MathFactKey)
  },

  validate(question, raw) {
    return validateAnswer(question, raw)
  },
}

export const spellingEducationProvider: EducationProvider = {
  category: 'spelling',

  nextQuestion(
    rng: Rng,
    stats: AdaptiveStats,
    _rarity: RarityBand,
    excludeFactKey?: string | null,
  ): EducationQuestion {
    const factKey = selectSpellingFact(rng, stats, excludeFactKey ?? null)
    return buildSpellingQuestion(factKey)
  },

  validate(question, raw) {
    return validateAnswer(question, raw)
  },
}

export type NextQuestionOptions = {
  subjects?: { science: boolean; world: boolean }
  questionLevel?: QuestionBand
  spellingEnabled?: boolean
  mathSettings?: MathEducationSettings
  bank?: readonly BankQuestion[]
  /** `bank:` fact keys asked recently; skipped while the band has fresher ones. */
  recentBankFactKeys?: readonly string[]
}

function mathQuestion(
  rng: Rng,
  stats: AdaptiveStats,
  rarity: RarityBand,
  excludeFactKey: string | null,
  mathSettings: MathEducationSettings | undefined,
): EducationQuestion {
  return mathEducationProvider.nextQuestion(
    rng,
    stats,
    rarity,
    excludeFactKey,
    mathSettings,
  )
}

/**
 * Math is always available; Science and World join only when enabled. A bank
 * subject with no usable questions falls back to Math rather than throwing.
 */
export function nextEducationQuestion(
  rng: Rng,
  stats: AdaptiveStats,
  rarity: RarityBand,
  excludeFactKey?: string | null,
  options?: NextQuestionOptions,
): EducationQuestion {
  const spellingEnabled = options?.spellingEnabled ?? false
  const mathSettings = options?.mathSettings
  if (spellingEnabled && rng.next() < spellingMixProbability) {
    return spellingEducationProvider.nextQuestion(rng, stats, rarity, excludeFactKey)
  }

  const enabled: Array<'math' | BankSubject> = ['math']
  if (options?.subjects?.science) enabled.push('science')
  if (options?.subjects?.world) enabled.push('world')
  if (enabled.length === 1) {
    return mathQuestion(rng, stats, rarity, excludeFactKey ?? null, mathSettings)
  }

  const index = Math.min(enabled.length - 1, Math.floor(rng.next() * enabled.length))
  const subject = enabled[index] ?? 'math'
  if (subject === 'math') {
    return mathQuestion(rng, stats, rarity, excludeFactKey ?? null, mathSettings)
  }

  try {
    return selectBankQuestion(
      rng,
      options?.bank ?? QUESTION_BANK,
      subject,
      options?.questionLevel ?? 'sprout',
      excludeFactKey,
      options?.recentBankFactKeys ?? [],
    )
  } catch {
    return mathQuestion(rng, stats, rarity, excludeFactKey ?? null, mathSettings)
  }
}

export { subjectCopy }

/** @deprecated Prefer mathEducationProvider or nextEducationQuestion. */
export const educationProvider = mathEducationProvider

/** @deprecated Prefer mathEducationProvider — kept for any residual imports. */
export const multiplicationProvider = mathEducationProvider
