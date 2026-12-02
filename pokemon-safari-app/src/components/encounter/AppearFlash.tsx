import { useEffect } from 'react'
import { EncounterCard } from '@/components/encounter/EncounterCard'
import { encounterTimingMs } from '@/data/rates'
import { primaryTypeColor } from '@/data/typeColors'
import { prefersReducedMotion } from '@/hooks/useMapCamera'
import type { RarityBand } from '@/types/encounter'
import type { PokemonDto } from '@/types/pokemon'

type AppearFlashProps = {
  pokemon: PokemonDto
  rarity: RarityBand
  shiny?: boolean
  onComplete: () => void
}

const RARITY_LABEL: Record<Exclude<RarityBand, 'common'>, string> = {
  rare: 'Rare!',
  legendary: 'Legendary!',
}

export function AppearFlash({
  pokemon,
  rarity,
  shiny = false,
  onComplete,
}: AppearFlashProps) {
  const reducedMotion = prefersReducedMotion()
  const accentColor = primaryTypeColor(pokemon.types)

  useEffect(() => {
    const delay = reducedMotion
      ? 0
      : encounterTimingMs.appearFlash + encounterTimingMs.spriteReveal
    const timer = setTimeout(onComplete, delay)
    return () => clearTimeout(timer)
  }, [onComplete, reducedMotion])

  return (
    <div className="relative w-full">
      {!reducedMotion ? (
        <div
          className="encounter-flash pointer-events-none absolute inset-0 z-10 rounded-lg"
          style={{ backgroundColor: `${accentColor}33` }}
        />
      ) : null}
      <EncounterCard pokemon={pokemon} shiny={shiny}>
        {rarity !== 'common' ? (
          <p className="font-[family-name:var(--font-label)] text-[14px] font-normal leading-[1.4] text-muted">
            {RARITY_LABEL[rarity]}
          </p>
        ) : null}
        <p aria-live="polite" className="font-[family-name:var(--font-body)] text-[16px]">
          A wild {pokemon.name} appeared!
        </p>
      </EncounterCard>
    </div>
  )
}
