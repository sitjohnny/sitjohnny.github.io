/**
 * MAP-03: Pure config-driven grass resolver — no react/zustand/DOM imports.
 * All randomness is an injected Rng; rates and pools live in data/.
 */

import { grassOutcomeWeights } from '@/data/rates'
import { BIOMES } from '@/data/biomes'
import { biomeEncounterTables } from '@/data/encounterTables'
import {
  pocketHabitats,
  pocketHabitatWeights,
  pocketTypes,
  pocketTypeWeights,
  type PocketId,
} from '@/data/pocketConfig'
import { WORLD_SEED } from '@/data/worldConfig'
import type { EncounterResolution, GrassOutcome, RarityBand } from '@/types/encounter'
import type { BiomeId, EncounterCandidateEvent } from '@/types/map'
import { weightedPick, type Rng } from '@/utils/rng'
import { pocketAt } from '@/game/world/pocket'

type GrassOutcomeWeights = Record<GrassOutcome, number>

export type HabitatLookup = (speciesId: number) => string | null

export function speciesWeightForPocket(
  habitat: string | null,
  pocket: PocketId,
  types: readonly string[] = [],
  signatureTypes: readonly string[] = [],
  signatureWeight = 1,
): number {
  const preferred = pocketHabitats[pocket]
  let weight: number
  if (habitat && preferred.includes(habitat)) {
    weight = pocketHabitatWeights.match
  } else if (pocket === 'meadow' && habitat === null) {
    weight = pocketHabitatWeights.meadowNull
  } else if (pocket === 'meadow' && habitat === 'urban') {
    weight = pocketHabitatWeights.meadowUrban
  } else {
    weight = pocketHabitatWeights.miss
  }

  if (types.some((type) => pocketTypes[pocket].includes(type))) {
    weight *= pocketTypeWeights.match
  }
  if (types.some((type) => signatureTypes.includes(type))) {
    weight *= signatureWeight
  }
  return weight
}

export function pickSpeciesWeighted(
  rng: Rng,
  pool: readonly number[],
  pocket: PocketId,
  habitatOf: HabitatLookup,
  typesOf: (speciesId: number) => readonly string[] = () => [],
  signatureTypes: readonly string[] = [],
  signatureWeight = 1,
): number {
  if (pool.length === 0) throw new Error('Empty encounter pool')
  try {
    const entries = pool.map((id) => ({
      id: String(id),
      weight: speciesWeightForPocket(
        habitatOf(id),
        pocket,
        typesOf(id),
        signatureTypes,
        signatureWeight,
      ),
    }))
    const picked = weightedPick(rng, entries)
    return Number(picked)
  } catch {
    // A broken habitat/type lookup must not lose the encounter: equal weight.
    const index = Math.min(
      pool.length - 1,
      Math.floor(rng.next() * pool.length),
    )
    return pool[index]!
  }
}

export function rollGrass(
  rng: Rng,
  weights: GrassOutcomeWeights = grassOutcomeWeights,
): GrassOutcome {
  return weightedPick(
    rng,
    (Object.entries(weights) as [GrassOutcome, number][]).map(([id, weight]) => ({
      id,
      weight,
    })),
  )
}

/** 'pokemon' -> 'common', 'rare' -> 'rare', 'legendary' -> 'legendary', else null. */
export function rarityForOutcome(outcome: GrassOutcome): RarityBand | null {
  if (outcome === 'pokemon') return 'common'
  if (outcome === 'rare') return 'rare'
  if (outcome === 'legendary') return 'legendary'
  return null
}

export function pickSpecies(
  rng: Rng,
  biome: BiomeId,
  rarity: RarityBand,
  tables: typeof biomeEncounterTables = biomeEncounterTables,
): number {
  const pool = tables[biome][rarity]
  if (pool.length === 0) {
    throw new Error(`Empty encounter pool for biome=${biome} rarity=${rarity}`)
  }
  const index = Math.min(Math.floor(rng.next() * pool.length), pool.length - 1)
  return pool[index]!
}

export type ResolveCandidateOptions = {
  /** When true, pokemon/rare/legendary weights are zeroed so only nothing remains. */
  suppressPokemon?: boolean
  habitatOf?: HabitatLookup
  typesOf?: (speciesId: number) => readonly string[]
  worldSeed?: number
  /** Lure override: skip the grass roll and use this rarity. */
  forcedRarity?: RarityBand
}

function grassWeightsForResolve(suppressPokemon: boolean): GrassOutcomeWeights {
  if (!suppressPokemon) {
    return grassOutcomeWeights
  }
  return {
    ...grassOutcomeWeights,
    pokemon: 0,
    rare: 0,
    legendary: 0,
  }
}

export function resolveCandidate(
  rng: Rng,
  event: EncounterCandidateEvent,
  options: ResolveCandidateOptions = {},
): EncounterResolution {
  let rarity: RarityBand
  if (options.forcedRarity) {
    rarity = options.forcedRarity
  } else {
    const outcome = rollGrass(
      rng,
      grassWeightsForResolve(options.suppressPokemon === true),
    )
    if (outcome === 'nothing') return { kind: 'nothing' }
    const rolled = rarityForOutcome(outcome)
    if (!rolled) {
      throw new Error(`Unexpected grass outcome without rarity: ${outcome}`)
    }
    rarity = rolled
  }
  const pool = biomeEncounterTables[event.biome][rarity]
  let speciesId: number
  if (options.habitatOf) {
    try {
      const pocket = pocketAt(options.worldSeed ?? WORLD_SEED, event.x, event.y)
      const biome = BIOMES[event.biome]
      speciesId = pickSpeciesWeighted(
        rng,
        pool,
        pocket,
        options.habitatOf,
        options.typesOf,
        biome.signatureTypes,
        biome.signatureWeight,
      )
    } catch {
      speciesId = pickSpecies(rng, event.biome, rarity)
    }
  } else {
    speciesId = pickSpecies(rng, event.biome, rarity)
  }
  return {
    kind: 'pokemon',
    speciesId,
    rarity,
  }
}
