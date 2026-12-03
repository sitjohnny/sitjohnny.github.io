import { useEffect, useMemo, useRef, useState } from 'react'
import { CacheGateNotice } from '@/components/CacheGateNotice'
import { DPad } from '@/components/controls/DPad'
import { DuelOverlay } from '@/components/duel/DuelOverlay'
import { EncounterOverlay } from '@/components/encounter/EncounterOverlay'
import { MapViewport } from '@/components/map/MapViewport'
import { PlayerSprite } from '@/components/map/PlayerSprite'
import { TerrainCanvas } from '@/components/map/TerrainCanvas'
import { TrailButton } from '@/components/map/TrailButton'
import { WardenMarker } from '@/components/map/WardenMarker'
import { QuestSheet } from '@/components/quests/QuestSheet'
import { QuotaNote } from '@/components/QuotaNote'
import { BIOMES } from '@/data/biomes'
import type { TileImages } from '@/game/world/drawTerrain'
import { createWorld } from '@/game/world/worldProvider'
import { useEncounterFlow } from '@/hooks/useEncounterFlow'
import { useExploreLoop } from '@/hooks/useExploreLoop'
import { usePlayerInput } from '@/hooks/usePlayerInput'
import { useWardenInteraction } from '@/hooks/useWardenInteraction'
import { isCacheReady } from '@/services/pokeapi/cache'
import { useUiStore } from '@/store'
import { useDuelStore } from '@/store/duelStore'
import { useEncounterStore } from '@/store/encounterStore'
import { useExploreStore } from '@/store/exploreStore'

/**
 * Explore/Game — infinite procedural Forest, behind the full roster cache gate (D-02).
 */
export function GameScreen() {
  const storeReady = useUiStore((s) => s.cacheReady)
  const quotaSoftFail = useUiStore((s) => s.quotaSoftFail)
  const setQuotaSoftFail = useUiStore((s) => s.setQuotaSoftFail)
  const ready = isCacheReady() || storeReady

  if (!ready) {
    return <CacheGateNotice />
  }

  return (
    <ExploreSurface
      quotaSoftFail={quotaSoftFail}
      onDismissQuota={() => setQuotaSoftFail(false)}
    />
  )
}

type ExploreSurfaceProps = {
  quotaSoftFail: boolean
  onDismissQuota: () => void
}

function ExploreSurface({ quotaSoftFail, onDismissQuota }: ExploreSurfaceProps) {
  const facing = useExploreStore((s) => s.facing)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const worldLayerRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const imagesRef = useRef<TileImages>({})
  const biome = useExploreStore((state) => state.biome)
  // One world per biome: its own seed, palette, props, and trailhead.
  const world = useMemo(
    () => createWorld({ biome, seed: BIOMES[biome].seed }),
    [biome],
  )
  const stage = useEncounterStore((state) => state.stage)
  const duelStage = useDuelStore((state) => state.stage)
  const setGameSheetOpen = useUiStore((state) => state.setGameSheetOpen)
  const warden = useWardenInteraction()
  const [questOpen, setQuestOpen] = useState(false)
  const duelActive = duelStage !== 'idle'
  const modalOpen = questOpen || duelActive
  const input = usePlayerInput(stage !== 'idle' || modalOpen)

  useEncounterFlow()

  useExploreLoop({
    world,
    heldRef: input.heldRef,
    worldRef: worldLayerRef,
    playerRef,
    viewportRef,
    canvasRef,
    imagesRef,
    paused: modalOpen,
  })

  useEffect(() => {
    setGameSheetOpen(modalOpen)
    return () => setGameSheetOpen(false)
  }, [modalOpen, setGameSheetOpen])

  const { clear } = input
  useEffect(() => clear, [clear])

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <MapViewport
        viewportRef={viewportRef}
        worldRef={worldLayerRef}
        backdrop={<TerrainCanvas canvasRef={canvasRef} imagesRef={imagesRef} />}
      >
        <WardenMarker visible={warden.panelOpen && warden.ready} />
        <PlayerSprite spriteRef={playerRef} facing={facing} />
      </MapViewport>

      <TrailButton interaction={warden} />

      <button
        type="button"
        aria-label="Open Field Quests"
        aria-haspopup="dialog"
        onClick={() => setQuestOpen(true)}
        className="absolute left-[max(12px,env(safe-area-inset-left))] top-[max(12px,env(safe-area-inset-top))] z-20 inline-flex min-h-11 items-center gap-1 rounded-md border-2 border-text bg-surface px-2 py-1.5 font-[family-name:var(--font-label)] text-[12px] font-semibold leading-none text-text shadow-[2px_2px_0_#1a3324] touch-manipulation active:bg-text/10"
      >
        Quests
      </button>

      {stage === 'idle' && !modalOpen ? (
        <DPad
          onPress={input.press}
          onRelease={input.release}
          className="absolute bottom-4 left-[max(16px,env(safe-area-inset-left))]"
        />
      ) : null}

      {quotaSoftFail ? (
        <div className="absolute left-1/2 top-10 z-10 -translate-x-1/2">
          <QuotaNote onDismiss={onDismissQuota} />
        </div>
      ) : null}

      <EncounterOverlay />
      <DuelOverlay />
      {questOpen ? <QuestSheet onClose={() => setQuestOpen(false)} /> : null}
    </section>
  )
}
