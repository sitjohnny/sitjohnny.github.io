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

function factKeyOf(question: BankQuestion): string {
  return `bank:${question.id}`
}

/**
 * Filters by subject and band, skipping the immediate repeat and every key in
 * the recent window so a session rarely meets the same prompt twice.
 *
 * The pools narrow in order: the band with the immediate repeat and the recent
 * window excluded, the band with only the immediate repeat excluded, the same
 * two across the subject's bands, then the untouched band. A window that covers
 * a whole band therefore still returns a question. Throws on an empty bank.
 */
export function selectBankQuestion(
  rng: Rng,
  bank: readonly BankQuestion[],
  subject: BankSubject,
  band: QuestionBand,
  excludeFactKey?: string | null,
  recentFactKeys: readonly string[] = [],
): BankEducationQuestion {
  const subjectQuestions = bank.filter((question) => question.subject === subject)
  if (subjectQuestions.length === 0) {
    throw new Error(`selectBankQuestion: empty ${subject} bank`)
  }
  const inBand = subjectQuestions.filter((question) => question.band === band)
  const primary = inBand.length > 0 ? inBand : subjectQuestions
  const recent = new Set(recentFactKeys)
  const notImmediate = (question: BankQuestion) => factKeyOf(question) !== excludeFactKey
  const notRecent = (question: BankQuestion) => !recent.has(factKeyOf(question))

  const pools: readonly (readonly BankQuestion[])[] = [
    primary.filter((question) => notImmediate(question) && notRecent(question)),
    primary.filter(notImmediate),
    subjectQuestions.filter((question) => notImmediate(question) && notRecent(question)),
    subjectQuestions.filter(notImmediate),
    primary,
    subjectQuestions,
  ]
  const pool = pools.find((candidate) => candidate.length > 0) ?? subjectQuestions
  return toEducationQuestion(pickUniform(rng, pool))
}
