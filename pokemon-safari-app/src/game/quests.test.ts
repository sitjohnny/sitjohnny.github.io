import { describe, expect, it } from 'vitest'
import { QUEST_TEMPLATES } from '@/data/questTemplates'
import { createQuestBoardFromSeed, replaceQuest } from '@/game/quests'
import type { EducationSettingsSave, QuestProgress } from '@/types/save'

const ALL_SUBJECTS: EducationSettingsSave = {
  subjects: { science: true, world: true },
  questionLevel: 'sprout',
}

const MATH_ONLY: EducationSettingsSave = {
  subjects: { science: false, world: false },
  questionLevel: 'sprout',
}

function progress(
  templateId: string,
  kind: QuestProgress['kind'],
  target: number,
  current = 0,
): QuestProgress {
  return { templateId, kind, target, progress: current, claimed: false }
}

describe('createQuestBoard', () => {
  it('picks one quest per kind with no duplicate templates', () => {
    const board = createQuestBoardFromSeed(42, [], ALL_SUBJECTS)

    expect(board).toHaveLength(3)
    expect(new Set(board.map((quest) => quest.templateId)).size).toBe(3)
    expect(new Set(board.map((quest) => quest.kind))).toEqual(
      new Set(['catch-type', 'answer-subject', 'explore-pocket']),
    )
  })

  it('is deterministic for the same seed and settings', () => {
    const first = createQuestBoardFromSeed(0x51ce5eed, [], ALL_SUBJECTS)
    const second = createQuestBoardFromSeed(0x51ce5eed, [], ALL_SUBJECTS)
    expect(second).toEqual(first)
  })

  it('never puts a disabled Science or World quest on the board', () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const board = createQuestBoardFromSeed(seed, [], MATH_ONLY)
      const answerQuests = board.filter((quest) => quest.kind === 'answer-subject')
      for (const quest of answerQuests) {
        expect(quest.templateId).toBe('answer-math')
      }
    }
  })

  it('includes Science and World answer quests when both subjects are enabled', () => {
    const answerTemplateIds = new Set(
      Array.from({ length: 100 }, (_, seed) =>
        createQuestBoardFromSeed(seed, [], ALL_SUBJECTS).find(
          (quest) => quest.kind === 'answer-subject',
        ),
      )
        .filter((quest): quest is QuestProgress => Boolean(quest))
        .map((quest) => quest.templateId),
    )

    expect(answerTemplateIds).toContain('answer-math')
    expect(answerTemplateIds).toContain('answer-science')
    expect(answerTemplateIds).toContain('answer-world')
  })

  it('excludes completed templates when enough other templates remain', () => {
    const completedCatchIds = QUEST_TEMPLATES.filter(
      (template) => template.kind === 'catch-type',
    ).map((template) => template.id)
    const board = createQuestBoardFromSeed(7, completedCatchIds, ALL_SUBJECTS)

    expect(board).toHaveLength(3)
    expect(board.some((quest) => quest.kind === 'catch-type')).toBe(false)
  })

  it('fills three slots without duplicates even with completed templates', () => {
    for (let seed = 0; seed < 40; seed += 1) {
      const board = createQuestBoardFromSeed(
        seed,
        ['catch-water', 'answer-math', 'visit-wetland'],
        ALL_SUBJECTS,
      )
      expect(board).toHaveLength(3)
      expect(new Set(board.map((quest) => quest.templateId)).size).toBe(3)
    }
  })
})

describe('replaceQuest', () => {
  it('keeps the claimed kind and avoids duplicate and completed templates', () => {
    const active = [
      progress('catch-water', 'catch-type', 3, 3),
      progress('catch-bug', 'catch-type', 3),
      progress('visit-wetland', 'explore-pocket', 1),
    ]

    const next = replaceQuest(
      active,
      'catch-water',
      ['catch-water', 'catch-bug'],
      ALL_SUBJECTS,
      123,
    )

    expect(next).toHaveLength(3)
    expect(next[0]?.kind).toBe('catch-type')
    expect(next[0]?.templateId).toBe('catch-flying')
    expect(new Set(next.map((quest) => quest.templateId)).size).toBe(3)
    expect(next.some((quest) => quest.templateId === 'catch-water')).toBe(false)
  })

  it('is deterministic for the same replacement inputs', () => {
    const active = [progress('catch-water', 'catch-type', 3)]
    const first = replaceQuest(active, 'catch-water', ['catch-water'], ALL_SUBJECTS, 9)
    const second = replaceQuest(active, 'catch-water', ['catch-water'], ALL_SUBJECTS, 9)
    expect(second).toEqual(first)
  })

  it('recycles a completed same-kind quest before falling back to another kind', () => {
    const completed = QUEST_TEMPLATES.filter(
      (template) => template.kind === 'catch-type',
    ).map((template) => template.id)
    const active = [
      progress('catch-water', 'catch-type', 3, 3),
      progress('visit-wetland', 'explore-pocket', 1),
    ]

    const next = replaceQuest(
      active,
      'catch-water',
      completed,
      ALL_SUBJECTS,
      3,
    )

    expect(next).toHaveLength(2)
    expect(next[0]?.kind).toBe('catch-type')
    expect(next[0]?.templateId).not.toBe('catch-water')
    expect(next[0]?.templateId).not.toBe('visit-wetland')
  })

  it('keeps three unique active quests after repeated claims on a Math-only board', () => {
    let active = createQuestBoardFromSeed(5, [], MATH_ONLY)
    const completed: string[] = []

    for (let claim = 0; claim < 25; claim += 1) {
      const claimed = active[0]!
      completed.push(claimed.templateId)
      active = replaceQuest(
        active,
        claimed.templateId,
        completed,
        MATH_ONLY,
        5,
      )

      expect(active).toHaveLength(3)
      expect(new Set(active.map((quest) => quest.templateId)).size).toBe(3)
      expect(active[0]?.kind).toBe(claimed.kind)
      expect(
        active
          .filter((quest) => quest.kind === 'answer-subject')
          .every((quest) => quest.templateId === 'answer-math'),
      ).toBe(true)
    }
  })

  it('returns an unchanged copy for an unknown active template', () => {
    const active = [progress('catch-water', 'catch-type', 3)]
    const next = replaceQuest(active, 'not-on-board', [], ALL_SUBJECTS, 1)
    expect(next).toEqual(active)
    expect(next).not.toBe(active)
  })
})
