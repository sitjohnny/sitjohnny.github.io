/**
 * Namespaced, versioned localStorage adapter for the player save envelope.
 *
 * This module may read and write `SAVE_KEY` and nothing else — never the poke-cache
 * or edu-stats keys, and never a blanket wipe of all origin storage.
 */

import { BIOME_IDS } from '@/data/biomes'
import { MEGA_CATALOG_BY_ID } from '@/data/megaCatalog'
import { QUEST_TEMPLATES } from '@/data/questTemplates'
import { WARDENS } from '@/data/wardens'
import { WORLD_SPAWN } from '@/data/worldConfig'
import { createQuestBoardFromSeed } from '@/game/quests'
import { emptySightings } from '@/game/sightings'
import { SAVE_KEY } from '@/services/pokeapi/keys'
import { NATIONAL_DEX_COUNT } from '@/services/pokeapi/keys'
import type { QuestionBand } from '@/game/education/questionTypes'
import type { BiomeId, Direction } from '@/types/map'
import type {
  BiomeSightings,
  DexData,
  DexEntry,
  EducationSettingsSave,
  ExploreSave,
  LoadedSave,
  QuestProgress,
  QuestsSave,
  SaveEnvelopeV3,
  TeamSave,
  WardensSave,
} from '@/types/save'

export const SAVE_SCHEMA_VERSION = 3

/** Stable default board seed keeps a new save reproducible and testable. */
export const DEFAULT_QUEST_BOARD_SEED = 0x51ce5eed

const FACINGS: ReadonlySet<Direction> = new Set(['up', 'down', 'left', 'right'])
const BIOMES: ReadonlySet<BiomeId> = new Set(BIOME_IDS)
const QUEST_BANDS: ReadonlySet<QuestionBand> = new Set(['sprout', 'explorer'])

export function defaultExploreSave(): ExploreSave {
  return { x: WORLD_SPAWN.x, y: WORLD_SPAWN.y, facing: 'down', biome: 'forest' }
}

export function defaultTeamSave(): TeamSave {
  return { speciesIds: [] }
}

export function defaultWardensSave(): WardensSave {
  return { defeatedIds: [], master: false }
}

export function defaultSightings(): BiomeSightings {
  return emptySightings()
}

export function defaultEducationSettings(): EducationSettingsSave {
  return {
    subjects: { science: false, world: false },
    questionLevel: 'sprout',
  }
}

export function defaultQuestsSave(
  settings: EducationSettingsSave = defaultEducationSettings(),
): QuestsSave {
  return {
    active: createQuestBoardFromSeed(
      DEFAULT_QUEST_BOARD_SEED,
      [],
      settings,
    ),
    completedTemplateIds: [],
    stamps: [],
    lurePending: false,
    boardSeed: DEFAULT_QUEST_BOARD_SEED,
  }
}

export function defaultLoadedSave(): LoadedSave {
  const settings = defaultEducationSettings()
  return {
    dex: {},
    explore: defaultExploreSave(),
    sightings: defaultSightings(),
    team: defaultTeamSave(),
    wardens: defaultWardensSave(),
    quests: defaultQuestsSave(settings),
    settings,
  }
}

function isQuotaError(e: unknown): boolean {
  return (
    e instanceof DOMException &&
    (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014)
  )
}

function isFiniteNonNegative(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0
}

function isIsoOrNull(v: unknown): v is string | null {
  return v === null || typeof v === 'string'
}

function isIntegerCoord(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n) && Number.isInteger(n)
}

function sanitizeEntry(raw: unknown): DexEntry | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return null
  }
  const entry = raw as Record<string, unknown>
  if (typeof entry.seen !== 'boolean') return null
  if (!isIsoOrNull(entry.firstEncounteredAt)) return null
  if (!isIsoOrNull(entry.firstCapturedAt)) return null
  if (!isFiniteNonNegative(entry.catchCount)) return null
  if (typeof entry.shinyOwned !== 'boolean') return null
  return {
    seen: entry.seen,
    firstEncounteredAt: entry.firstEncounteredAt,
    firstCapturedAt: entry.firstCapturedAt,
    catchCount: entry.catchCount,
    shinyOwned: entry.shinyOwned,
  }
}

type SanitizedDex = {
  value: DexData
  recovered: boolean
}

/** Drops invalid entries; returns null when `raw` is not a plain object. */
function sanitizeDex(raw: unknown): SanitizedDex | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return null
  }
  const out: DexData = {}
  const entries = Object.entries(raw as Record<string, unknown>)
  for (const [key, value] of entries) {
    const entry = sanitizeEntry(value)
    if (entry) out[key] = entry
  }
  return { value: out, recovered: Object.keys(out).length !== entries.length }
}

function sanitizeExplore(raw: unknown): ExploreSave {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return defaultExploreSave()
  }
  const obj = raw as Record<string, unknown>
  if (!isIntegerCoord(obj.x) || !isIntegerCoord(obj.y)) {
    return defaultExploreSave()
  }
  if (typeof obj.facing !== 'string' || !FACINGS.has(obj.facing as Direction)) {
    return defaultExploreSave()
  }
  const biome =
    typeof obj.biome === 'string' && BIOMES.has(obj.biome as BiomeId)
      ? (obj.biome as BiomeId)
      : 'forest'
  return { x: obj.x, y: obj.y, facing: obj.facing as Direction, biome }
}

function isExploreRawValid(raw: unknown): boolean {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return false
  }
  const obj = raw as Record<string, unknown>
  if (!isIntegerCoord(obj.x) || !isIntegerCoord(obj.y)) {
    return false
  }
  if (typeof obj.facing !== 'string' || !FACINGS.has(obj.facing as Direction)) {
    return false
  }
  return true
}

function isRosterSpecies(id: number): boolean {
  if (!Number.isInteger(id) || id < 1) return false
  return id <= NATIONAL_DEX_COUNT || MEGA_CATALOG_BY_ID.has(id)
}

type SanitizedTeam = { value: TeamSave; recovered: boolean }

function sanitizeTeam(raw: unknown, dex: DexData): SanitizedTeam {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { value: defaultTeamSave(), recovered: raw !== undefined }
  }
  const speciesIds = (raw as Record<string, unknown>).speciesIds
  if (!Array.isArray(speciesIds)) {
    return { value: defaultTeamSave(), recovered: true }
  }
  const out: number[] = []
  for (const id of speciesIds) {
    if (typeof id !== 'number' || !isRosterSpecies(id)) continue
    if (dex[String(id)]?.firstCapturedAt == null) continue
    if (out.includes(id)) continue
    if (out.length >= 3) continue
    out.push(id)
  }
  return {
    value: { speciesIds: out },
    recovered: out.length !== speciesIds.length,
  }
}

function sanitizeWardens(raw: unknown): { value: WardensSave; recovered: boolean } {
  const known = new Set(WARDENS.map((warden) => warden.id as string))
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { value: defaultWardensSave(), recovered: raw !== undefined }
  }
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.defeatedIds)) {
    return { value: defaultWardensSave(), recovered: true }
  }
  const defeatedIds: string[] = []
  for (const id of obj.defeatedIds) {
    if (typeof id !== 'string' || !known.has(id) || defeatedIds.includes(id)) continue
    defeatedIds.push(id)
  }
  const master = WARDENS.every((warden) => defeatedIds.includes(warden.id))
  return {
    value: { defeatedIds, master },
    recovered:
      defeatedIds.length !== obj.defeatedIds.length ||
      typeof obj.master !== 'boolean' ||
      master !== obj.master,
  }
}

function sanitizeSightings(raw: unknown): {
  value: BiomeSightings
  recovered: boolean
} {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { value: defaultSightings(), recovered: raw !== undefined }
  }
  const obj = raw as Record<string, unknown>
  const value = defaultSightings()
  let recovered = false
  for (const key of Object.keys(obj)) {
    if (!(BIOMES as ReadonlySet<string>).has(key)) recovered = true
  }
  for (const biome of BIOME_IDS) {
    const list = obj[biome]
    if (list === undefined) continue
    if (!Array.isArray(list)) {
      recovered = true
      continue
    }
    for (const id of list) {
      if (!isRosterSpecies(id) || value[biome].includes(id)) {
        recovered = true
        continue
      }
      value[biome].push(id)
    }
  }
  return { value, recovered }
}

function sanitizeSettings(raw: unknown): {
  value: EducationSettingsSave
  recovered: boolean
} {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { value: defaultEducationSettings(), recovered: raw !== undefined }
  }
  const obj = raw as Record<string, unknown>
  const subjectsRaw =
    typeof obj.subjects === 'object' && obj.subjects !== null && !Array.isArray(obj.subjects)
      ? (obj.subjects as Record<string, unknown>)
      : null
  const science = subjectsRaw?.science === true
  const world = subjectsRaw?.world === true
  const questionLevel =
    typeof obj.questionLevel === 'string' && QUEST_BANDS.has(obj.questionLevel as QuestionBand)
      ? (obj.questionLevel as QuestionBand)
      : 'sprout'
  return {
    value: { subjects: { science, world }, questionLevel },
    recovered:
      subjectsRaw === null ||
      typeof subjectsRaw.science !== 'boolean' ||
      typeof subjectsRaw.world !== 'boolean' ||
      questionLevel !== obj.questionLevel,
  }
}

function sanitizeQuest(raw: unknown): QuestProgress | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  if (typeof obj.templateId !== 'string') return null
  const template = QUEST_TEMPLATES.find((entry) => entry.id === obj.templateId)
  if (!template || template.kind !== obj.kind) return null
  if (!isFiniteNonNegative(obj.target) || obj.target < 1) return null
  if (!isFiniteNonNegative(obj.progress)) return null
  if (typeof obj.claimed !== 'boolean' || obj.claimed) return null
  return {
    templateId: template.id,
    kind: template.kind,
    target: template.target,
    progress: Math.min(template.target, Math.floor(obj.progress)),
    claimed: false,
  }
}

function sanitizeQuests(
  raw: unknown,
  settings: EducationSettingsSave,
): { value: QuestsSave; recovered: boolean } {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { value: defaultQuestsSave(settings), recovered: raw !== undefined }
  }
  const obj = raw as Record<string, unknown>
  const boardSeed =
    typeof obj.boardSeed === 'number' &&
    Number.isFinite(obj.boardSeed) &&
    Number.isInteger(obj.boardSeed)
      ? obj.boardSeed
      : DEFAULT_QUEST_BOARD_SEED
  const completedTemplateIds = Array.isArray(obj.completedTemplateIds)
    ? Array.from(
        new Set(
          obj.completedTemplateIds.filter(
            (id): id is string =>
              typeof id === 'string' &&
              QUEST_TEMPLATES.some((template) => template.id === id),
          ),
        ),
      )
    : []
  const stamps = Array.isArray(obj.stamps)
    ? Array.from(new Set(obj.stamps.filter((stamp): stamp is string => typeof stamp === 'string')))
    : []
  const lurePending = obj.lurePending === true
  const activeRaw = Array.isArray(obj.active) ? obj.active : []
  const active = activeRaw
    .map(sanitizeQuest)
    .filter((quest): quest is QuestProgress => quest !== null)
  const unique = new Set(active.map((quest) => quest.templateId))
  const validActive =
    active.length === 3 && unique.size === 3 ? active : null
  return {
    value: {
      active:
        validActive ??
        createQuestBoardFromSeed(boardSeed, completedTemplateIds, settings),
      completedTemplateIds,
      stamps,
      lurePending,
      boardSeed,
    },
    recovered:
      validActive === null ||
      !Array.isArray(obj.active) ||
      active.length !== activeRaw.length ||
      completedTemplateIds.length !== (obj.completedTemplateIds as unknown[])?.length ||
      stamps.length !== (obj.stamps as unknown[])?.length ||
      typeof obj.lurePending !== 'boolean' ||
      boardSeed !== obj.boardSeed,
  }
}

function emptyLoaded(): LoadedSave {
  return defaultLoadedSave()
}

export type LoadSaveResult = {
  data: LoadedSave
  /** True when corrupt/unknown version or partial slice recovery forced defaults. */
  recovered: boolean
}

function parseToLoadedWithMeta(raw: string | null): LoadSaveResult {
  if (raw === null || raw === '') {
    return { data: emptyLoaded(), recovered: false }
  }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { data: emptyLoaded(), recovered: true }
    }
    const obj = parsed as Record<string, unknown>
    if (typeof obj.data !== 'object' || obj.data === null || Array.isArray(obj.data)) {
      return { data: emptyLoaded(), recovered: true }
    }
    const data = obj.data as Record<string, unknown>
    const dexResult = sanitizeDex(data.dex)
    if (dexResult === null) {
      return { data: emptyLoaded(), recovered: true }
    }
    const { value: dex, recovered: dexRecovered } = dexResult

    if (obj.version === 1) {
      const base = emptyLoaded()
      return {
        data: { ...base, dex },
        recovered: dexRecovered,
      }
    }
    if (obj.version === 2) {
      const explore = sanitizeExplore(data.explore)
      const exploreRecovered = !isExploreRawValid(data.explore)
      return {
        data: { ...emptyLoaded(), dex, explore },
        recovered: dexRecovered || exploreRecovered,
      }
    }
    if (obj.version === 3) {
      const explore = sanitizeExplore(data.explore)
      const exploreRecovered = !isExploreRawValid(data.explore)
      // Pre-trail saves carry no sighting counts; every trail starts empty
      // rather than inheriting Dex-wide catches.
      const sightingsResult = sanitizeSightings(data.sightings)
      const sightings = sightingsResult.value
      const settingsResult = sanitizeSettings(data.settings)
      const teamResult = sanitizeTeam(data.team, dex)
      const wardensResult = sanitizeWardens(data.wardens)
      const questsResult = sanitizeQuests(data.quests, settingsResult.value)
      return {
        data: {
          dex,
          explore,
          sightings,
          team: teamResult.value,
          wardens: wardensResult.value,
          quests: questsResult.value,
          settings: settingsResult.value,
        },
        recovered:
          dexRecovered ||
          exploreRecovered ||
          teamResult.recovered ||
          wardensResult.recovered ||
          sightingsResult.recovered ||
          questsResult.recovered ||
          settingsResult.recovered,
      }
    }
    return { data: emptyLoaded(), recovered: true }
  } catch {
    return { data: emptyLoaded(), recovered: true }
  }
}

/** Returns defaults on missing/corrupt/unknown version, plus recovery meta. */
export function loadSaveWithMeta(): LoadSaveResult {
  return parseToLoadedWithMeta(localStorage.getItem(SAVE_KEY))
}

/** Returns defaults on missing/corrupt/unknown version. */
export function loadSave(): LoadedSave {
  return loadSaveWithMeta().data
}

type SaveInput = Omit<
  LoadedSave,
  'team' | 'wardens' | 'quests' | 'settings' | 'sightings'
> &
  Partial<
    Pick<LoadedSave, 'team' | 'wardens' | 'quests' | 'settings' | 'sightings'>
  >

function sanitizePersistInput(data: SaveInput): LoadedSave {
  const dexResult = sanitizeDex(data.dex)
  const dex = dexResult?.value ?? {}
  const settings = sanitizeSettings(data.settings).value
  return {
    dex,
    explore: sanitizeExplore(data.explore),
    sightings: sanitizeSightings(data.sightings).value,
    team: sanitizeTeam(data.team, dex).value,
    wardens: sanitizeWardens(data.wardens).value,
    quests: sanitizeQuests(data.quests, settings).value,
    settings,
  }
}

export function persistSave(data: SaveInput): 'ok' | 'quota' {
  const sanitized = sanitizePersistInput(data)
  const envelope: SaveEnvelopeV3 = {
    version: SAVE_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    data: sanitized,
  }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(envelope))
    return 'ok'
  } catch (e) {
    if (isQuotaError(e)) return 'quota'
    throw e
  }
}

/** Removes only SAVE_KEY (player progress). Never touches poke-cache or edu-stats. */
export function clearSave(): void {
  localStorage.removeItem(SAVE_KEY)
}

/** Test-only: removes only SAVE_KEY. */
export function resetSaveForTests(): void {
  clearSave()
}
