/*!
 * Local addition: a titled row of cards from the music app's Home.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import FluidHover from '@justanarthur/modo-ui/primitives/systems/fluid-hover'
import MediaCard from '../../components/media/media-card'
import type { MediaItem, Shelf } from '../../lib/types'

interface ShelfRowProps {
  /** The shelf: its title, its strapline and its items. */
  shelf: Shelf
  /** Called when a card is pressed. */
  onSelect?: (item: MediaItem) => void
  /** Called when More is pressed; without it, no button. */
  onMore?: (shelf: Shelf) => void
  /** Still loading: a placeholder title and cards. Defaults to `false`. */
  loading?: boolean
  /** Classes for the shelf. */
  className?: string
}

/**
 * One row of Home: a title, then cards that scroll sideways.
 *
 * The cards are MediaCards in one `FluidHover` strip, so a single highlight
 * melts from card to card as the pointer moves, and the strip scrolls
 * natively (trackpad, shift-wheel, or Tab through the cards). A strapline
 * sits over the title when the provider gives one; More opens the whole
 * shelf. `loading` draws the title and six cards as placeholders.
 *
 * @example {@include ./examples.mdx}
 */
export default function ShelfRow({ shelf, onSelect, onMore, loading = false, className }: ShelfRowProps) {
  if (loading)
    return (
      <section aria-hidden className={cn('flex min-w-0 flex-col gap-3', className)}>
        <Skeleton className="mx-2 h-5 w-48 rounded-full" />
        <div className="flex gap-1 overflow-hidden">
          {Array.from({ length: 6 }, (_, i) => (
            <MediaCard.Skeleton key={i} />
          ))}
        </div>
      </section>
    )

  return (
    <section aria-label={shelf.title} className={cn('flex min-w-0 flex-col gap-3', className)}>
      <header className="flex items-end justify-between gap-4 px-2">
        <div className="flex min-w-0 flex-col">
          {shelf.strapline && <span className="text-modo-caption text-modo-muted-foreground">{shelf.strapline}</span>}
          <h2 className="truncate text-modo-title text-modo-foreground">{shelf.title}</h2>
        </div>
        {onMore && (
          <Button variant="tertiary" size="compact" onClick={() => onMore(shelf)}>
            More
          </Button>
        )}
      </header>
      <FluidHover axis="x" className="flex gap-1 overflow-x-auto pb-1">
        {shelf.items.map(item => (
          <MediaCard key={`${item.kind}-${item.id}`} item={item} onSelect={onSelect} />
        ))}
      </FluidHover>
    </section>
  )
}

export type { ShelfRowProps }
export { ShelfRow }
