import { useCallback, useState } from 'react'
import { FOREST_WARDEN } from '@/data/wardens'
import { countCaught } from '@/game/dex'
import { startDuel } from '@/hooks/useDuelFlow'
import { useDexStore } from '@/store/dexStore'
import { useProgressStore } from '@/store/progressStore'

export type WardenInteraction = {
  progress: number
  ready: boolean
  eligible: boolean
  panelOpen: boolean
  togglePanel: () => void
  closePanel: () => void
  openDuel: () => void
  team: number[]
  defeated: boolean
}

/**
 * Trail Button and Warden panel state. There is deliberately no player-tile or
 * proximity check: the trail is available from anywhere in the Forest.
 */
export function useWardenInteraction(): WardenInteraction {
  const dex = useDexStore((state) => state.dex)
  const team = useProgressStore((state) => state.team.speciesIds)
  const defeatedIds = useProgressStore((state) => state.wardens.defeatedIds)
  const [panelOpen, setPanelOpen] = useState(false)
  const progress = countCaught(dex)
  const eligible = progress >= FOREST_WARDEN.catchThreshold

  const togglePanel = useCallback(() => {
    setPanelOpen((open) => !open)
  }, [])

  const closePanel = useCallback(() => setPanelOpen(false), [])

  const openDuel = useCallback(() => {
    setPanelOpen(false)
    startDuel(FOREST_WARDEN.id)
  }, [])

  return {
    progress,
    ready: eligible,
    eligible,
    panelOpen,
    togglePanel,
    closePanel,
    openDuel,
    team,
    defeated: defeatedIds.includes(FOREST_WARDEN.id),
  }
}
