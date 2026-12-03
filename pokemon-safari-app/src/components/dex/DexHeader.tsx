import { ScreenTitle } from '@/components/ScreenTitle'
import { typeColors, typeLabel } from '@/data/typeColors'
import type { DexFilterState, DexModeFilter, DexStatusFilter } from '@/game/dexFilters'

type DexHeaderProps = {
  seen: number
  caught: number
  denominator: number
  filter: DexFilterState
  onStatusChange: (status: DexStatusFilter) => void
  onModeChange: (mode: DexModeFilter) => void
  onOpenTypePicker: () => void
  /** Chosen Team size for the Dex team button. */
  teamCount?: number
  onOpenTeam?: () => void
  /** Green Trail Badge is derived from the Warden defeat record. */
  badgeEarned?: boolean
  /** Lake and Mountain badges earned from their Wardens. */
  trailBadges?: string[]
}

const STATUS_OPTIONS: { value: DexStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'caught', label: 'Caught' },
  { value: 'missing', label: 'Missing' },
  { value: 'shiny', label: 'Shiny' },
]

/** "All dexes" rather than a second "All": status All already owns that word. */
const MODE_OPTIONS: { value: DexModeFilter; label: string }[] = [
  { value: 'all', label: 'All dexes' },
  { value: 'national', label: 'National' },
  { value: 'mega', label: 'Mega' },
]

type FilterTabProps = {
  pressed: boolean
  label: string
  onClick: () => void
}

/**
 * Underline tab: selection is ink text plus a gold bar, never a filled pill, so
 * a rail of filters reads as text and the only "selected" language on screen is
 * the one the bottom nav already uses. 44px tall keeps the touch target.
 */
function FilterTab({ pressed, label, onClick }: FilterTabProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={[
        'inline-flex min-h-11 shrink-0 items-center rounded-full px-3',
        'font-[family-name:var(--font-label)] text-[13px] leading-none touch-manipulation',
        'transition-colors duration-150 ease-out motion-reduce:transition-none',
        pressed ? 'text-text' : 'text-muted active:bg-text/10',
      ].join(' ')}
    >
      <span className="relative">
        {label}
        {pressed ? (
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 inset-x-0 h-[3px] rounded-full bg-accent"
          />
        ) : null}
      </span>
    </button>
  )
}

function StatCell({
  label,
  value,
  ariaLabel,
}: {
  label: string
  value: string
  ariaLabel: string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex min-w-0 items-baseline gap-2 px-3 py-2"
    >
      <span aria-hidden="true" className="text-[12px] leading-none text-muted">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="whitespace-nowrap font-[family-name:var(--font-numeral)] text-[18px] leading-none tracking-[0.02em] text-text"
      >
        {value}
      </span>
    </div>
  )
}

/**
 * Seen/Caught strip, a status tab row, and a mode row ending in the type picker
 * trigger. Counts arrive pre-computed from pure selectors — the header never
 * re-derives reveal rules.
 *
 * The 19 types live behind the trigger (DexTypeSheet): keeping them inline cost
 * three screen-widths of horizontal scrolling and grew with every new filter.
 */
export function DexHeader({
  seen,
  caught,
  denominator,
  filter,
  onStatusChange,
  onModeChange,
  onOpenTypePicker,
  teamCount = 0,
  onOpenTeam,
  badgeEarned = false,
  trailBadges = [],
}: DexHeaderProps) {
  const completePct = denominator > 0 ? Math.round((caught / denominator) * 100) : 0

  return (
    <header className="shrink-0 bg-dominant px-4 pb-3 pt-[max(8px,env(safe-area-inset-top))]">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <ScreenTitle>Pokédex</ScreenTitle>
          {onOpenTeam ? (
            <button
              type="button"
              onClick={onOpenTeam}
              aria-label={`Team ${teamCount}/3`}
              aria-haspopup="dialog"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[4px] border-2 border-text bg-surface px-3 font-[family-name:var(--font-label)] text-[13px] leading-none text-text shadow-[2px_2px_0_#1a3324] touch-manipulation active:scale-95 motion-reduce:active:scale-100"
            >
              <span>Team</span>
              <span className="font-[family-name:var(--font-numeral)] text-[13px] text-muted">
                {teamCount}/3
              </span>
            </button>
          ) : null}
        </div>

        {badgeEarned ? (
          <div
            role="status"
            aria-label="Green Trail Badge earned"
            className="flex items-center gap-2 rounded-[4px] border-2 border-text bg-surface px-2.5 py-2 shadow-[2px_2px_0_#1a3324]"
          >
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-text bg-accent font-[family-name:var(--font-label)] text-[13px] leading-none text-text"
            >
              ★
            </span>
            <span className="font-[family-name:var(--font-label)] text-[13px] font-medium leading-[1.3] text-text">
              Green Trail Badge
            </span>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-md border-2 border-text bg-surface shadow-[3px_3px_0_#1a3324]">
          <div className="grid grid-cols-2 divide-x-2 divide-text/25">
            <StatCell
              label="Seen"
              value={`${seen}/${denominator}`}
              ariaLabel={`Seen ${seen} of ${denominator}`}
            />
            <StatCell
              label="Caught"
              value={`${caught}/${denominator}`}
              ariaLabel={`Caught ${caught} of ${denominator}`}
            />
          </div>
          <div className="flex items-center gap-2.5 px-3 pb-2.5">
            <div
              role="progressbar"
              aria-label="Pokédex completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completePct}
              className="h-2 min-w-0 flex-1 overflow-hidden rounded-full border border-text/35 bg-dominant"
            >
              <div
                className="h-full origin-left bg-accent transition-transform duration-200 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${completePct / 100})` }}
              />
            </div>
            <span className="font-[family-name:var(--font-numeral)] text-[13px] leading-none text-text">
              {completePct}%
            </span>
          </div>
        </div>

        <div className="scroll-fade-x -mx-4 overflow-x-auto px-4 pb-1">
          <div
            className="flex items-center gap-0.5"
            role="group"
            aria-label="Dex status filter"
          >
            {STATUS_OPTIONS.map((opt) => (
              <FilterTab
                key={opt.value}
                label={opt.label}
                pressed={filter.status === opt.value}
                onClick={() => onStatusChange(opt.value)}
              />
            ))}
          </div>
        </div>

        <div className="scroll-fade-x -mx-4 overflow-x-auto px-4 pb-1">
          <div className="flex items-center gap-1">
            <div
              className="flex shrink-0 items-center gap-0.5"
              role="group"
              aria-label="Dex mode filter"
            >
              {MODE_OPTIONS.map((opt) => (
                <FilterTab
                  key={opt.value}
                  label={opt.label}
                  pressed={filter.mode === opt.value}
                  onClick={() => onModeChange(opt.value)}
                />
              ))}
            </div>
            <span
              aria-hidden="true"
              className="mx-1 h-4 w-0.5 shrink-0 rounded-full bg-text/15"
            />
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={onOpenTypePicker}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 font-[family-name:var(--font-label)] text-[13px] leading-none text-text touch-manipulation active:bg-text/10"
            >
              {filter.type ? (
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: typeColors[filter.type] }}
                />
              ) : null}
              <span className={filter.type ? undefined : 'text-muted'}>
                {filter.type ? typeLabel(filter.type) : 'All types'}
              </span>
              <span aria-hidden="true" className="text-[10px] leading-none text-muted">
                ▾
              </span>
            </button>
          </div>
        </div>

        {trailBadges.map((badge) => (
          <div
            key={badge}
            role="status"
            aria-label={`${badge} earned`}
            className="flex items-center gap-2 rounded-[4px] border-2 border-text bg-surface px-2.5 py-2 shadow-[2px_2px_0_#1a3324]"
          >
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-text bg-secondary font-[family-name:var(--font-label)] text-[13px] leading-none text-text"
            >
              ★
            </span>
            <span className="font-[family-name:var(--font-label)] text-[13px] font-medium leading-[1.3] text-text">
              {badge}
            </span>
          </div>
        ))}

        {caught === 0 ? (
          <p className="font-[family-name:var(--font-label)] text-[13px] leading-[1.4] text-muted">
            Catch Pokémon in the grass to fill your Pokédex.
          </p>
        ) : null}
      </div>
    </header>
  )
}
