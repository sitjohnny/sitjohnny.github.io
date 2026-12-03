import { EncounterCard } from '@/components/encounter/EncounterCard'
import { PixelButton } from '@/components/PixelButton'
import { BIOMES } from '@/data/biomes'
import { rewardCopy } from '@/data/rewardCopy'
import type { WardenDef } from '@/data/wardens'
import { getPokemon } from '@/services/pokeapi/cache'
import type { DuelReward } from '@/store/duelStore'
import type { PokemonDto } from '@/types/pokemon'

type LegendRewardProps = {
  reward: DuelReward
  warden: WardenDef
  onContinue: () => void
}

function tryGetPokemon(id: number): PokemonDto | null {
  try {
    return getPokemon(id)
  } catch {
    return null
  }
}

/**
 * The legendary a won duel hands over. It reuses the caught-Pokémon card so a
 * reward reads as an acquisition, not a new screen type; the gold bloom and
 * stamp carry the "this one is rare" beat.
 */
export function LegendReward({ reward, warden, onContinue }: LegendRewardProps) {
  const pokemon = tryGetPokemon(reward.speciesId)
  if (!pokemon) return null
  const trail = reward.openedTrailId ? BIOMES[reward.openedTrailId] : null

  return (
    <div className="legend-card my-auto w-full max-w-sm">
      <EncounterCard pokemon={pokemon} variant="card" halo>
        <p className="legend-stamp">{rewardCopy.stamp}</p>
        <h3 className="font-[family-name:var(--font-display)] text-[22px] font-bold leading-[1.2] text-text">
          {rewardCopy.heading}
        </h3>
        <p
          aria-live="polite"
          className="font-[family-name:var(--font-body)] text-[16px] font-normal leading-[1.5] text-text"
        >
          {rewardCopy.body
            .replace('{Warden}', warden.name)
            .replace('{Name}', pokemon.name)}
        </p>
        {trail ? (
          <p className="legend-trail">
            {rewardCopy.trailOpened.replace('{Trail}', trail.name)}
          </p>
        ) : null}
        <PixelButton variant="primary" className="w-full" onClick={onContinue}>
          {rewardCopy.cta}
        </PixelButton>
      </EncounterCard>
    </div>
  )
}
