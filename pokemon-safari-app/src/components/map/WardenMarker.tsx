import { wardenForBiome } from '@/data/wardens'
import { wardenPortrait } from '@/data/wardenArt'
import { TILE_PX } from '@/data/exploreConfig'
import { useExploreStore } from '@/store/exploreStore'

type WardenMarkerProps = {
  visible: boolean
}

/**
 * Decorative world marker at the current trailhead. The ranger post is painted
 * by the decor canvas; the biome's Warden stands on the tile only while the
 * panel is open, using the same trainer portrait the duel shows.
 */
export function WardenMarker({ visible }: WardenMarkerProps) {
  const biome = useExploreStore((state) => state.biome)
  if (!visible) return null
  const warden = wardenForBiome(biome)
  return (
    <div
      aria-hidden="true"
      data-testid="warden-marker"
      data-warden={warden.id}
      className="absolute left-0 top-0 z-[1]"
      style={{
        width: TILE_PX,
        height: TILE_PX,
        transform: `translate3d(${warden.tile.x * TILE_PX}px, ${warden.tile.y * TILE_PX}px, 0)`,
      }}
    >
      <img
        src={wardenPortrait(warden.id)}
        alt=""
        draggable={false}
        className="pixelated absolute bottom-0 left-1/2 h-[64px] w-auto -translate-x-1/2"
      />
    </div>
  )
}
