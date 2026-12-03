import { QUEST_TEMPLATES, type QuestTemplate } from '@/data/questTemplates'
import type {
  EducationSettingsSave,
  QuestKind,
  QuestProgress,
} from '@/types/save'
import { createRng, type Rng } from '@/utils/rng'

const KINDS: readonly QuestKind[] = ['catch-type', 'answer-subject', 'explore-pocket']

function isTemplateEnabled(
  template: QuestTemplate,
  settings: EducationSettingsSave,
): boolean {
  if (template.kind !== 'answer-subject') return true
  const subject = template.params.subject
  if (subject === 'math') return true
  if (subject === 'science') return settings.subjects.science
  if (subject === 'world') return settings.subjects.world
  return false
}

function toProgress(template: QuestTemplate): QuestProgress {
  return {
    templateId: template.id,
    kind: template.kind,
    target: template.target,
    progress: 0,
    claimed: false,
  }
}

/**
 * Picks one catch, one answer, and one explore quest where possible, then fills
 * gaps from the remaining enabled templates. Completed templates re-enter the
 * pool only when fewer than three candidates remain.
 */
export function createQuestBoard(
  rng: Rng,
  completedTemplateIds: readonly string[],
  settings: EducationSettingsSave,
): QuestProgress[] {
  const completed = new Set(completedTemplateIds)
  const pick = (templates: readonly QuestTemplate[]): QuestTemplate | null => {
    if (templates.length === 0) return null
    const index = Math.min(
      templates.length - 1,
      Math.floor(rng.next() * templates.length),
    )
    return templates[index] ?? null
  }

  let candidates = QUEST_TEMPLATES.filter(
    (template) => !completed.has(template.id) && isTemplateEnabled(template, settings),
  )
  if (candidates.length < 3) {
    candidates = QUEST_TEMPLATES.filter((template) => isTemplateEnabled(template, settings))
  }

  const chosen: QuestTemplate[] = []
  for (const kind of KINDS) {
    const options = candidates.filter(
      (template) =>
        template.kind === kind &&
        !chosen.some((existing) => existing.id === template.id),
    )
    const template = pick(options)
    if (template) chosen.push(template)
  }

  const remaining = candidates.filter(
    (template) => !chosen.some((existing) => existing.id === template.id),
  )
  while (chosen.length < 3 && remaining.length > 0) {
    const index = Math.min(
      remaining.length - 1,
      Math.floor(rng.next() * remaining.length),
    )
    const [template] = remaining.splice(index, 1)
    if (template) chosen.push(template)
  }

  return chosen.map(toProgress)
}

/** Regenerates a board from its persisted seed. */
export function createQuestBoardFromSeed(
  boardSeed: number,
  completedTemplateIds: readonly string[],
  settings: EducationSettingsSave,
): QuestProgress[] {
  return createQuestBoard(createRng(boardSeed), completedTemplateIds, settings)
}

/** Replaces one claimed quest with a fresh template of the same kind when possible. */
export function replaceQuest(
  active: readonly QuestProgress[],
  claimedTemplateId: string,
  completedTemplateIds: readonly string[],
  settings: EducationSettingsSave,
  boardSeed: number,
): QuestProgress[] {
  const index = active.findIndex((quest) => quest.templateId === claimedTemplateId)
  if (index < 0) return [...active]
  const claimedKind = active[index]?.kind
  const activeOtherIds = new Set(
    active.filter((_, i) => i !== index).map((quest) => quest.templateId),
  )
  const used = new Set([...activeOtherIds, ...completedTemplateIds])
  const enabled = QUEST_TEMPLATES.filter((template) =>
    isTemplateEnabled(template, settings),
  )
  // Prefer an unused same-kind quest, then recycle a completed same-kind quest.
  // Only then fall back to another kind; never leave fewer than three active
  // while any enabled template is not already on the board.
  const pools = [
    enabled.filter((template) => template.kind === claimedKind && !used.has(template.id)),
    enabled.filter(
      (template) =>
        template.kind === claimedKind &&
        !activeOtherIds.has(template.id) &&
        template.id !== claimedTemplateId,
    ),
    enabled.filter(
      (template) => template.kind === claimedKind && !activeOtherIds.has(template.id),
    ),
    enabled.filter((template) => !used.has(template.id)),
    enabled.filter((template) => !activeOtherIds.has(template.id)),
  ]
  const pool = pools.find((candidates) => candidates.length > 0) ?? []
  if (pool.length === 0) {
    return active.filter((_, i) => i !== index)
  }
  const rng = createRng(boardSeed + index + completedTemplateIds.length + 1)
  const picked = pool[Math.min(pool.length - 1, Math.floor(rng.next() * pool.length))]!
  const next = [...active]
  next[index] = toProgress(picked)
  return next
}
