import { useEffect, useRef, useState } from 'react'
import arenaUrl from '@/assets/overlays/forest-arena.png'
import badgeUrl from '@/assets/overlays/trail-badge.png'
import wardenPortrait from '@/assets/warden/warden-fern.png'
import { PixelButton } from '@/components/PixelButton'
import { PokemonSprite } from '@/components/PokemonSprite'
import { TeamSheet } from '@/components/dex/TeamSheet'
import { QuestionBody } from '@/components/questions/QuestionBody'
import { typeColors, typeLabel } from '@/data/typeColors'
import { FOREST_WARDEN, wardenById } from '@/data/wardens'
import { effectiveness, tierFor } from '@/game/duel'
import { useDuelFlow } from '@/hooks/useDuelFlow'
import { getPokemon } from '@/services/pokeapi/cache'
import { useDexStore } from '@/store/dexStore'
import { useDuelStore } from '@/store/duelStore'
import { useProgressStore } from '@/store/progressStore'
import type { PokemonDto } from '@/types/pokemon'

const ROLE_LABEL = ['Lead', 'Mid', 'Ace'] as const

function tryGetPokemon(id: number): PokemonDto | null {
  try {
    return getPokemon(id)
  } catch {
    return null
  }
}

function Hearts({
  count,
  max,
  label,
  tone = 'player',
}: {
  count: number
  max: number
  label: string
  tone?: 'player' | 'warden'
}) {
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`${label}: ${count} of ${max} hearts`}>
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={[
            'inline-block size-3 rotate-45 rounded-[2px] border border-text',
            index < count
              ? tone === 'warden'
                ? 'bg-secondary'
                : 'bg-destructive'
              : 'bg-text/15',
          ].join(' ')}
        />
      ))}
    </div>
  )
}

function MiniType({ type }: { type: string }) {
  return (
    <span
      className="inline-block rounded-[3px] px-1 py-0.5 font-[family-name:var(--font-label)] text-[9px] leading-none text-white"
      style={{ backgroundColor: typeColors[type] ?? '#787878' }}
    >
      {typeLabel(type)}
    </span>
  )
}

function matchupLabel(attackType: string, defender: PokemonDto): string {
  const tier = tierFor(effectiveness(attackType, defender.types))
  if (tier === 'super') return 'Super'
  if (tier === 'resist') return 'Resist'
  if (tier === 'immune') return 'Immune'
  return 'Neutral'
}

function WardenTeamCards() {
  const warden = FOREST_WARDEN
  return (
    <div className="grid grid-cols-3 gap-2" aria-label="Fern's team">
      {warden.team.map((member, index) => {
        const pokemon = tryGetPokemon(member.speciesId)
        return (
          <div
            key={member.speciesId}
            className="flex min-w-0 flex-col items-center gap-1 rounded-md border-2 border-text bg-surface p-2"
          >
            <span className="font-[family-name:var(--font-label)] text-[10px] uppercase tracking-[0.08em] text-muted">
              {ROLE_LABEL[index]}
            </span>
            {pokemon ? (
              <PokemonSprite
                pokemon={pokemon}
                variant="pixel"
                size={64}
                alt={pokemon.name}
              />
            ) : (
              <span className="size-12 bg-text/20" aria-hidden="true" />
            )}
            <span className="w-full truncate text-center font-[family-name:var(--font-body)] text-[12px] font-medium leading-[1.2] text-text">
              {pokemon?.name ?? `#${member.speciesId}`}
            </span>
            <Hearts count={member.hearts} max={member.hearts} label={`${pokemon?.name ?? 'Warden'} hearts`} tone="warden" />
          </div>
        )
      })}
    </div>
  )
}

function PlayerTeamCards({
  team,
  onEdit,
}: {
  team: number[]
  onEdit: () => void
}) {
  const wardens = FOREST_WARDEN.team
    .map((member) => tryGetPokemon(member.speciesId))
    .filter((pokemon): pokemon is PokemonDto => pokemon !== null)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-[family-name:var(--font-display)] text-[18px] font-bold leading-[1.2] text-text">
          Your team
        </h3>
        <button
          type="button"
          onClick={onEdit}
          className="touch-target inline-flex items-center font-[family-name:var(--font-label)] text-[13px] text-text underline"
        >
          Edit team
        </button>
      </div>
      {team.length === 0 ? (
        <p className="font-[family-name:var(--font-body)] text-[14px] leading-[1.4] text-muted">
          Catch 3 Pokémon to build a team.
        </p>
      ) : null}
      <div className="grid grid-cols-3 gap-2" aria-label="Your Chosen Team">
        {team.map((speciesId) => {
          const pokemon = tryGetPokemon(speciesId)
          return (
            <div
              key={speciesId}
              className="flex min-w-0 flex-col items-center gap-1 rounded-md border-2 border-text bg-surface p-2"
            >
              {pokemon ? (
                <PokemonSprite pokemon={pokemon} size={56} alt={pokemon.name} />
              ) : (
                <span className="size-14 bg-text/20" aria-hidden="true" />
              )}
              <span className="w-full truncate text-center font-[family-name:var(--font-body)] text-[12px] font-medium leading-[1.2] text-text">
                {pokemon?.name ?? `#${speciesId}`}
              </span>
              <div className="flex flex-wrap justify-center gap-0.5">
                {pokemon?.types.map((type) => <MiniType key={type} type={type} />)}
              </div>
              <div className="flex flex-wrap justify-center gap-1 font-[family-name:var(--font-label)] text-[9px] leading-[1.2] text-muted">
                {pokemon
                  ? wardens.map((defender, index) => (
                      <span key={`${defender.id}-${index}`}>
                        {ROLE_LABEL[index]}: {matchupLabel(pokemon.types[0] ?? 'normal', defender)}
                      </span>
                    ))
                  : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Intro({ flow }: { flow: ReturnType<typeof useDuelFlow> }) {
  const team = useProgressStore((state) => state.team.speciesIds)
  const dex = useDexStore((state) => state.dex)
  const [editing, setEditing] = useState(false)

  return (
    <>
      <div className="gba-dialog my-auto w-full max-w-sm overflow-hidden">
        <div className="encounter-stage flex items-center gap-3 border-b-2 border-text px-4 py-4">
          <img
            src={wardenPortrait}
            alt=""
            aria-hidden="true"
            className="pixelated h-24 w-auto shrink-0"
          />
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-label)] text-[12px] uppercase tracking-[0.12em] text-muted">
              Forest Warden
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-[1.1] text-text">
              {FOREST_WARDEN.name}
            </h2>
            <p className="font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-muted">
              {FOREST_WARDEN.title}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-4">
          <blockquote className="border-l-2 border-accent pl-3 font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text">
            “{FOREST_WARDEN.intro}”
          </blockquote>

          <div className="grid grid-cols-3 divide-x-2 divide-text/20 rounded-md border-2 border-text bg-dominant">
            {[
              ['3', 'Warden Pokémon'],
              ['3', 'Your hearts'],
              ['2×', 'Super effective'],
            ].map(([value, label]) => (
              <div key={label} className="flex flex-col items-center px-1 py-2 text-center">
                <span className="font-[family-name:var(--font-numeral)] text-[18px] leading-none text-text">
                  {value}
                </span>
                <span className="mt-1 font-[family-name:var(--font-label)] text-[9px] leading-[1.2] text-muted">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <WardenTeamCards />
          <PlayerTeamCards team={team} onEdit={() => setEditing(true)} />

          <div className="flex flex-col gap-2">
            <PixelButton
              variant="primary"
              className="w-full"
              disabled={team.length !== 3}
              onClick={() => flow.begin()}
            >
              Challenge
            </PixelButton>
            <PixelButton variant="secondary" className="w-full" onClick={flow.leave}>
              Leave
            </PixelButton>
          </div>
        </div>
      </div>

      {editing ? <TeamSheet dex={dex} onClose={() => setEditing(false)} /> : null}
    </>
  )
}

function TeamChoice({ onChoose }: { onChoose: (index: number) => void }) {
  const team = useDuelStore((state) => state.team)
  const memberIndex = useDuelStore((state) => state.memberIndex)
  return (
    <div className="flex flex-col gap-2">
      <p className="font-[family-name:var(--font-label)] text-[13px] text-muted">
        Choose a teammate for this question. You can reuse them.
      </p>
      <div className="grid grid-cols-3 gap-2">
        {team.map((speciesId, index) => {
          const pokemon = tryGetPokemon(speciesId)
          return (
            <button
              key={`${speciesId}-${index}`}
              type="button"
              aria-pressed={memberIndex === index}
              onClick={() => onChoose(index)}
              className="touch-target flex min-w-0 flex-col items-center gap-1 rounded-md border-2 border-text bg-surface p-2 active:scale-95 motion-reduce:active:scale-100"
            >
              {pokemon ? (
                <PokemonSprite pokemon={pokemon} size={56} alt={pokemon.name} />
              ) : (
                <span className="size-14 bg-text/20" aria-hidden="true" />
              )}
              <span className="w-full truncate text-center font-[family-name:var(--font-body)] text-[12px] font-medium leading-[1.2] text-text">
                {pokemon?.name ?? `#${speciesId}`}
              </span>
              <span className="flex flex-wrap justify-center gap-0.5">
                {pokemon?.types.map((type) => <MiniType key={type} type={type} />)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Arena({
  flow,
}: {
  flow: ReturnType<typeof useDuelFlow>
}) {
  const state = useDuelStore()
  const warden = state.wardenId ? wardenById(state.wardenId) : undefined
  const active = warden?.team[state.wardenIndex]
  const activePokemon = active ? tryGetPokemon(active.speciesId) : null
  const member =
    state.memberIndex !== null ? tryGetPokemon(state.team[state.memberIndex] ?? -1) : null

  if (!warden || !active || !activePokemon) {
    return (
      <div className="gba-dialog my-auto w-full max-w-sm p-4">
        <h2 className="font-[family-name:var(--font-display)] text-[22px] font-bold text-text">
          That duel got stuck.
        </h2>
        <p className="mt-2 font-[family-name:var(--font-body)] text-[16px] text-text">
          A team member could not load. Try again or leave the trail.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <PixelButton variant="primary" onClick={flow.retry}>
            Try Again
          </PixelButton>
          <PixelButton variant="secondary" onClick={flow.leave}>
            Leave
          </PixelButton>
        </div>
      </div>
    )
  }

  return (
    <div className="my-auto flex w-full max-w-sm flex-col gap-3">
      <div className="gba-dialog overflow-hidden">
        <div className="encounter-stage flex items-center justify-between gap-2 border-b-2 border-text px-3 py-2">
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-label)] text-[10px] uppercase tracking-[0.1em] text-muted">
              {ROLE_LABEL[state.wardenIndex]} · Warden
            </p>
            <p className="truncate font-[family-name:var(--font-display)] text-[18px] font-bold text-text">
              {activePokemon.name}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <Hearts
              count={state.wardenHearts}
              max={active.hearts}
              label={`${activePokemon.name} hearts`}
              tone="warden"
            />
            <Hearts
              count={state.playerHearts}
              max={3}
              label="Your hearts"
              tone="player"
            />
          </div>
        </div>
        <div className="flex justify-center px-4 py-4">
          <PokemonSprite
            pokemon={activePokemon}
            variant="artwork"
            size={128}
            alt={activePokemon.name}
          />
        </div>
      </div>

      {state.stage === 'choose' ? (
        <div className="gba-dialog p-3">
          <TeamChoice onChoose={flow.chooseMember} />
        </div>
      ) : null}

      {state.stage === 'question' ||
      state.stage === 'feedback' ||
      state.stage === 'attack' ? (
        <div className="gba-dialog flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-[family-name:var(--font-label)] text-[12px] text-muted">
              {member ? `${member.name} answers` : 'Answer'}
            </p>
            <p className="font-[family-name:var(--font-label)] text-[12px] text-muted">
              {warden.name} · {ROLE_LABEL[state.wardenIndex]}
            </p>
          </div>
          {state.question ? (
            <QuestionBody
              key={state.question.factKey}
              question={state.question}
              feedback={state.feedback}
              onSubmit={flow.submitAnswer}
            />
          ) : null}
          {state.stage === 'attack' && state.attack ? (
            <p
              aria-live="polite"
              className="rounded-md border-2 border-text bg-dominant px-3 py-2 font-[family-name:var(--font-label)] text-[13px] leading-[1.4] text-text"
            >
              {state.attack.tier === 'super'
                ? 'Super effective! 2 hearts.'
                : state.attack.damage === 0
                  ? 'No effect — try another teammate!'
                  : state.attack.tier === 'resist'
                    ? 'Not very effective… 1 heart.'
                    : 'A solid hit! 1 heart.'}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function Result({ flow }: { flow: ReturnType<typeof useDuelFlow> }) {
  const result = useDuelStore((state) => state.result)
  const lurePending = useProgressStore((state) => state.quests.lurePending)
  const win = result === 'win'
  return (
    <div className="gba-dialog my-auto w-full max-w-sm p-5 text-center">
      <img
        src={badgeUrl}
        alt={win ? 'Green Trail Badge' : ''}
        aria-hidden={win ? undefined : true}
        className={win ? 'mx-auto size-16 pixelated' : 'mx-auto size-16 pixelated grayscale opacity-50'}
      />
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-[24px] font-bold leading-[1.2] text-text">
        {win ? 'Green Trail earned!' : 'The trail keeps its secrets.'}
      </h2>
      <p className="mt-2 font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text">
        {win ? FOREST_WARDEN.win : FOREST_WARDEN.lose}
      </p>
      {win ? (
        <>
          <p className="mt-3 font-[family-name:var(--font-label)] text-[14px] font-semibold text-text">
            {FOREST_WARDEN.badgeName}
          </p>
          {lurePending ? (
            <p className="mt-2 rounded-md border-2 border-accent bg-surface px-3 py-2 font-[family-name:var(--font-label)] text-[13px] leading-[1.4] text-text">
              A rare Pokémon is waiting for your next wild encounter.
            </p>
          ) : null}
        </>
      ) : null}
      <div className="mt-5 flex flex-col gap-2">
        {win ? (
          <PixelButton variant="primary" className="w-full" onClick={flow.close}>
            Continue
          </PixelButton>
        ) : (
          <>
            <PixelButton variant="primary" className="w-full" onClick={flow.retry}>
              Try Again
            </PixelButton>
            <PixelButton variant="secondary" className="w-full" onClick={flow.leave}>
              Leave
            </PixelButton>
          </>
        )}
      </div>
    </div>
  )
}

/** Full-screen duel overlay; idle renders nothing. */
export function DuelOverlay() {
  const stage = useDuelStore((state) => state.stage)
  const flow = useDuelFlow()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (stage === 'idle') {
      const previous = previousFocusRef.current
      previousFocusRef.current = null
      if (previous?.isConnected) previous.focus()
      return
    }
    if (previousFocusRef.current === null) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialogRef.current?.focus()
    }
  }, [stage])

  const labelledBy = stage === 'intro' ? 'duel-intro-heading' : 'duel-stage-heading'
  const heading =
    stage === 'intro' ? `Forest Duel with ${FOREST_WARDEN.name}` : 'Forest Duel'

  if (stage === 'idle') return null
  const showArena = stage !== 'intro' && stage !== 'result' && stage !== 'error'

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      tabIndex={-1}
      data-arena={showArena ? 'forest' : undefined}
      className="encounter-scrim fixed inset-0 z-30 flex flex-col items-center overflow-y-auto overscroll-contain bg-cover bg-center px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]"
      style={
        showArena
          ? {
              backgroundImage: `linear-gradient(rgba(26, 51, 36, 0.55), rgba(26, 51, 36, 0.55)), url(${arenaUrl})`,
            }
          : undefined
      }
    >
      <h2 id={labelledBy} className="sr-only">
        {heading}
      </h2>
      {stage === 'intro' ? (
        <Intro flow={flow} />
      ) : stage === 'result' ? (
        <Result flow={flow} />
      ) : stage === 'error' ? (
        <div className="gba-dialog my-auto w-full max-w-sm p-4">
          <h2 className="font-[family-name:var(--font-display)] text-[22px] font-bold text-text">
            That duel got stuck.
          </h2>
          <p className="mt-2 font-[family-name:var(--font-body)] text-[16px] text-text">
            A team member could not load. Try again or leave the trail.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <PixelButton variant="primary" onClick={flow.retry}>
              Try Again
            </PixelButton>
            <PixelButton variant="secondary" onClick={flow.leave}>
              Leave
            </PixelButton>
          </div>
        </div>
      ) : (
        <Arena flow={flow} />
      )}
    </div>
  )
}
