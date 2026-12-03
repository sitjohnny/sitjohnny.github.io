/** Per-biome encounter species pools — edit here only; UI must not hardcode species ids. */

import { LEGENDARY_IDS } from '@/data/legendaryIds'
import { MEGA_CATALOG } from '@/data/megaCatalog'
import { NATIONAL_RARE_IDS } from '@/data/nationalRareIds'
import { NATIONAL_DEX_COUNT } from '@/services/pokeapi/keys'
import type { BiomeId } from '@/types/map'
import type { RarityBand } from '@/types/encounter'

export { FOREST_RARE_IDS } from '@/data/nationalRareIds'

const legendarySet = new Set<number>(LEGENDARY_IDS)
const rareNationalSet = new Set<number>(NATIONAL_RARE_IDS)

if (NATIONAL_RARE_IDS.some((id) => legendarySet.has(id))) {
  throw new Error('national rare overlaps legendary')
}

function commonSpeciesIds(): number[] {
  const out: number[] = []
  for (let id = 1; id <= NATIONAL_DEX_COUNT; id++) {
    if (legendarySet.has(id) || rareNationalSet.has(id)) continue
    out.push(id)
  }
  return out
}

const COMMON_IDS = commonSpeciesIds()
const RARE_IDS: readonly number[] = [
  ...NATIONAL_RARE_IDS,
  ...MEGA_CATALOG.map((entry) => entry.id),
]

/**
 * Every biome draws from the same national roster; biome identity comes from
 * `BIOMES[biome].signatureTypes`, which weights native species in the resolver.
 * National ids are 1..649, with Megas and Primals appended at synthetic ids 650+.
 */
export const biomeEncounterTables: Record<
  BiomeId,
  Record<RarityBand, readonly number[]>
> = {
  forest: {
    common: COMMON_IDS,
    rare: RARE_IDS,
    legendary: LEGENDARY_IDS,
  },
  lake: {
    common: COMMON_IDS,
    rare: RARE_IDS,
    legendary: LEGENDARY_IDS,
  },
  mountain: {
    common: COMMON_IDS,
    rare: RARE_IDS,
    legendary: LEGENDARY_IDS,
  },
}
