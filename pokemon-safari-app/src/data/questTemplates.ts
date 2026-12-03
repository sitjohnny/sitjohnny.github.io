import type { PocketId } from '@/data/pocketConfig'
import type { BankSubject } from '@/game/education/questionTypes'
import type { QuestKind } from '@/types/save'

export type QuestTemplate = {
  id: string
  kind: QuestKind
  title: string
  description: string
  target: number
  params: {
    type?: string
    subject?: BankSubject | 'math'
    pocket?: PocketId
  }
  reward: { stamp: string; lure: boolean }
}

export const QUEST_TEMPLATES: readonly QuestTemplate[] = [
  {
    id: 'catch-water',
    kind: 'catch-type',
    title: 'Water Watch',
    description: 'Catch 3 Water Pokémon in the Forest.',
    target: 3,
    params: { type: 'water' },
    reward: { stamp: 'Water Watcher', lure: true },
  },
  {
    id: 'catch-bug',
    kind: 'catch-type',
    title: 'Bug Scout',
    description: 'Catch 3 Bug Pokémon in the Forest.',
    target: 3,
    params: { type: 'bug' },
    reward: { stamp: 'Bug Scout', lure: true },
  },
  {
    id: 'catch-flying',
    kind: 'catch-type',
    title: 'Sky Spotter',
    description: 'Catch 3 Flying Pokémon in the Forest.',
    target: 3,
    params: { type: 'flying' },
    reward: { stamp: 'Sky Spotter', lure: true },
  },
  {
    id: 'answer-math',
    kind: 'answer-subject',
    title: 'Number Trail',
    description: 'Answer 10 Math questions correctly.',
    target: 10,
    params: { subject: 'math' },
    reward: { stamp: 'Number Trail', lure: true },
  },
  {
    id: 'answer-science',
    kind: 'answer-subject',
    title: 'Field Scientist',
    description: 'Answer 5 Science questions correctly.',
    target: 5,
    params: { subject: 'science' },
    reward: { stamp: 'Field Scientist', lure: true },
  },
  {
    id: 'answer-world',
    kind: 'answer-subject',
    title: 'Trail Guide',
    description: 'Answer 5 World questions correctly.',
    target: 5,
    params: { subject: 'world' },
    reward: { stamp: 'Trail Guide', lure: true },
  },
  {
    id: 'visit-wetland',
    kind: 'explore-pocket',
    title: 'Follow the Reeds',
    description: 'Visit the wetland pocket.',
    target: 1,
    params: { pocket: 'wetland' },
    reward: { stamp: 'Reed Walker', lure: true },
  },
  {
    id: 'visit-meadow',
    kind: 'explore-pocket',
    title: 'Flower Path',
    description: 'Visit the meadow pocket.',
    target: 1,
    params: { pocket: 'meadow' },
    reward: { stamp: 'Flower Finder', lure: true },
  },
  {
    id: 'visit-woodland',
    kind: 'explore-pocket',
    title: 'Old Stumps',
    description: 'Visit the woodland pocket.',
    target: 1,
    params: { pocket: 'woodland' },
    reward: { stamp: 'Stump Stepper', lure: true },
  },
  {
    id: 'visit-canopy',
    kind: 'explore-pocket',
    title: 'Under the Canopy',
    description: 'Visit the canopy pocket.',
    target: 1,
    params: { pocket: 'canopy' },
    reward: { stamp: 'Canopy Walker', lure: true },
  },
]

export function questTemplateById(id: string): QuestTemplate | undefined {
  return QUEST_TEMPLATES.find((template) => template.id === id)
}
