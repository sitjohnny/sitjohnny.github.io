import { typeColors } from '@/data/typeColors'

type TypeBadgeProps = {
  type: string
  size?: 'default' | 'compact'
}

function displayLabel(type: string): string {
  if (!type) return ''
  return type.charAt(0).toUpperCase() + type.slice(1)
}

export function TypeBadge({ type, size = 'default' }: TypeBadgeProps) {
  const backgroundColor = typeColors[type] ?? '#787878'
  const compact = size === 'compact'

  return (
    <span
      className={[
        'inline-block font-[family-name:var(--font-label)] font-normal leading-tight text-white',
        compact
          ? 'rounded-[3px] px-1 py-0 text-[8.5px]'
          : 'rounded-[4px] px-2 py-0.5 text-[12px]',
      ].join(' ')}
      style={{ backgroundColor }}
    >
      {displayLabel(type)}
    </span>
  )
}
