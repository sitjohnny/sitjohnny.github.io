import type { PocketId } from '@/data/pocketConfig'

export type DecorId =
  | 'reed'
  | 'lily'
  | 'cattail'
  | 'flower-red'
  | 'flower-blue'
  | 'flower-white'
  | 'stump'
  | 'mushroom-red'
  | 'mushroom-brown'
  | 'fern'
  | 'moss-rock'
  | 'snow-rock'
  | 'pine'
  | 'tree'
  | 'sign'
  | 'ranger-post'

/** Props with a footprint: the player cannot step onto their tile. */
export const solidDecor: ReadonlySet<DecorId> = new Set<DecorId>([
  'tree',
  'pine',
  'moss-rock',
  'snow-rock',
])

export const pocketDecor: Record<PocketId, readonly DecorId[]> = {
  wetland: ['reed', 'flower-white', 'tree'],
  meadow: ['flower-red', 'flower-blue', 'flower-white'],
  woodland: ['stump', 'mushroom-red', 'mushroom-brown', 'tree'],
  canopy: ['tree', 'moss-rock', 'mushroom-brown'],
}

export const decorDensity: Record<PocketId, number> = {
  wetland: 0.14,
  meadow: 0.06,
  woodland: 0.18,
  canopy: 0.14,
}
