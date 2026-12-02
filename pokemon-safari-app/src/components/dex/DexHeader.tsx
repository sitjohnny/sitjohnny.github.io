import { ScreenTitle } from '@/components/ScreenTitle'
import { DEX_TYPE_FILTER_OPTIONS } from '@/data/dexFilterCopy'
import { typeColors } from '@/data/typeColors'
import type { DexFilterState, DexModeFilter, DexStatusFilter } from '@/game/dexFilters'

type DexHeaderProps = {
  seen: number
  caught: number
  denominator: number
  filter: DexFilterState
  onStatusChange: (status: DexStatusFilter) => void
  onTypeChange: (type: string | null) => void
  onModeChange: (mode: DexModeFilter) => void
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

function typeChipLabel(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

type FilterChipProps = {
  pressed: boolean
  label: string
  onClick: () => void
  /** Type swatch colour; omit for status/mode chips. */
  swatch?: string
}

/**
 * Borderless chip: only the selected value carries a fill, so a rail of
 * filters reads as text with one highlight instead of a wall of outlined pills.
 * The 44px height keeps the target size the outlined version had.
 */
function FilterChip({ pressed, label, onClick, swatch }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={[
        'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3',
        'font-[family-name:var(--font-label)] text-[13px] leading-none touch-manipulation',
        'transition-colors duration-150 ease-out motion-reduce:transition-none',
        pressed ? 'bg-secondary text-on-secondary' : 'text-muted active:bg-text/10',
      ].join(' ')}
    >
      {swatch ? (
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: swatch }}
        />
      ) : null}
      {label}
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
 * Seen/Caught strip over one merged filter rail, plus labelled type chips.
 * Counts arrive pre-computed from pure selectors — the header never re-derives
 * reveal rules.
 *
 * Four 44px chip rows left almost no grid on a 390px phone, so status and mode
 * share one rail and the whole header stays under 260px.
 */
export function DexHeader({
  seen,
  caught,
  denominator,
  filter,
  onStatusChange,
  onTypeChange,
  onModeChange,
}: DexHeaderProps) {
  const completePct =
    denominator > 0 ? Math.round((caught / denominator) * 100) : 0

  return (
    <header className="shrink-0 bg-dominant px-4 pb-3 pt-[max(8px,env(safe-area-inset-top))]">
      <div className="flex flex-col gap-2">
        <ScreenTitle>Pokédex</ScreenTitle>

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
          <div className="flex items-center gap-1">
            <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Dex status filter">
              {STATUS_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.value}
                  label={opt.label}
                  pressed={filter.status === opt.value}
                  onClick={() => onStatusChange(opt.value)}
                />
              ))}
            </div>
            <span aria-hidden="true" className="mx-1 h-4 w-0.5 shrink-0 rounded-full bg-text/15" />
            <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Dex mode filter">
              {MODE_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.value}
                  label={opt.label}
                  pressed={filter.mode === opt.value}
                  onClick={() => onModeChange(opt.value)}
                />
              ))}
            </div>
          </div>
        </div>

        <div
          className="scroll-fade-x -mx-4 flex gap-1 overflow-x-auto px-4 pb-1"
          role="group"
          aria-label="Dex type filter"
        >
          <FilterChip
            label="All types"
            pressed={filter.type === null}
            onClick={() => onTypeChange(null)}
          />
          {DEX_TYPE_FILTER_OPTIONS.map((type) => (
            <FilterChip
              key={type}
              label={typeChipLabel(type)}
              swatch={typeColors[type]}
              pressed={filter.type === type}
              onClick={() => onTypeChange(type)}
            />
          ))}
        </div>

        {caught === 0 ? (
          <p className="font-[family-name:var(--font-label)] text-[13px] leading-[1.4] text-muted">
            Catch Pokémon in the grass to fill your Pokédex.
          </p>
        ) : null}
      </div>
    </header>
  )
}
