import { BIOMES } from '@/data/biomes'
import { TILE_PX, TILE_SCALE } from '@/data/exploreConfig'
import type { DecorId } from '@/data/decorConfig'
import type { Camera, Size } from '@/game/camera'
import type { TileId } from '@/types/map'
import { decorAt } from './decor'
import type { WorldProvider } from '@/game/world/worldProvider'

export type TileImages = Partial<
  Record<TileId | DecorId, CanvasImageSource | null>
>

/**
 * Paint every tile whose pixel rect intersects the camera viewport.
 * Camera is the world-pixel centre of the view. Tiles paint first, then decor
 * in a second pass so tall props overlap the tiles above them cleanly. Props
 * keep their source aspect at TILE_SCALE and sit bottom-centre on their tile.
 */
export function drawTerrain(
  ctx: CanvasRenderingContext2D,
  world: WorldProvider,
  cam: Camera,
  view: Size,
  images: TileImages = {},
): void {
  const { w, h } = view
  if (w <= 0 || h <= 0) {
    return
  }

  const tiles = BIOMES[world.id].tiles

  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, w, h)

  const left = cam.x - w / 2
  const top = cam.y - h / 2
  const tileLeft = Math.floor(left / TILE_PX)
  const tileTop = Math.floor(top / TILE_PX)
  const tileRight = Math.floor((left + w) / TILE_PX)
  const tileBottom = Math.floor((top + h) / TILE_PX)

  for (let ty = tileTop; ty <= tileBottom; ty++) {
    for (let tx = tileLeft; tx <= tileRight; tx++) {
      const tile = world.tileAt(tx, ty)
      if (tile === null) {
        continue
      }
      const screenX = Math.round(tx * TILE_PX - left)
      const screenY = Math.round(ty * TILE_PX - top)
      const img = images[tile]
      if (img) {
        ctx.drawImage(img, screenX, screenY, TILE_PX, TILE_PX)
      } else {
        ctx.fillStyle = tiles[tile].fallback
        ctx.fillRect(screenX, screenY, TILE_PX, TILE_PX)
      }
    }
  }

  // Props keep their pixel-art proportions: 16×16 -> 48×48, 16×32 -> 48×96.
  // The pass overscans a few tiles so a tall pine whose base is just off-screen
  // still paints its canopy instead of popping in as the camera moves.
  const DECOR_MARGIN = Math.ceil(160 / TILE_PX)
  for (let ty = tileTop - DECOR_MARGIN; ty <= tileBottom + DECOR_MARGIN; ty++) {
    for (let tx = tileLeft - DECOR_MARGIN; tx <= tileRight + DECOR_MARGIN; tx++) {
      const decor = decorAt(world.seed, tx, ty, world.id)
      const decorImg = decor ? images[decor] : null
      if (!decorImg) {
        continue
      }
      const screenX = Math.round(tx * TILE_PX - left)
      const screenY = Math.round(ty * TILE_PX - top)
      const source = decorImg as HTMLImageElement
      const sourceW = source.naturalWidth || 16
      const sourceH = source.naturalHeight || 16
      const drawW = Math.max(1, Math.round(sourceW * TILE_SCALE))
      const drawH = Math.max(1, Math.round(sourceH * TILE_SCALE))
      ctx.drawImage(
        decorImg,
        Math.round(screenX + (TILE_PX - drawW) / 2),
        Math.round(screenY + TILE_PX - drawH),
        drawW,
        drawH,
      )
    }
  }
}
