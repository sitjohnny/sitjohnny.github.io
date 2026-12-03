import { useCallback, useState } from 'react'
import { BIOME_IDS, BIOMES, isBiomeUnlocked } from '@/data/biomes'
import { WARDENS, wardenForBiome, type WardenDef } from '@/data/wardens'
import { countSightings } from '@/game/sightings'
import { startDuel } from '@/hooks/useDuelFlow'
import { useExploreStore } from '@/store/exploreStore'
import { useProgressStore } from '@/store/progressStore'
import type { BiomeId } from '@/types/map'

export type TrailOption = {
  biome: BiomeId
  name: string
  unlocked: boolean
  current: boolean
  /** Why a closed trail is closed; null when it is open. */
  lockReason: string | null
}

export type WardenInteraction = {
  progress: number
  /** Catches on this trail only; a win elsewhere never fills this bar. */
  threshold: number
  ready: boolean
  eligible: boolean
  panelOpen: boolean
  togglePanel: () => void
  closePanel: () => void
  openDuel: () => void
  team: number[]
  defeated: boolean
  warden: WardenDef
  biome: BiomeId
  /** Trail pass rows, in Forest → Lake → Mountain order. */
  trails: TrailOption[]
  travelTo: (biome: BiomeId) => void
}

/**
 * Trail Button, Warden panel, and trail pass state for the current biome.
 * There is deliberately no player-tile or proximity check: a trail is available
 * from anywhere in its biome, and travel is limited to trails already opened.
 */
export function useWardenInteraction(): WardenInteraction {
  const team = useProgressStore((state) => state.team.speciesIds)
  const defeatedIds = useProgressStore((state) => state.wardens.defeatedIds)
  const sightings = useProgressStore((state) => state.sightings)
  const biome = useExploreStore((state) => state.biome)
  const travel = useExploreStore((state) => state.travelTo)
  const [panelOpen, setPanelOpen] = useState(false)

  const warden = wardenForBiome(biome)
  const progress = countSightings(sightings, biome)
  const eligible = progress >= warden.catchThreshold
  const biomeOpen = isBiomeUnlocked(biome, defeatedIds)
  const ready = eligible && biomeOpen

  const togglePanel = useCallback(() => {
    setPanelOpen((open) => !open)
  }, [])

  const closePanel = useCallback(() => setPanelOpen(false), [])

  const openDuel = useCallback(() => {
    setPanelOpen(false)
    startDuel(warden.id)
  }, [warden.id])

  const travelTo = useCallback(
    (next: BiomeId) => {
      setPanelOpen(false)
      travel(next)
    },
    [travel],
  )

  const trails: TrailOption[] = BIOME_IDS.map((id) => {
    const def = BIOMES[id]
    const unlocked = isBiomeUnlocked(id, defeatedIds)
    const gate = def.requiresWardenId
      ? WARDENS.find((entry) => entry.id === def.requiresWardenId)
      : undefined
    return {
      biome: id,
      name: def.name,
      unlocked,
      current: id === biome,
      lockReason:
        unlocked || !gate ? null : `Defeat ${gate.name} to open this trail.`,
    }
  })

  return {
    progress,
    threshold: warden.catchThreshold,
    ready,
    eligible: ready,
    panelOpen,
    togglePanel,
    closePanel,
    openDuel,
    team,
    defeated: defeatedIds.includes(warden.id),
    warden,
    biome,
    trails,
    travelTo,
  }
}
