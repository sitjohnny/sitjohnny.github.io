import { EncounterCard } from '@/components/encounter/EncounterCard'
import {
  QuestionBody,
  type QuestionFeedback,
} from '@/components/questions/QuestionBody'
import type { EducationQuestion as EducationQuestionData } from '@/game/education/questionTypes'
import type { PokemonDto } from '@/types/pokemon'

export type EducationFeedback = QuestionFeedback

type EducationQuestionProps = {
  pokemon: PokemonDto
  question: EducationQuestionData
  feedback: EducationFeedback | null
  onSubmit: (raw: string) => void
  shiny?: boolean
  onImageError?: () => void
}

/** Encounter shell around the shared question body. */
export function EducationQuestion({
  pokemon,
  question,
  feedback,
  onSubmit,
  shiny = false,
  onImageError,
}: EducationQuestionProps) {
  return (
    <EncounterCard pokemon={pokemon} shiny={shiny}>
      <QuestionBody
        question={question}
        feedback={feedback}
        onSubmit={onSubmit}
        onImageError={onImageError}
      />
    </EncounterCard>
  )
}
