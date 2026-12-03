import { useEffect, useRef, useState, type CSSProperties } from 'react'
import arenaUrl from '@/assets/overlays/forest-arena.svg'
import lakeArenaUrl from '@/assets/overlays/lake-arena.jpg'
import mountainArenaUrl from '@/assets/overlays/mountain-arena.jpg'
import badgeUrl from '@/assets/overlays/trail-badge.png'
import { LegendReward } from '@/components/duel/LegendReward'
import { PixelButton } from '@/components/PixelButton'
import { PokemonSprite } from '@/components/PokemonSprite'
import { TeamSheet } from '@/components/dex/TeamSheet'
import { QuestionBody } from '@/components/questions/QuestionBody'
import { BIOMES } from '@/data/biomes'
import { typeColors, typeLabel } from '@/data/typeColors'
import { wardenPortrait } from '@/data/wardenArt'
import { FOREST_WARDEN, wardenById, type WardenDef } from '@/data/wardens'
import { effectiveness, tierFor } from '@/game/duel'
import { useDuelFlow } from '@/hooks/useDuelFlow'
import { prefersReducedMotion } from '@/hooks/useMapCamera'
import { getPokemon } from '@/services/pokeapi/cache'
import { useDexStore } from '@/store/dexStore'
import { useDuelStore } from '@/store/duelStore'
import { useProgressStore } from '@/store/progressStore'
import type { BiomeId } from '@/types/map'
import type { PokemonDto } from '@/types/pokemon'

const ROLE_LABEL = ['Lead', 'Mid', 'Ace'] as const

/** Badge art is one green sprite; each trail shifts it into its own metal. */
const BADGE_FILTER: Record<BiomeId, string | undefined> = {
  forest: undefined,
  lake: 'hue-rotate(150deg) saturate(1.1)',
  mountain: 'grayscale(1) sepia(0.5) saturate(1.4)',
}

function tryGetPokemon(id: number): PokemonDto | null {
  try {
    return getPokemon(id)
  } catch {
    return null
  }
}

/** 7×6 pixel heart from the Forest Duel prototype; filled hearts take the
 * Warden red or the player gold, empty ones stay paper with an ink outline. */
const HEART_PATH = 'M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z'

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
    <div
      className="flex items-center gap-[3px]"
      role="img"
      aria-label={`${label}: ${count} of ${max} ${max === 1 ? 'heart' : 'hearts'}`}
    >
      {Array.from({ length: max }, (_, index) => (
        <svg
          key={index}
          viewBox="0 0 7 6"
          aria-hidden="true"
          className={[
            'h-3 w-[14px] overflow-visible',
            index < count
              ? tone === 'warden'
                ? 'text-destructive'
                : 'text-accent'
              : 'text-[rgba(26,51,36,0.12)]',
          ].join(' ')}
        >
          <path
            d={HEART_PATH}
            fill="currentColor"
            stroke="var(--color-text)"
            strokeWidth={0.6}
          />
        </svg>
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

function WardenTeamCards({ warden }: { warden: WardenDef }) {
  return (
    <div className="grid grid-cols-3 gap-2" aria-label={`${warden.shortName}'s team`}>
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
  warden,
  onEdit,
}: {
  team: number[]
  warden: WardenDef
  onEdit: () => void
}) {
  const wardens = warden.team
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

function Intro({ flow, warden }: { flow: ReturnType<typeof useDuelFlow>; warden: WardenDef }) {
  const team = useProgressStore((state) => state.team.speciesIds)
  const dex = useDexStore((state) => state.dex)
  const [editing, setEditing] = useState(false)
  const biome = BIOMES[warden.biome]

  return (
    <>
      <div className="gba-dialog my-auto flex max-h-[calc(100dvh-2.5rem)] w-full max-w-sm flex-col overflow-hidden">
        <div className="encounter-stage flex shrink-0 items-center gap-3 border-b-2 border-text px-4 py-4">
          <img
            src={wardenPortrait(warden.id)}
            alt=""
            aria-hidden="true"
            className="pixelated h-20 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-label)] text-[12px] uppercase tracking-[0.12em] text-muted">
              {biome.name} Warden
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-[1.1] text-text">
              {warden.name}
            </h2>
            <p className="font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-muted">
              {warden.title}
            </p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4">
          <blockquote className="border-l-2 border-accent pl-3 font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text">
            “{warden.intro}”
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

          <WardenTeamCards warden={warden} />
          <PlayerTeamCards team={team} warden={warden} onEdit={() => setEditing(true)} />
        </div>

        {/* Pinned actions: the card scrolls, so Leave never falls below the fold. */}
        <div className="flex shrink-0 flex-col gap-2 border-t-2 border-text p-4">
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
  warden,
}: {
  flow: ReturnType<typeof useDuelFlow>
  warden: WardenDef
}) {
  const state = useDuelStore()
  const active = warden.team[state.wardenIndex]
  const activePokemon = active ? tryGetPokemon(active.speciesId) : null
  const member =
    state.memberIndex !== null ? tryGetPokemon(state.team[state.memberIndex] ?? -1) : null
  const playerPokemon = member ?? (state.team.length > 0 ? tryGetPokemon(state.team[0] ?? -1) : null)
  const biome = BIOMES[warden.biome]

  if (!active || !activePokemon) {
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
    <div className="flex min-h-full w-full max-w-sm flex-col">
      {/* The arena itself: no frame, no clipping — the biome backdrop is the
          stage and each fighter stands on its clearing. Front sprites face
          left, so the left fighter is mirrored and the right one is not:
          both end up facing the centre and each other. */}
      <div className="relative min-h-[340px] flex-1" data-testid="duel-field">
        <p className="absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#e9e2c4]/50 bg-[#0d160f]/85 px-3 py-1 font-[family-name:var(--font-label)] text-[10px] uppercase tracking-[0.12em] text-[#f5efd8]">
          {biome.name} · Round {state.wardenIndex + 1} of 3
        </p>

        {/* Warden trainer, standing behind the right-hand fighter. */}
        <img
          src={wardenPortrait(warden.id)}
          alt=""
          aria-hidden="true"
          className="pixelated absolute bottom-[136px] right-2 h-20 w-auto drop-shadow-[0_3px_0_rgba(2,8,5,0.55)]"
        />

        {/* Warden side: plate top-right, lead Pokémon lower-right. */}
        <div className="absolute right-0 top-9 z-10 w-[47%] rounded-md border border-[#e9e2c4]/50 bg-[#0d160f]/88 px-2 py-1.5 text-right">
          <p className="font-[family-name:var(--font-label)] text-[9px] uppercase tracking-[0.12em] text-[#c9c2a4]">
            {ROLE_LABEL[state.wardenIndex]} · Warden
          </p>
          <p className="truncate font-[family-name:var(--font-display)] text-[15px] font-bold leading-[1.15] text-[#f5efd8]">
            {activePokemon.name}
          </p>
          <div className="mt-1 flex items-center justify-between gap-1">
            <Hearts
              count={state.wardenHearts}
              max={active.hearts}
              label={`${activePokemon.name} hearts`}
              tone="warden"
            />
            <span className="flex shrink-0 gap-0.5">
              {activePokemon.types.map((type) => (
                <MiniType key={type} type={type} />
              ))}
            </span>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 drop-shadow-[0_4px_0_rgba(2,8,5,0.5)]">
          <span
            aria-hidden="true"
            className="absolute bottom-[22px] left-1/2 h-2 w-16 -translate-x-1/2 rounded-full bg-black/35 blur-[2px]"
          />
          <PokemonSprite
            pokemon={activePokemon}
            variant="pixel"
            size={128}
            alt={activePokemon.name}
          />
        </div>

        <span className="absolute bottom-[53px] left-1/2 z-10 -translate-x-1/2 rounded-[4px] border border-[#e9e2c4]/60 bg-[#0d160f]/90 px-2 py-1 font-[family-name:var(--font-numeral)] text-[13px] leading-none text-[#f5efd8]">
          VS
        </span>

        {/* Player side: fighter lower-left, plate top-left. */}
        {playerPokemon ? (
          <div className="absolute bottom-0 left-0 -scale-x-100 drop-shadow-[0_4px_0_rgba(2,8,5,0.5)]">
            <span
              aria-hidden="true"
              className="absolute bottom-[22px] left-1/2 h-2 w-20 -translate-x-1/2 rounded-full bg-black/35 blur-[2px]"
            />
            <PokemonSprite
              pokemon={playerPokemon}
              variant="pixel"
              size={128}
              alt={playerPokemon.name}
            />
          </div>
        ) : null}
        <div className="absolute left-0 top-9 z-10 w-[47%] rounded-md border border-[#e9e2c4]/50 bg-[#0d160f]/88 px-2 py-1.5">
          <p className="font-[family-name:var(--font-label)] text-[9px] uppercase tracking-[0.12em] text-[#c9c2a4]">
            You
          </p>
          <p className="truncate font-[family-name:var(--font-display)] text-[15px] font-bold leading-[1.15] text-[#f5efd8]">
            {playerPokemon?.name ?? 'Your team'}
          </p>
          <div className="mt-1 flex items-center justify-between gap-1">
            <Hearts count={state.playerHearts} max={3} label="Your hearts" tone="player" />
            <span className="flex shrink-0 gap-0.5">
              {playerPokemon?.types.map((type) => (
                <MiniType key={type} type={type} />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Prompt tray: low on the screen and compact, so the arena keeps the height. */}
      <div className="relative z-20 mt-2 shrink-0">
        {state.stage === 'choose' ? (
          <div className="gba-dialog p-3">
            <TeamChoice onChoose={flow.chooseMember} />
          </div>
        ) : null}

        {state.stage === 'question' ||
        state.stage === 'feedback' ||
        state.stage === 'attack' ? (
          <div className="gba-dialog flex flex-col gap-2 p-3 shadow-[0_-3px_0_rgba(26,51,36,0.3)]">
            <div className="flex items-center justify-between gap-2">
              <p className="font-[family-name:var(--font-label)] text-[11px] text-muted">
                {member ? `${member.name} answers` : 'Answer'}
              </p>
              <p className="font-[family-name:var(--font-label)] text-[11px] text-muted">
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
            {/* No extra attack callout: QuestionBody's feedback line already
                states the effectiveness once, during both feedback and attack. */}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Result({ flow, warden }: { flow: ReturnType<typeof useDuelFlow>; warden: WardenDef }) {
  const result = useDuelStore((state) => state.result)
  const reward = useDuelStore((state) => state.reward)
  const lurePending = useProgressStore((state) => state.quests.lurePending)
  const win = result === 'win'
  const badgeShort = warden.badgeName.replace(/ Badge$/, '')
  const reduce = prefersReducedMotion()
  // The card fades itself out, then the legendary card takes its place, so the
  // badge and the reward read as one continuous moment instead of a hard cut.
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(
      () => useDuelStore.getState().showReward(),
      reduce ? 0 : 140,
    )
    return () => window.clearTimeout(timer)
  }, [leaving, reduce])

  function continueFromWin() {
    if (!reward) {
      flow.close()
      return
    }
    if (reduce) {
      useDuelStore.getState().showReward()
      return
    }
    setLeaving(true)
  }

  return (
    <div
      className="duel-result-card gba-dialog my-auto w-full max-w-sm p-5 text-center"
      data-leaving={leaving}
    >
      <img
        src={badgeUrl}
        alt={win ? warden.badgeName : ''}
        aria-hidden={win ? undefined : true}
        style={{ filter: BADGE_FILTER[warden.biome] }}
        className={win ? 'mx-auto size-16 pixelated' : 'mx-auto size-16 pixelated grayscale opacity-50'}
      />
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-[24px] font-bold leading-[1.2] text-text">
        {win ? `${badgeShort} earned!` : 'The trail keeps its secrets.'}
      </h2>
      <p className="mt-2 font-[family-name:var(--font-body)] text-[16px] leading-[1.5] text-text">
        {win ? warden.win : warden.lose}
      </p>
      {win ? (
        <>
          <p className="mt-3 font-[family-name:var(--font-label)] text-[14px] font-semibold text-text">
            {warden.badgeName}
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
          <PixelButton
            variant="primary"
            className="w-full"
            disabled={leaving}
            onClick={continueFromWin}
          >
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

/**
 * Each arena's own art, positioned so the clearing sits under the fighters.
 * The stone ring is drawn low in its 720×1280 plate, so the Mountain art is
 * lifted and slightly zoomed rather than letting Rook fight in the trees.
 */
const ARENA_ART: Record<BiomeId, { url: string; size: string; position: string }> = {
  forest: { url: arenaUrl, size: 'cover', position: 'center bottom' },
  lake: { url: lakeArenaUrl, size: 'cover', position: 'center 46%' },
  mountain: { url: mountainArenaUrl, size: 'auto 110%', position: 'center 60%' },
}

/** Biome arena: each trail fights on its own ground. */
function arenaStyle(warden: WardenDef): CSSProperties {
  const art = ARENA_ART[warden.biome]
  return {
    // Prototype vignette over the biome plate so the plates and sprites read.
    backgroundImage: `radial-gradient(ellipse at 50% 43%, transparent 34%, rgba(2, 8, 5, 0.55) 100%), url(${art.url})`,
    backgroundSize: `cover, ${art.size}`,
    backgroundPosition: `center, ${art.position}`,
    backgroundRepeat: 'no-repeat',
    backgroundColor: '#0b140e',
  }
}

/** Full-screen duel overlay; idle renders nothing. */
export function DuelOverlay() {
  const stage = useDuelStore((state) => state.stage)
  const wardenId = useDuelStore((state) => state.wardenId)
  const reward = useDuelStore((state) => state.reward)
  const flow = useDuelFlow()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const warden = (wardenId ? wardenById(wardenId) : undefined) ?? FOREST_WARDEN
  const biome = BIOMES[warden.biome]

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
    stage === 'intro'
      ? `${biome.name} Duel with ${warden.name}`
      : stage === 'reward'
        ? `${biome.name} legendary reward`
        : `${biome.name} Duel`

  if (stage === 'idle') return null
  const showArena = stage !== 'intro' && stage !== 'result' && stage !== 'error'

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      tabIndex={-1}
      data-arena={showArena ? warden.biome : undefined}
      className="encounter-scrim fixed inset-0 z-30 flex flex-col items-center overflow-y-auto overscroll-contain px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))]"
      style={showArena ? arenaStyle(warden) : undefined}
    >
      <h2 id={labelledBy} className="sr-only">
        {heading}
      </h2>
      {stage === 'intro' ? (
        <Intro flow={flow} warden={warden} />
      ) : stage === 'result' ? (
        <Result flow={flow} warden={warden} />
      ) : stage === 'reward' && reward ? (
        <LegendReward reward={reward} warden={warden} onContinue={flow.close} />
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
        <Arena flow={flow} warden={warden} />
      )}
    </div>
  )
}
