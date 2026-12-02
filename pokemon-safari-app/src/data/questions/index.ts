import type { BankQuestion } from '@/game/education/questionTypes'
import { SCIENCE_QUESTIONS } from './science'
import { WORLD_QUESTIONS } from './world'

export const QUESTION_BANK: readonly BankQuestion[] = [
  ...SCIENCE_QUESTIONS,
  ...WORLD_QUESTIONS,
]
