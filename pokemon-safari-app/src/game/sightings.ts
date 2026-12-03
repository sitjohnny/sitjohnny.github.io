/**
 * Trail sightings — distinct species the player caught on each trail.
 *
 * The Warden gate counts what was caught on that trail, so a win on one trail
 * never fills another trail's bar. Counts live in the save envelope and are
 * written by `recordSighting` after a successful wild catch.
 */

import type { BiomeSightings } from '@/types/save'
import type { BiomeId } from '@/types/map'

export function emptySightings(): BiomeSightings {
  return { forest: [], lake: [], mountain: [] }
}

/** Adds a species to one trail's set; repeat catches of it change nothing. */
export function recordSighting(
  sightings: BiomeSightings,
  biome: BiomeId,
  speciesId: number,
): BiomeSightings {
  if (!Number.isInteger(speciesId) || speciesId < 1) return sightings
  const caught = sightings[biome]
  if (caught.includes(speciesId)) return sightings
  return { ...sightings, [biome]: [...caught, speciesId] }
}

export function countSightings(
  sightings: BiomeSightings,
  biome: BiomeId,
): number {
  return sightings[biome].length
}

