import wardenSprite from '@/assets/warden/warden-fern.png'
import { TILE_PX } from '@/data/exploreConfig'
import { FOREST_WARDEN } from '@/data/wardens'

type WardenMarkerProps = {
  visible: boolean
}

/**
 * Decorative world marker at the fixed trailhead. The ranger post is painted by
 * the decor canvas; Fern stands on the tile only while the panel is open.
 */
export function WardenMarker({ visible }: WardenMarkerProps) {
  if (!visible) return null
  return (
    <div
      aria-hidden="true"
      data-testid="warden-marker"
      className="absolute left-0 top-0 z-[1]"
      style={{
        width: TILE_PX,
        height: TILE_PX,
        transform: `translate3d(${FOREST_WARDEN.tile.x * TILE_PX}px, ${FOREST_WARDEN.tile.y * TILE_PX}px, 0)`,
      }}
    >
      <img
        src={wardenSprite}
        alt=""
        draggable={false}
        className="pixelated absolute bottom-0 left-0 h-[60px] w-[48px]"
      />
    </div>
  )
}
