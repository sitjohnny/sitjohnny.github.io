import { useEffect, useRef } from 'react'
import { PixelButton } from '@/components/PixelButton'
import { questTemplateById } from '@/data/questTemplates'
import { FOREST_WARDEN } from '@/data/wardens'
import { countCaught } from '@/game/dex'
import { countSightings } from '@/game/sightings'
import { useDexStore } from '@/store/dexStore'
import { useProgressStore } from '@/store/progressStore'
import type { QuestProgress } from '@/types/save'

type QuestSheetProps = {
  onClose: () => void
}

function StoryStep({
  label,
  detail,
  state,
}: {
  label: string
  detail: string
  state: 'done' | 'current' | 'upcoming'
}) {
  return (
    <li className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className={[
          'mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-text font-[family-name:var(--font-numeral)] text-[11px] leading-none',
          state === 'done'
            ? 'bg-secondary text-on-secondary'
            : state === 'current'
              ? 'bg-accent text-text'
              : 'bg-surface text-muted',
        ].join(' ')}
      >
        {state === 'done' ? '✓' : state === 'current' ? '→' : '·'}
      </span>
      <span className="min-w-0">
        <span className="block font-[family-name:var(--font-body)] text-[14px] font-medium leading-[1.3] text-text">
          {label}
        </span>
        <span className="block font-[family-name:var(--font-label)] text-[12px] leading-[1.3] text-muted">
          {detail}
        </span>
      </span>
    </li>
  )
}

function QuestCard({
  quest,
  onClaim,
}: {
  quest: QuestProgress
  onClaim: (templateId: string) => void
}) {
  const template = questTemplateById(quest.templateId)
  if (!template) return null
  const complete = quest.progress >= quest.target
  const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100))
  return (
    <article className="rounded-md border-2 border-text bg-surface p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-[1.2] text-text">
          {template.title}
        </h3>
        <span className="font-[family-name:var(--font-numeral)] text-[13px] leading-none text-muted">
          {quest.progress}/{quest.target}
        </span>
      </div>
      <p className="mt-1 font-[family-name:var(--font-body)] text-[13px] leading-[1.4] text-text">
        {template.description}
      </p>
      <div
        role="progressbar"
        aria-label={`${template.title} progress`}
        aria-valuemin={0}
        aria-valuemax={quest.target}
        aria-valuenow={quest.progress}
        className="mt-2 h-2 overflow-hidden rounded-full border border-text/35 bg-dominant"
      >
        <div
          className="h-full origin-left bg-secondary transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="font-[family-name:var(--font-label)] text-[12px] leading-[1.3] text-muted">
          {complete ? `Stamp: ${template.reward.stamp}` : 'Keep exploring'}
        </span>
        <PixelButton
          variant={complete ? 'primary' : 'secondary'}
          className="min-h-11 px-3 py-2 text-[14px]"
          disabled={!complete}
          onClick={() => onClaim(quest.templateId)}
        >
          Claim
        </PixelButton>
      </div>
    </article>
  )
}

/** Story + three active Field Quests over the live game. */
export function QuestSheet({ onClose }: QuestSheetProps) {
  const dex = useDexStore((state) => state.dex)
  const quests = useProgressStore((state) => state.quests)
  const defeatedIds = useProgressStore((state) => state.wardens.defeatedIds)
  const claimQuest = useProgressStore((state) => state.claimQuest)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const sightings = useProgressStore((state) => state.sightings)
  const caught = countCaught(dex)
  const caughtOnTrail = countSightings(sightings, FOREST_WARDEN.biome)
  const defeated = defeatedIds.includes(FOREST_WARDEN.id)
  const challengeReady = caughtOnTrail >= FOREST_WARDEN.catchThreshold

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

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-sheet-heading"
      tabIndex={-1}
      className="encounter-scrim absolute inset-0 z-30 flex flex-col items-center overflow-y-auto overscroll-contain px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="gba-dialog my-auto w-full max-w-sm p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="quest-sheet-heading"
              className="font-[family-name:var(--font-display)] text-[24px] font-bold leading-[1.2] text-text"
            >
              Field Quests
            </h2>
            <p className="font-[family-name:var(--font-label)] text-[12px] leading-[1.4] text-muted">
              Stamps {quests.stamps.length} · {caught} catches
            </p>
          </div>
          <button
            type="button"
            aria-label="Close quests"
            onClick={onClose}
            className="touch-target -mr-1 -mt-1 inline-flex size-11 items-center justify-center rounded-md text-[20px] leading-none text-text active:bg-text/10"
          >
            ×
          </button>
        </div>

        <section className="mt-3 rounded-md border-2 border-accent bg-dominant p-3">
          <h3 className="font-[family-name:var(--font-display)] text-[17px] font-bold leading-[1.2] text-text">
            The Green Trail
          </h3>
          <ol className="mt-2 flex flex-col gap-2">
            <StoryStep
              label={`Catch ${FOREST_WARDEN.catchThreshold} Pokémon`}
              detail={`${Math.min(caughtOnTrail, FOREST_WARDEN.catchThreshold)}/${FOREST_WARDEN.catchThreshold} caught on this trail`}
              state={challengeReady ? 'done' : 'current'}
            />
            <StoryStep
              label="Challenge Warden Fern"
              detail={
                challengeReady
                  ? 'Open the Trail Button and talk to Fern.'
                  : `The trail opens at ${FOREST_WARDEN.catchThreshold} catches.`
              }
              state={
                defeated || challengeReady ? (defeated ? 'done' : 'current') : 'upcoming'
              }
            />
            <StoryStep
              label="Defeat the Forest Warden"
              detail={defeated ? 'The Lake road is open.' : 'Win the Forest Duel.'}
              state={defeated ? 'done' : 'upcoming'}
            />
          </ol>
          {quests.lurePending ? (
            <p className="mt-3 rounded-md border-2 border-accent bg-surface px-2 py-1.5 font-[family-name:var(--font-label)] text-[12px] leading-[1.4] text-text">
              Lure ready: your next wild encounter is rare.
            </p>
          ) : null}
        </section>

        <div className="mt-3 flex flex-col gap-2">
          {quests.active.map((quest) => (
            <QuestCard key={quest.templateId} quest={quest} onClaim={claimQuest} />
          ))}
        </div>

        <PixelButton variant="secondary" className="mt-4 w-full" onClick={onClose}>
          Close
        </PixelButton>
      </div>
    </div>
  )
}
