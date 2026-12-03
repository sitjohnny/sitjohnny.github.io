import type { CSSProperties, ReactNode } from 'react'
import { PokemonSprite } from '@/components/PokemonSprite'
import { TypeBadge } from '@/components/TypeBadge'
import { primaryTypeColor } from '@/data/typeColors'
import type { PokemonDto } from '@/types/pokemon'

type EncounterCardProps = {
  pokemon: PokemonDto
  shiny?: boolean
  /**
   * `card` docks a paper card over the Safari; `scene` fills the screen with the
   * type-tinted clearing, for the Pokémon moments (result, recap).
   */
  variant?: 'card' | 'scene'
  /** Gold bloom behind the artwork, for the legendary reveal. */
  halo?: boolean
  children: ReactNode
}

/**
 * Encounter shell (D-01, D-06, D-28): the Pokémon gets a stage tinted in its own
 * type colour, the task lives on a paper sheet underneath. Splitting the card
 * stops the sprite, the question and the answer competing in one column and
 * keeps the action in the thumb zone.
 */
export function EncounterCard({
  pokemon,
  shiny = false,
  variant = 'card',
  halo = false,
  children,
}: EncounterCardProps) {
  const stageColor = primaryTypeColor(pokemon.types)
  const scene = variant === 'scene'

  return (
    <div
      className={
        scene
          ? 'encounter-scene flex w-full flex-col'
          : 'gba-dialog flex w-full flex-col overflow-hidden'
      }
      data-primary-type={pokemon.types[0] ?? ''}
      style={{ '--stage-color': stageColor } as CSSProperties}
    >
      <div
        className={
          scene
            ? 'encounter-clearing'
            : 'encounter-stage flex flex-col items-center justify-center gap-2 border-b-2 border-text px-4 py-6'
        }
      >
        {halo ? <span className="encounter-halo" aria-hidden="true" /> : null}
        <PokemonSprite
          pokemon={pokemon}
          shiny={shiny}
          variant="artwork"
          size={128}
          alt={pokemon.name}
        />
        <h2 className="font-[family-name:var(--font-display)] text-[22px] font-bold leading-[1.2] text-text">
          {pokemon.name}
        </h2>
        {pokemon.types.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-1">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </div>
        ) : null}
      </div>
      <div
        className={
          scene
            ? 'encounter-sheet flex flex-col gap-3 text-center'
            : 'flex flex-col gap-4 p-4 text-center'
        }
      >
        {children}
      </div>
    </div>
  )
}
