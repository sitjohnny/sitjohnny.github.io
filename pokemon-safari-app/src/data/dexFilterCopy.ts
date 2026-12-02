import { typeColors, typeLabel } from '@/data/typeColors'
import type { DexFilterState } from '@/game/dexFilters'

/** Gen 1 type names for horizontal filter chips (stable order). */
export const DEX_TYPE_FILTER_OPTIONS = Object.keys(typeColors).sort()

const ADJUST_BODY = 'Adjust the filters above to see more entries.'

export function dexFilterEmptyCopy(filter: DexFilterState): {
  heading: string
  body: string
} {
  const type = filter.type ? typeLabel(filter.type) : null

  if (filter.status === 'shiny') {
    return {
      heading: type ? `No shiny ${type} Pokémon yet.` : 'No shiny catches yet.',
      body: 'Catch a shiny in the grass to fill this list.',
    }
  }
  if (filter.status === 'caught') {
    return {
      heading: type ? `No caught ${type} Pokémon yet.` : 'No catches yet.',
      body: 'Catch Pokémon in the grass to fill your Pokédex.',
    }
  }
  if (filter.status === 'missing') {
    return {
      heading: type ? `No missing ${type} Pokémon.` : 'Nothing missing here.',
      body: ADJUST_BODY,
    }
  }
  return {
    heading: type ? `No ${type} Pokémon.` : 'No Pokémon match this filter.',
    body: ADJUST_BODY,
  }
}
