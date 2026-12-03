import forestPortrait from '@/assets/warden/warden-fern-portrait.png'
import lakePortrait from '@/assets/warden/warden-brook-portrait.png'
import mountainPortrait from '@/assets/warden/warden-rook-portrait.png'

/** Trainer portrait per Warden; every biome reuses the Forest art as a fallback. */
export const WARDEN_PORTRAITS: Record<string, string> = {
  'forest-warden': forestPortrait,
  'lake-warden': lakePortrait,
  'mountain-warden': mountainPortrait,
}

export function wardenPortrait(wardenId: string): string {
  return WARDEN_PORTRAITS[wardenId] ?? forestPortrait
}
