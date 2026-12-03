import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import groundTile from '@/assets/tiles/ground.png'
import grassTile from '@/assets/tiles/grass.png'
import obstacleTile from '@/assets/tiles/obstacle.png'
import groundLake from '@/assets/tiles/ground-lake.png'
import grassLake from '@/assets/tiles/grass-lake.png'
import obstacleLake from '@/assets/tiles/obstacle-lake.png'
import groundMountain from '@/assets/tiles/ground-mountain.png'
import grassMountain from '@/assets/tiles/grass-mountain.png'
import obstacleMountain from '@/assets/tiles/obstacle-mountain.png'
import cattail from '@/assets/decor/cattail.png'
import fern from '@/assets/decor/fern.png'
import flowerBlue from '@/assets/decor/flower-blue.png'
import flowerRed from '@/assets/decor/flower-red.png'
import flowerWhite from '@/assets/decor/flower-white.png'
import lily from '@/assets/decor/lily.png'
import mossRock from '@/assets/decor/moss-rock.png'
import snowRock from '@/assets/decor/snow-rock.png'
import pine from '@/assets/decor/pine.png'
import tree from '@/assets/decor/tree.png'
import mushroomBrown from '@/assets/decor/mushroom-brown.png'
import mushroomRed from '@/assets/decor/mushroom-red.png'
import rangerPost from '@/assets/decor/ranger-post.png'
import reed from '@/assets/decor/reed.png'
import sign from '@/assets/decor/sign.png'
import stump from '@/assets/decor/stump.png'
import type { DecorId } from '@/data/decorConfig'
import { useExploreStore } from '@/store/exploreStore'
import type { BiomeId, TileId } from '@/types/map'
import type { TileImages } from '@/game/world/drawTerrain'

/** One recoloured tile set per biome, made from the Forest art by the study ramps. */
const TILE_URLS: Record<BiomeId, Record<TileId, string>> = {
  forest: {
    ground: groundTile,
    grass: grassTile,
    obstacle: obstacleTile,
  },
  lake: {
    ground: groundLake,
    grass: grassLake,
    obstacle: obstacleLake,
  },
  mountain: {
    ground: groundMountain,
    grass: grassMountain,
    obstacle: obstacleMountain,
  },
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
  'snow-rock': snowRock,
  pine,
  tree,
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
 * and loads tile images. Tile art swaps with the current biome.
 */
export function TerrainCanvas({ canvasRef, imagesRef }: TerrainCanvasProps) {
  const localImages = useRef<TileImages>({})
  const biome = useExploreStore((state) => state.biome)

  useEffect(() => {
    const images = localImages.current
    for (const key of Object.keys(images) as (TileId | DecorId)[]) {
      delete images[key]
    }
    imagesRef.current = images
    let cancelled = false
    const entries = [
      ...(Object.entries(TILE_URLS[biome]) as [TileId, string][]),
      ...(Object.entries(DECOR_URLS) as [DecorId, string][]),
    ]

    for (const [id, url] of entries) {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        if (cancelled) return
        images[id] = img
        imagesRef.current = images
      }
      img.onerror = () => {
        if (cancelled) return
        images[id] = null
        imagesRef.current = images
      }
      img.src = url
    }

    return () => {
      cancelled = true
    }
  }, [biome, imagesRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      data-testid="terrain-canvas"
    />
  )
}
