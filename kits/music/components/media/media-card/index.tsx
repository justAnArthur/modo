/*!
 * Local addition: a card for anything a music app can open, for the music
 * kit's shelves and results.
 */

'use client'

import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import FluidHover from '@justanarthur/modo-ui/primitives/systems/fluid-hover'
import { itemSubtitle, itemTitle } from '../../../lib/format'
import type { MediaItem } from '../../../lib/types'
import Artwork from '../artwork'

interface MediaCardProps {
  /** The track, album, playlist or artist. */
  item: MediaItem
  /** Called when the card is pressed: open the album, playlist or artist, or play the track. */
  onSelect?: (item: MediaItem) => void
  /** The line under the title. Defaults to the item's kind and who made it. */
  subtitle?: string
  /** Classes for the card, such as its width. Defaults to `'w-40'`. */
  className?: string
}

interface MediaCardSkeletonProps {
  /** An artist's round portrait. Defaults to `false`. */
  circle?: boolean
  /** Classes for the placeholder, such as its width. Defaults to `'w-40'`. */
  className?: string
}

/** A card still loading: the artwork's square and two lines. */
function MediaCardSkeleton({ circle = false, className = 'w-40' }: MediaCardSkeletonProps) {
  return (
    <span aria-hidden className={cn('flex shrink-0 flex-col gap-2 p-2', className)}>
      <Skeleton className={cn('aspect-square w-full', circle ? 'rounded-full' : 'rounded-modo-box')} />
      <Skeleton className="h-3.5 w-4/5 rounded-full" />
      <Skeleton className="h-3 w-3/5 rounded-full" />
    </span>
  )
}

/**
 * One track, album, playlist or artist as a card: its artwork, its title and
 * a line saying what it is and who made it.
 *
 * The whole card is one button; the artwork stays clean, with no play button
 * over it. An artist's portrait is round, the rest square. Inside a
 * `FluidHover` (a Shelf) the cards share one highlight that melts from card to
 * card; alone, it is a plain button.
 *
 * Statics:
 * - `MediaCard.Skeleton` — a card still loading (`circle` for an artist).
 *
 * @example {@include ./examples.mdx}
 */
const MediaCard = Object.assign(
  function MediaCard({ item, onSelect, subtitle, className = 'w-40' }: MediaCardProps) {
    const title = itemTitle(item)
    return (
      <FluidHover.Item
        onClick={() => onSelect?.(item)}
        className={cn(
          'h-auto shrink-0 flex-col items-stretch justify-start gap-2 whitespace-normal p-2 text-left',
          className,
        )}
      >
        <Artwork src={item.artwork} shape={item.kind === 'artist' ? 'circle' : 'square'} className="w-full" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-modo-body weight-modo-medium text-modo-foreground">{title}</span>
          <span className="truncate text-modo-caption text-modo-muted-foreground">
            {subtitle ?? itemSubtitle(item)}
          </span>
        </span>
      </FluidHover.Item>
    )
  },
  { Skeleton: MediaCardSkeleton },
)

export default MediaCard

export type { MediaCardProps, MediaCardSkeletonProps }
export { MediaCard }
