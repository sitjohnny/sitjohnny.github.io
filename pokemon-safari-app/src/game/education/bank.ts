import type {
  BankEducationQuestion,
  BankQuestion,
  BankSubject,
  QuestionBand,
} from './questionTypes'
import type { Rng } from '@/utils/rng'

/** Stable 0..2 rotation so a bank authored in one key order still varies A/B/C. */
function optionShift(id: string): number {
  let hash = 0
  for (let index = 0; index < id.length; index += 1) {
    hash = (Math.imul(hash, 31) + id.charCodeAt(index)) >>> 0
  }
  return hash % 3
}

function toEducationQuestion(question: BankQuestion): BankEducationQuestion {
  const shift = optionShift(question.id)
  const options: [string, string, string] = [
    question.options[shift]!,
    question.options[(shift + 1) % 3]!,
    question.options[(shift + 2) % 3]!,
  ]
  const correctOption = ((question.correctOption - shift + 3) % 3) as 0 | 1 | 2
  const expected = options[correctOption]
  return {
    category: question.subject,
    factKey: `bank:${question.id}`,
    prompt: question.prompt,
    subject: question.subject,
    band: question.band,
    topic: question.topic,
    options,
    correctOption,
    expected,
    explanation: question.explanation,
    recapLine: expected,
  }
}

function pickUniform<T>(rng: Rng, values: readonly T[]): T {
  const index = Math.min(
    values.length - 1,
    Math.floor(rng.next() * values.length),
  )
  return values[index]!
}

/**
 * Filters by subject and band, preferring an immediate-repeat-free question.
 * Falls back to the same subject across bands, then throws on an empty bank.
 */
export function selectBankQuestion(
  rng: Rng,
  bank: readonly BankQuestion[],
  subject: BankSubject,
  band: QuestionBand,
  excludeFactKey?: string | null,
): BankEducationQuestion {
  const subjectQuestions = bank.filter((question) => question.subject === subject)
  if (subjectQuestions.length === 0) {
    throw new Error(`selectBankQuestion: empty ${subject} bank`)
  }
  const inBand = subjectQuestions.filter((question) => question.band === band)
  const primary = inBand.length > 0 ? inBand : subjectQuestions
  const withoutRepeat = primary.filter(
    (question) => `bank:${question.id}` !== excludeFactKey,
  )
  const pool = withoutRepeat.length > 0 ? withoutRepeat : primary
  return toEducationQuestion(pickUniform(rng, pool))
}
