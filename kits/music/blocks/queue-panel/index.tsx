/*!
 * Local addition: the music app's queue, on modo-ui's Sortable.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import EmptyState from '@justanarthur/modo-ui/components/feedback/empty-state'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Sortable from '@justanarthur/modo-ui/primitives/layout/sortable'
import Equalizer from '@justanarthur/modo-ui-notch/components/indicators/equalizer'
import { ListMusic, X } from 'lucide-react'
import Artwork from '../../components/media/artwork'
import { artistNames, formatDuration } from '../../lib/format'
import type { Queue, QueueEntry, Track } from '../../lib/types'

interface QueuePanelProps {
  /** What plays now, then what plays next. */
  queue: Queue
  /** The current track plays (its bars dance) or is paused. Defaults to `true`. */
  playing?: boolean
  /** Called with the up-next entry ids in their new order, after every move. */
  onReorder?: (order: string[]) => void
  /** Called when an up-next row is pressed: play from there. */
  onPlayEntry?: (entry: QueueEntry, index: number) => void
  /** Called when an entry's remove button is pressed; without it, no button. */
  onRemove?: (entry: QueueEntry) => void
  /** Called when Clear is pressed; without it, no button. */
  onClear?: () => void
  /** The heading over the list, or `false` for none (the pane's own title names it). Defaults to `'Queue'`. */
  title?: string | false
  /** Classes for the panel. */
  className?: string
}

function TrackLine({ track }: { track: Track }) {
  return (
    <>
      <Artwork src={track.artwork} className="size-10" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-modo-body weight-modo-medium text-modo-foreground">{track.title}</span>
        <span className="truncate text-modo-caption text-modo-muted-foreground">{artistNames(track.artists)}</span>
      </span>
    </>
  )
}

/**
 * The queue as a side panel: what plays now, then up next, which drags to
 * reorder.
 *
 * Now playing is one row with the notch kit's level bars beside its length.
 * Up next is modo-ui's Sortable: drag a row by its grip, or focus the grip
 * and move it with Space and the arrow keys (Escape puts it back), each move
 * announced; `onReorder` gets the entry ids in their new order. Pressing a
 * row plays from it; its ✕ removes it. Entries have ids of their own, so the
 * same song can sit in the queue twice.
 *
 * @example {@include ./examples.mdx}
 */
export default function QueuePanel({
  queue,
  playing = true,
  onReorder,
  onPlayEntry,
  onRemove,
  onClear,
  title = 'Queue',
  className,
}: QueuePanelProps) {
  const { current, upNext } = queue

  if (!current && !upNext.length)
    return (
      <div className={cn('flex flex-col p-4', className)}>
        <EmptyState
          icon={ListMusic}
          title="The queue is empty"
          description="Play a song, an album or a playlist and what comes next shows here."
          size="compact"
        />
      </div>
    )

  return (
    <div className={cn('flex min-w-0 flex-col gap-4 p-4', className)}>
      {title && <h2 className="text-modo-title text-modo-foreground">{title}</h2>}

      {current && (
        <section aria-label="Now playing" className="flex flex-col gap-1">
          <h3 className="text-modo-caption text-modo-muted-foreground">Now playing</h3>
          <div className="flex h-14 items-center gap-3 px-1">
            <TrackLine track={current} />
            <Equalizer playing={playing} label={playing ? 'Playing' : 'Paused'} />
            <span className="w-10 shrink-0 text-right text-modo-caption tabular-nums text-modo-muted-foreground">
              {formatDuration(current.duration)}
            </span>
          </div>
        </section>
      )}

      {upNext.length > 0 && (
        <section aria-label="Up next" className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <h3 className="text-modo-caption text-modo-muted-foreground">Up next</h3>
            {onClear && (
              <Button variant="tertiary" size="compact" onClick={onClear}>
                Clear
              </Button>
            )}
          </div>
          <Sortable
            label="Up next"
            handle
            className="gap-1"
            order={upNext.map(e => e.id)}
            onOrderChange={onReorder}
            items={upNext.map((entry, i) => ({
              id: entry.id,
              label: entry.track.title,
              content: (
                <div className="flex h-14 items-center gap-1">
                  <Sortable.Handle />
                  <button
                    type="button"
                    onClick={() => onPlayEntry?.(entry, i)}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-modo-box px-1 text-left outline-none focus-visible:ring-1 focus-visible:ring-modo-focus-ring"
                  >
                    <TrackLine track={entry.track} />
                    <span className="w-10 shrink-0 text-right text-modo-caption tabular-nums text-modo-muted-foreground">
                      {formatDuration(entry.track.duration)}
                    </span>
                  </button>
                  {onRemove && (
                    <Button
                      variant="ghost"
                      size="icon-compact"
                      aria-label={`Remove ${entry.track.title}`}
                      onClick={() => onRemove(entry)}
                    >
                      <X />
                    </Button>
                  )}
                </div>
              ),
            }))}
          />
        </section>
      )}
    </div>
  )
}

export type { QueuePanelProps }
export { QueuePanel }
