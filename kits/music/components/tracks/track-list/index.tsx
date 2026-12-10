/*!
 * Local addition: a list of songs for the music kit's albums, playlists,
 * artists, library and search.
 */

'use client'

import EmptyState from '@justanarthur/modo-ui/components/feedback/empty-state'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import FluidHover from '@justanarthur/modo-ui/primitives/systems/fluid-hover'
import Equalizer from '@justanarthur/modo-ui-notch/components/indicators/equalizer'
import { Music } from 'lucide-react'
import type { ReactNode } from 'react'
import { artistNames, formatDuration } from '../../../lib/format'
import type { Track } from '../../../lib/types'
import Artwork from '../../media/artwork'

type TrackListLead = 'artwork' | 'number' | 'none'

interface TrackListProps {
  /** The songs, in order. */
  tracks: Track[]
  /** Called when a row is pressed, with the track and its place in `tracks`. */
  onPlay?: (track: Track, index: number) => void
  /** The id of the track that plays now: its row shows the level bars. */
  currentId?: string
  /** The current track plays (the bars dance) or is paused (they settle). Defaults to `true`. */
  playing?: boolean
  /** What leads each row: the track's artwork, its number (an album) or nothing. Defaults to `'artwork'`. */
  lead?: TrackListLead
  /** Shows the album column. Defaults to `true`. */
  showAlbum?: boolean
  /** Shows the artists under each title. Defaults to `true`. */
  showArtists?: boolean
  /** Still loading: placeholder rows instead of the tracks. Defaults to `false`. */
  loading?: boolean
  /** How many placeholder rows while loading. Defaults to `8`. */
  skeletonRows?: number
  /** What shows when there are no tracks. Defaults to an EmptyState saying so. */
  empty?: ReactNode
  /** The list's accessible name. Defaults to `'Songs'`. */
  label?: string
  /** Classes for the list. */
  className?: string
}

function SkeletonRows({ count, lead, showAlbum }: { count: number; lead: TrackListLead; showAlbum: boolean }) {
  return (
    <div aria-hidden className="flex flex-col gap-1">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="flex h-14 items-center gap-3 px-3">
          {lead === 'artwork' && <Skeleton className="size-10 rounded-modo-box" />}
          {lead === 'number' && <Skeleton className="h-3 w-4 rounded-full" />}
          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-2/5 rounded-full" />
            <Skeleton className="h-3 w-1/4 rounded-full" />
          </span>
          {showAlbum && <Skeleton className="hidden h-3 w-1/5 rounded-full @2xl:block" />}
          <Skeleton className="h-3 w-8 rounded-full" />
        </span>
      ))}
    </div>
  )
}

/**
 * Songs, one row each: what leads it (its artwork, or its number on an
 * album), its title and artists, its album and its length.
 *
 * A row is one button that plays the track (`onPlay`, with its index, so a
 * host can play the list from there). The rows share one fluid highlight.
 * The track that plays now (`currentId`) carries the notch kit's level bars,
 * dancing while it plays and settling when paused; on a numbered list they
 * take the number's place, and beside artwork they sit before the length, so
 * the artwork is never covered. The album column folds away when the list is
 * narrow (a container query). `loading` draws placeholder rows on the same
 * height; an empty list shows `empty`.
 *
 * @example {@include ./examples.mdx}
 */
export default function TrackList({
  tracks,
  onPlay,
  currentId,
  playing = true,
  lead = 'artwork',
  showAlbum = true,
  showArtists = true,
  loading = false,
  skeletonRows = 8,
  empty,
  label = 'Songs',
  className,
}: TrackListProps) {
  if (loading)
    return (
      <div className={cn('@container', className)}>
        <SkeletonRows count={skeletonRows} lead={lead} showAlbum={showAlbum} />
      </div>
    )

  if (!tracks.length)
    return (
      <div className={className}>
        {empty ?? <EmptyState icon={Music} title="No songs" description="Nothing here yet." size="compact" />}
      </div>
    )

  return (
    <div className={cn('@container', className)}>
      <FluidHover aria-label={label} role="list" className="flex flex-col gap-1">
        {tracks.map((track, i) => {
          const current = track.id === currentId
          const bars = <Equalizer playing={playing} bars={4} label={playing ? 'Playing' : 'Paused'} />
          return (
            <FluidHover.Item
              key={`${track.id}-${i}`}
              index={i}
              role="listitem"
              aria-current={current || undefined}
              onClick={() => onPlay?.(track, i)}
              className="h-14 justify-start gap-3 px-3 text-left"
            >
              {lead === 'number' && (
                <span className="flex w-5 shrink-0 justify-center text-modo-caption tabular-nums text-modo-muted-foreground">
                  {current ? bars : i + 1}
                </span>
              )}
              {lead === 'artwork' && <Artwork src={track.artwork} className="size-10" />}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-modo-body weight-modo-medium text-modo-foreground">{track.title}</span>
                  {track.explicit && (
                    <span
                      role="img"
                      aria-label="Explicit"
                      className="shrink-0 rounded-modo-glyph bg-modo-active px-1 text-modo-micro text-modo-muted-foreground"
                    >
                      E
                    </span>
                  )}
                </span>
                {showArtists && (
                  <span className="truncate text-modo-caption text-modo-muted-foreground">
                    {artistNames(track.artists)}
                  </span>
                )}
              </span>
              {showAlbum && (
                <span className="hidden w-1/4 min-w-0 truncate text-modo-caption text-modo-muted-foreground @2xl:block">
                  {track.album?.title}
                </span>
              )}
              {current && lead !== 'number' && bars}
              <span className="w-11 shrink-0 text-right text-modo-caption tabular-nums text-modo-muted-foreground">
                {formatDuration(track.duration)}
              </span>
            </FluidHover.Item>
          )
        })}
      </FluidHover>
    </div>
  )
}

export type { TrackListLead, TrackListProps }
export { TrackList }
