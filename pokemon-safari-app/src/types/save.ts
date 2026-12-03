/** Versioned save envelope — dex, explore, Chosen Team, Wardens, quests, settings. */

import type { QuestionBand } from '@/game/education/questionTypes'
import type { BiomeId, Direction } from '@/types/map'

export type DexEntry = {
  seen: boolean
  firstEncounteredAt: string | null
  firstCapturedAt: string | null
  catchCount: number
  shinyOwned: boolean
}

export type DexData = Record<string, DexEntry>

/** Species caught on each trail; the Warden gate counts one trail at a time. */
export type BiomeSightings = Record<BiomeId, number[]>

export type ExploreSave = {
  x: number
  y: number
  facing: Direction
  /** Current trail; older saves without the field load into the Forest. */
  biome?: BiomeId
}

export type TeamSave = {
  /** Unique caught species ids, in chosen order, max 3. */
  speciesIds: number[]
}

export type WardensSave = {
  defeatedIds: string[]
  master: boolean
}

export type QuestKind = 'catch-type' | 'answer-subject' | 'explore-pocket'

export type QuestProgress = {
  templateId: string
  kind: QuestKind
  target: number
  progress: number
  claimed: boolean
}

export type QuestsSave = {
  active: QuestProgress[]
  completedTemplateIds: string[]
  stamps: string[]
  lurePending: boolean
  boardSeed: number
}

export type EducationSettingsSave = {
  subjects: { science: boolean; world: boolean }
  questionLevel: QuestionBand
}

export type SaveEnvelopeV1 = {
  version: 1
  savedAt: string
  data: {
    dex: DexData
  }
}

export type SaveEnvelopeV2 = {
  version: 2
  savedAt: string
  data: {
    dex: DexData
    explore: ExploreSave
  }
}

export type SaveEnvelopeV3 = {
  version: 3
  savedAt: string
  data: {
    dex: DexData
    explore: ExploreSave
    sightings: BiomeSightings
    team: TeamSave
    wardens: WardensSave
    quests: QuestsSave
    settings: EducationSettingsSave
  }
}

export type SaveEnvelope = SaveEnvelopeV3

export type LoadedSave = SaveEnvelopeV3['data']
