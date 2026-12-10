/*!
 * Local addition: an album's or a playlist's page in the music app.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import { Pause, Play, Shuffle } from 'lucide-react'
import type { ReactNode } from 'react'
import Artwork from '../../components/media/artwork'
import Credits from '../../components/media/credits'
import TrackList from '../../components/tracks/track-list'
import { artistNames, countLine, kindLabel } from '../../lib/format'
import type { Album, ArtistRef, Playlist, Track } from '../../lib/types'

interface CollectionDetailProps {
  /** The album or the playlist. */
  collection: Album | Playlist
  /** Its songs, in order. */
  tracks: Track[]
  /** Called when Play is pressed, or Pause while this collection plays. */
  onPlay?: () => void
  /** Called when Shuffle is pressed; without it, no button. */
  onShuffle?: () => void
  /** Called when a row is pressed, with the track and its place in `tracks`. */
  onPlayTrack?: (track: Track, index: number) => void
  /** Called when an album's artist is pressed. */
  onOpenArtist?: (artist: ArtistRef) => void
  /** The id of the track that plays now. */
  currentId?: string
  /** This collection plays: Play reads Pause. Defaults to `false`. */
  playing?: boolean
  /** More actions after Shuffle, such as a menu. */
  actions?: ReactNode
  /** Still loading: placeholders for the header and the rows. Defaults to `false`. */
  loading?: boolean
  /** Classes for the page. */
  className?: string
}

/**
 * The page shared by albums and playlists: the artwork large, the title, who
 * made it and how long it runs, Play and Shuffle, then the songs.
 *
 * An album credits its artists (each a link when `onOpenArtist` is given),
 * its type and year, and numbers its rows; a playlist names its author and
 * description, and leads its rows with artwork. The artwork is shown as
 * given, nothing drawn over it. While this collection plays (`playing`),
 * Play reads Pause. `loading` draws the header and rows as placeholders.
 *
 * @example {@include ./examples.mdx}
 */
export default function CollectionDetail({
  collection,
  tracks,
  onPlay,
  onShuffle,
  onPlayTrack,
  onOpenArtist,
  currentId,
  playing = false,
  actions,
  loading = false,
  className,
}: CollectionDetailProps) {
  const album = collection.kind === 'album'

  if (loading)
    return (
      <div aria-hidden className={cn('flex min-w-0 flex-col gap-6', className)}>
        <div className="flex items-end gap-6">
          <Skeleton className="size-48 rounded-modo-box" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-3 w-16 rounded-full" />
            <Skeleton className="h-8 w-2/3 rounded-full" />
            <Skeleton className="h-3.5 w-1/3 rounded-full" />
            <Skeleton className="mt-2 h-9 w-48 rounded-full" />
          </div>
        </div>
        <TrackList tracks={[]} loading lead={album ? 'number' : 'artwork'} />
      </div>
    )

  const count = collection.trackCount ?? tracks.length
  const seconds = collection.duration ?? tracks.reduce((sum, t) => sum + t.duration, 0)

  return (
    <div className={cn('flex min-w-0 flex-col gap-6', className)}>
      <header className="flex flex-wrap items-end gap-6">
        <Artwork src={collection.artwork} className="w-48" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-modo-caption text-modo-muted-foreground">{kindLabel(collection)}</span>
          <h1 className="text-modo-display text-balance text-modo-foreground">{collection.title}</h1>
          <p className="text-modo-body text-modo-muted-foreground">
            {album ? (
              <Credits artists={collection.artists} onOpenArtist={onOpenArtist} className="text-modo-foreground" />
            ) : (
              collection.author
            )}
            {album && collection.year && ` · ${collection.year}`}
            {` · ${countLine(count, seconds)}`}
          </p>
          {!album && collection.description && (
            <p className="max-w-prose text-modo-caption text-modo-muted-foreground">{collection.description}</p>
          )}
          <div className="mt-3 flex items-center gap-2">
            <Button leadingIcon={playing ? Pause : Play} disabled={!tracks.length} onClick={onPlay}>
              {playing ? 'Pause' : 'Play'}
            </Button>
            {onShuffle && (
              <Button variant="secondary" leadingIcon={Shuffle} disabled={!tracks.length} onClick={onShuffle}>
                Shuffle
              </Button>
            )}
            {actions}
          </div>
        </div>
      </header>
      <TrackList
        tracks={tracks}
        onPlay={onPlayTrack}
        currentId={currentId}
        playing={playing}
        lead={album ? 'number' : 'artwork'}
        showAlbum={!album}
        showArtists={!album || tracks.some(t => artistNames(t.artists) !== artistNames(collection.artists))}
        label={collection.title}
      />
    </div>
  )
}

export type { CollectionDetailProps }
export { CollectionDetail }
