/**
 * Category-agnostic education contracts (D-22 / D-23).
 *
 * Other subject categories implement `EducationProvider` — do not add
 * multiplication-specific fields or logic here. Config knobs live in
 * `@/data/educationConfig`. Keep this module free of React, Zustand, and
 * browser globals.
 */

import type { RarityBand } from '@/types/encounter'
import type { Rng } from '@/utils/rng'
import type { MathEducationSettings } from './mathSettings'

export type SpellingFactKey = `spell:${string}`
export type FactKey =
  | `${number}x${number}`
  | `${number}d${number}`
  | `${number}p${number}`
  | `${number}m${number}`
  | SpellingFactKey

export type FactStat = { correct: number; incorrect: number }

export type AdaptiveStats = Record<string, FactStat>

export type MathEducationQuestion = {
  category: 'addition' | 'subtraction' | 'multiplication' | 'division'
  prompt: string
  factKey:
    | `${number}x${number}`
    | `${number}d${number}`
    | `${number}p${number}`
    | `${number}m${number}`
  a: number
  b: number
  expected: number
  /** Equation shown on the recap, e.g. `7 × 8 = 56` or `48 ÷ 6 = 8`. */
  recapLine: string
}

export type BankSubject = 'science' | 'world'
export type QuestionBand = 'sprout' | 'explorer'

export type BankQuestion = {
  id: string
  subject: BankSubject
  band: QuestionBand
  topic: string
  prompt: string
  options: [string, string, string]
  correctOption: 0 | 1 | 2
  explanation: string
}

export type BankEducationQuestion = {
  category: BankSubject
  factKey: `bank:${string}`
  prompt: string
  subject: BankSubject
  band: QuestionBand
  topic: string
  options: [string, string, string]
  correctOption: 0 | 1 | 2
  expected: string
  explanation: string
  recapLine: string
}

export type SpellingEducationQuestion = {
  category: 'spelling'
  prompt: string
  factKey: SpellingFactKey
  word: string
  imageUrl: string
  photographer: string
  pexelsUrl: string
  expected: string // lowercase target
  recapLine: string // e.g. "elephant"
}

export type EducationQuestion =
  | MathEducationQuestion
  | SpellingEducationQuestion
  | BankEducationQuestion
export type EducationCategory = EducationQuestion['category']

export type MathAnswerResult = {
  ok: boolean
  expected: number
  parsed: number | null
}
export type SpellingAnswerResult = {
  ok: boolean
  expected: string
  parsed: string | null
}
export type BankAnswerResult = {
  ok: boolean
  expected: string
  parsed: string | null
}
export type AnswerResult = MathAnswerResult | SpellingAnswerResult | BankAnswerResult

/** Seam later categories plug into without touching encounter flow (D-22). */
export type EducationProvider = {
  category: string
  nextQuestion: (
    rng: Rng,
    stats: AdaptiveStats,
    rarity: RarityBand,
    excludeFactKey?: string | null,
    mathSettings?: MathEducationSettings,
  ) => EducationQuestion
  validate: (question: EducationQuestion, raw: string) => AnswerResult
}
