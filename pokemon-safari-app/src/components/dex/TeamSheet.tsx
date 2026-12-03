import { useEffect, useMemo, useRef, useState } from 'react'
import { PixelButton } from '@/components/PixelButton'
import { PokemonSprite } from '@/components/PokemonSprite'
import { TypeBadge } from '@/components/TypeBadge'
import { getPokemon } from '@/services/pokeapi/cache'
import { useProgressStore } from '@/store/progressStore'
import type { PokemonDto } from '@/types/pokemon'
import type { DexData } from '@/types/save'

type TeamSheetProps = {
  dex: DexData
  onClose: () => void
}

type CaughtPokemon = {
  entry: DexData[string]
  pokemon: PokemonDto
}

const CATCH_THREE_HINT = 'Catch 3 Pokémon to build a team.'
const TEAM_FULL = 'Team is full'

function caughtPokemon(dex: DexData): CaughtPokemon[] {
  const caught: CaughtPokemon[] = []
  for (const [key, entry] of Object.entries(dex)) {
    if (entry.firstCapturedAt == null) continue
    const id = Number(key)
    if (!Number.isInteger(id)) continue
    try {
      caught.push({ entry, pokemon: getPokemon(id) })
    } catch {
      // Cache gaps must not hide the rest of the caught pool.
    }
  }
  return caught.sort((a, b) => a.pokemon.id - b.pokemon.id)
}

/**
 * Full-screen caught-team builder. Selection is saved on every tap; the sheet
 * never keeps a draft that could diverge from the persisted Chosen Team.
 */
export function TeamSheet({ dex, onClose }: TeamSheetProps) {
  const teamIds = useProgressStore((state) => state.team.speciesIds)
  const setTeam = useProgressStore((state) => state.setTeam)
  const [fullMessage, setFullMessage] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const caught = useMemo(() => caughtPokemon(dex), [dex])
  const byId = useMemo(
    () => new Map(caught.map((item) => [item.pokemon.id, item])),
    [caught],
  )

  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus()
    return () => {
      const previous = previousFocusRef.current
      previousFocusRef.current = null
      if (previous?.isConnected) previous.focus()
    }
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function toggle(speciesId: number) {
    if (teamIds.includes(speciesId)) {
      setTeam(teamIds.filter((id) => id !== speciesId))
      setFullMessage(null)
      return
    }
    if (teamIds.length >= 3) {
      setFullMessage(TEAM_FULL)
      return
    }
    setTeam([...teamIds, speciesId])
    setFullMessage(null)
  }

  const fewerThanThreeCaught = caught.length < 3
  const canLockIn = teamIds.length === 3

  return (
    <div
      ref={dialogRef}
      className="encounter-scrim absolute inset-0 z-20 flex flex-col items-center overflow-y-auto overscroll-contain px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-sheet-heading"
      tabIndex={-1}
      data-testid="team-sheet"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="gba-dialog my-auto w-full max-w-sm p-4">
        <div className="flex flex-col gap-1">
          <h2
            id="team-sheet-heading"
            className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-[1.2] tracking-[0.02em] text-text"
          >
            Chosen Team
          </h2>
          <p className="font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-muted">
            Pick three caught Pokémon for the Forest trail.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Chosen Team slots">
          {Array.from({ length: 3 }, (_, index) => {
            const id = teamIds[index]
            const selected = id === undefined ? undefined : byId.get(id)
            if (id === undefined || selected === undefined) {
              return (
                <div
                  key={`slot-${index}`}
                  className="flex min-h-[104px] flex-col items-center justify-center rounded-md border-2 border-dashed border-text/35 bg-dominant px-1 py-2 text-center"
                >
                  <span className="font-[family-name:var(--font-label)] text-[12px] leading-[1.3] text-muted">
                    Empty slot
                  </span>
                </div>
              )
            }
            return (
              <button
                key={id}
                type="button"
                aria-label={`Remove ${selected.pokemon.name} from team slot`}
                onClick={() => toggle(id)}
                className="touch-target flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-md border-2 border-text bg-surface p-1 text-center touch-manipulation active:scale-95 motion-reduce:active:scale-100"
              >
                <PokemonSprite
                  pokemon={selected.pokemon}
                  shiny={selected.entry.shinyOwned}
                  size={64}
                  alt={selected.pokemon.name}
                />
                <span className="font-[family-name:var(--font-body)] text-[12px] font-medium leading-[1.2] text-text">
                  {selected.pokemon.name}
                </span>
                <span className="flex flex-wrap justify-center gap-0.5">
                  {selected.pokemon.types.map((type) => (
                    <TypeBadge key={type} type={type} size="compact" />
                  ))}
                </span>
              </button>
            )
          })}
        </div>

        {fewerThanThreeCaught ? (
          <p className="mt-3 font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-muted">
            {CATCH_THREE_HINT}
          </p>
        ) : null}

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <h3 className="font-[family-name:var(--font-display)] text-[18px] font-bold leading-[1.2] text-text">
            Caught Pokémon
          </h3>
          <span className="font-[family-name:var(--font-label)] text-[12px] text-muted">
            {teamIds.length}/3 chosen
          </span>
        </div>

        {caught.length === 0 ? null : (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {caught.map(({ entry, pokemon }) => {
              const selected = teamIds.includes(pokemon.id)
              return (
                <button
                  key={pokemon.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={
                    selected
                      ? `Remove ${pokemon.name} from team`
                      : `Add ${pokemon.name} to team`
                  }
                  onClick={() => toggle(pokemon.id)}
                  className={[
                    'touch-target relative flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-md border-2 p-1 text-center touch-manipulation',
                    selected
                      ? 'border-accent bg-surface shadow-[inset_0_-3px_0_var(--color-accent)]'
                      : 'border-text bg-surface',
                  ].join(' ')}
                >
                  {entry.shinyOwned ? (
                    <span
                      aria-label="Shiny"
                      className="absolute right-1 top-1 font-[family-name:var(--font-label)] text-[12px] leading-none text-accent"
                    >
                      ✦
                    </span>
                  ) : null}
                  <PokemonSprite
                    pokemon={pokemon}
                    shiny={entry.shinyOwned}
                    size={42}
                    alt={pokemon.name}
                    loading="lazy"
                  />
                  <span className="font-[family-name:var(--font-body)] text-[12px] font-medium leading-[1.2] text-text">
                    {pokemon.name}
                  </span>
                  <span className="flex flex-wrap justify-center gap-0.5">
                    {pokemon.types.map((type) => (
                      <TypeBadge key={type} type={type} size="compact" />
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        <p
          aria-live="polite"
          className="mt-2 min-h-5 font-[family-name:var(--font-label)] text-[13px] text-destructive"
        >
          {fullMessage}
        </p>

        <div className="mt-3 flex flex-col gap-2">
          <PixelButton
            variant="primary"
            className="w-full"
            disabled={!canLockIn}
            onClick={onClose}
          >
            Lock in
          </PixelButton>
          <PixelButton variant="secondary" className="w-full" onClick={onClose}>
            Close
          </PixelButton>
        </div>
      </div>
    </div>
  )
}
