import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import groundTile from '@/assets/tiles/ground.png'
import grassTile from '@/assets/tiles/grass.png'
import obstacleTile from '@/assets/tiles/obstacle.png'
import cattail from '@/assets/decor/cattail.png'
import fern from '@/assets/decor/fern.png'
import flowerBlue from '@/assets/decor/flower-blue.png'
import flowerRed from '@/assets/decor/flower-red.png'
import flowerWhite from '@/assets/decor/flower-white.png'
import lily from '@/assets/decor/lily.png'
import mossRock from '@/assets/decor/moss-rock.png'
import mushroomBrown from '@/assets/decor/mushroom-brown.png'
import mushroomRed from '@/assets/decor/mushroom-red.png'
import rangerPost from '@/assets/decor/ranger-post.png'
import reed from '@/assets/decor/reed.png'
import sign from '@/assets/decor/sign.png'
import stump from '@/assets/decor/stump.png'
import type { DecorId } from '@/data/decorConfig'
import type { TileId } from '@/types/map'
import type { TileImages } from '@/game/world/drawTerrain'

const TILE_URLS: Record<TileId, string> = {
  ground: groundTile,
  grass: grassTile,
  obstacle: obstacleTile,
}

const DECOR_URLS: Record<DecorId, string> = {
  reed,
  lily,
  cattail,
  'flower-red': flowerRed,
  'flower-blue': flowerBlue,
  'flower-white': flowerWhite,
  stump,
  'mushroom-red': mushroomRed,
  'mushroom-brown': mushroomBrown,
  fern,
  'moss-rock': mossRock,
  sign,
  'ranger-post': rangerPost,
}

export type TerrainCanvasProps = {
  canvasRef: RefObject<HTMLCanvasElement | null>
  /** Populated when tile PNGs finish loading (or fail → null entry). */
  imagesRef: RefObject<TileImages>
}

/**
 * Viewport-sized canvas for procedural terrain. Drawing is driven by the
 * explore rAF loop via `drawTerrain` — this component only mounts the canvas
 * and loads tile images.
 */
export function TerrainCanvas({ canvasRef, imagesRef }: TerrainCanvasProps) {
  const localImages = useRef<TileImages>({})

  useEffect(() => {
    imagesRef.current = localImages.current
    let cancelled = false
    const entries = [
      ...(Object.entries(TILE_URLS) as [TileId, string][]),
      ...(Object.entries(DECOR_URLS) as [DecorId, string][]),
    ]

    for (const [id, url] of entries) {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        if (cancelled) return
        localImages.current[id] = img
        imagesRef.current = localImages.current
      }
      img.onerror = () => {
        if (cancelled) return
        localImages.current[id] = null
        imagesRef.current = localImages.current
      }
      img.src = url
    }

    return () => {
      cancelled = true
    }
  }, [imagesRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      data-testid="terrain-canvas"
    />
  )
}
