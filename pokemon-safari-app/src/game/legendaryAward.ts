import { LEGENDARY_IDS } from '@/data/legendaryIds'
import type { Rng } from '@/utils/rng'

/**
 * The legendary a Warden hands over: a random pick from the curated roster.
 * Legendaries the player already caught are skipped, so a win always adds a
 * new one; once the roster is complete the whole set is in play again.
 */
export function pickLegendary(rng: Rng, ownedIds: readonly number[]): number {
  const owned = new Set(ownedIds)
  const missing = LEGENDARY_IDS.filter((id) => !owned.has(id))
  const pool = missing.length > 0 ? missing : [...LEGENDARY_IDS]
  const index = Math.min(pool.length - 1, Math.floor(rng.next() * pool.length))
  return pool[Math.max(0, index)] as number
}
