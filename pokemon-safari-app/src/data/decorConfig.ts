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
  | 'sign'
  | 'ranger-post'

export const pocketDecor: Record<PocketId, readonly DecorId[]> = {
  wetland: ['reed', 'lily', 'cattail'],
  meadow: ['flower-red', 'flower-blue', 'flower-white'],
  woodland: ['stump', 'mushroom-red', 'mushroom-brown', 'fern'],
  canopy: ['fern', 'moss-rock'],
}

export const decorDensity: Record<PocketId, number> = {
  wetland: 0.16,
  meadow: 0.2,
  woodland: 0.18,
  canopy: 0.14,
}
