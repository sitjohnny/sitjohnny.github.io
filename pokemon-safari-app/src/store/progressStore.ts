import { create } from 'zustand'
import type { PocketId } from '@/data/pocketConfig'
import { questTemplateById } from '@/data/questTemplates'
import { WARDENS } from '@/data/wardens'
import { replaceQuest } from '@/game/quests'
import { recordSighting as recordSightingPure } from '@/game/sightings'
import { getPokemon } from '@/services/pokeapi/cache'
import { loadSave } from '@/services/save'
import { flushSaveNow, scheduleSaveFlush } from '@/services/saveFlush'
import { useDexStore } from '@/store/dexStore'
import type {
  BiomeSightings,
  EducationSettingsSave,
  QuestsSave,
  TeamSave,
  WardensSave,
} from '@/types/save'
import type { BiomeId } from '@/types/map'

type ProgressState = {
  team: TeamSave
  wardens: WardensSave
  /** Distinct species caught on each trail; drives the Trail Button cap. */
  sightings: BiomeSightings
  quests: QuestsSave
  settings: EducationSettingsSave
  setTeam: (speciesIds: number[]) => void
  recordWardenWin: (wardenId: string) => void
  recordSighting: (biome: BiomeId, speciesId: number) => void
  progressCatch: (speciesId: number) => void
  progressAnswer: (subject: 'math' | 'science' | 'world', correct: boolean) => void
  progressPocket: (pocket: PocketId) => void
  claimQuest: (templateId: string) => void
  consumeLure: () => void
  setSettings: (next: EducationSettingsSave) => void
  flushNow: () => void
}

function disabledSubject(
  settings: EducationSettingsSave,
  subject: string | undefined,
): boolean {
  return (
    (subject === 'science' && !settings.subjects.science) ||
    (subject === 'world' && !settings.subjects.world)
  )
}

function progressMatching(
  active: QuestsSave['active'],
  predicate: (templateId: string) => boolean,
  increment = 1,
): QuestsSave['active'] {
  return active.map((quest) => {
    if (!predicate(quest.templateId)) return quest
    return {
      ...quest,
      progress: Math.min(quest.target, quest.progress + increment),
    }
  })
}

const initial = loadSave()

export const useProgressStore = create<ProgressState>((set, get) => ({
  team: initial.team,
  wardens: initial.wardens,
  sightings: initial.sightings,
  quests: initial.quests,
  settings: initial.settings,

  setTeam: (speciesIds) => {
    const unique: number[] = []
    const dex = useDexStore.getState().dex
    for (const id of speciesIds) {
      if (!Number.isInteger(id) || unique.includes(id)) continue
      try {
        getPokemon(id)
      } catch {
        continue
      }
      if (dex[String(id)]?.firstCapturedAt == null) continue
      unique.push(id)
      if (unique.length === 3) break
    }
    set({ team: { speciesIds: unique } })
    scheduleSaveFlush()
  },

  recordWardenWin: (wardenId) => {
    const { wardens } = get()
    if (wardens.defeatedIds.includes(wardenId)) return
    if (!WARDENS.some((warden) => warden.id === wardenId)) return
    const defeatedIds = [...wardens.defeatedIds, wardenId]
    set({
      wardens: {
        defeatedIds,
        master: WARDENS.every((warden) => defeatedIds.includes(warden.id)),
      },
      quests: { ...get().quests, lurePending: true },
    })
    scheduleSaveFlush()
  },

  recordSighting: (biome, speciesId) => {
    const prev = get().sightings
    const next = recordSightingPure(prev, biome, speciesId)
    if (next === prev) return
    set({ sightings: next })
    scheduleSaveFlush()
  },

  progressCatch: (speciesId) => {
    let types: string[] = []
    try {
      types = getPokemon(speciesId).types
    } catch {
      return
    }
    set((state) => ({
      quests: {
        ...state.quests,
        active: progressMatching(
          state.quests.active,
          (templateId) => {
            const template = questTemplateById(templateId)
            return (
              template?.kind === 'catch-type' &&
              template.params.type !== undefined &&
              types.includes(template.params.type)
            )
          },
        ),
      },
    }))
    scheduleSaveFlush()
  },

  progressAnswer: (subject, correct) => {
    if (!correct) return
    set((state) => ({
      quests: {
        ...state.quests,
        active: progressMatching(
          state.quests.active,
          (templateId) => {
            const template = questTemplateById(templateId)
            return (
              template?.kind === 'answer-subject' &&
              template.params.subject === subject &&
              !disabledSubject(state.settings, template.params.subject)
            )
          },
        ),
      },
    }))
    scheduleSaveFlush()
  },

  progressPocket: (pocket) => {
    set((state) => ({
      quests: {
        ...state.quests,
        active: progressMatching(
          state.quests.active,
          (templateId) =>
            questTemplateById(templateId)?.params.pocket === pocket,
        ),
      },
    }))
    scheduleSaveFlush()
  },

  claimQuest: (templateId) => {
    const state = get()
    const quest = state.quests.active.find((entry) => entry.templateId === templateId)
    if (!quest || quest.progress < quest.target) return
    const template = questTemplateById(templateId)
    if (!template) return
    const active = replaceQuest(
      state.quests.active,
      templateId,
      [...state.quests.completedTemplateIds, templateId],
      state.settings,
      state.quests.boardSeed,
    )
    set({
      quests: {
        ...state.quests,
        active,
        completedTemplateIds: [
          ...new Set([...state.quests.completedTemplateIds, templateId]),
        ],
        stamps: [...new Set([...state.quests.stamps, template.reward.stamp])],
        lurePending: state.quests.lurePending || template.reward.lure,
      },
    })
    scheduleSaveFlush()
  },

  consumeLure: () => {
    if (!get().quests.lurePending) return
    set({ quests: { ...get().quests, lurePending: false } })
    scheduleSaveFlush()
  },

  setSettings: (next) => {
    set((state) => {
      let active = state.quests.active
      for (const quest of [...active]) {
        const template = questTemplateById(quest.templateId)
        if (template?.kind !== 'answer-subject') continue
        if (!disabledSubject(next, template.params.subject)) continue
        active = replaceQuest(
          active,
          quest.templateId,
          state.quests.completedTemplateIds,
          next,
          state.quests.boardSeed,
        )
      }
      return { settings: next, quests: { ...state.quests, active } }
    })
    scheduleSaveFlush()
  },

  flushNow: () => flushSaveNow(),
}))

/** Test-only: rehydrate from SAVE_KEY and drop any in-memory progress. */
export function resetProgressStoreForTests(): void {
  const data = loadSave()
  useProgressStore.setState({
    team: data.team,
    wardens: data.wardens,
    sightings: data.sightings,
    quests: data.quests,
    settings: data.settings,
  })
}
