/*!
 * Local addition: an artist's page in the music app.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import { Play, Shuffle } from 'lucide-react'
import type { ReactNode } from 'react'
import Artwork from '../../components/media/artwork'
import TrackList from '../../components/tracks/track-list'
import type { ArtistProfile, MediaItem, Track } from '../../lib/types'
import ShelfRow from '../shelf-row'

interface ArtistDetailProps {
  /** The artist, their top songs, albums and singles. */
  profile: ArtistProfile
  /** Called when Play is pressed: their top songs from the first. */
  onPlay?: () => void
  /** Called when Shuffle is pressed; without it, no button. */
  onShuffle?: () => void
  /** Called when a top song is pressed, with its place in the list. */
  onPlayTrack?: (track: Track, index: number) => void
  /** Called when an album or a single is pressed. */
  onSelect?: (item: MediaItem) => void
  /** The id of the track that plays now. */
  currentId?: string
  /** The current track plays. Defaults to `true`. */
  playing?: boolean
  /** More actions after Shuffle, such as Subscribe. */
  actions?: ReactNode
  /** Still loading: placeholders for the header, the songs and the albums. Defaults to `false`. */
  loading?: boolean
  /** Classes for the page. */
  className?: string
}

/**
 * An artist: their portrait and name, Play and Shuffle, their top songs, then
 * their albums and singles as shelves.
 *
 * The portrait is round and shown as given; the subscriber count sits under
 * the name when the provider has one. Top songs are a TrackList led by
 * artwork, without the artist line (it is their page); albums and singles
 * are Shelves of MediaCards. `loading` draws all three as placeholders.
 *
 * @example {@include ./examples.mdx}
 */
export default function ArtistDetail({
  profile,
  onPlay,
  onShuffle,
  onPlayTrack,
  onSelect,
  currentId,
  playing = true,
  actions,
  loading = false,
  className,
}: ArtistDetailProps) {
  const { artist } = profile

  if (loading)
    return (
      <div aria-hidden className={cn('flex min-w-0 flex-col gap-8', className)}>
        <div className="flex items-center gap-6">
          <Skeleton className="size-40 rounded-full" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-8 w-1/2 rounded-full" />
            <Skeleton className="h-3.5 w-1/4 rounded-full" />
          </div>
        </div>
        <TrackList tracks={[]} loading skeletonRows={5} />
        <ShelfRow shelf={{ title: '', items: [] }} loading />
      </div>
    )

  return (
    <div className={cn('flex min-w-0 flex-col gap-8', className)}>
      <header className="flex flex-wrap items-center gap-6">
        <Artwork src={artist.artwork} shape="circle" className="w-40" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-modo-caption text-modo-muted-foreground">Artist</span>
          <h1 className="text-modo-display text-balance text-modo-foreground">{artist.name}</h1>
          {artist.subscribers && (
            <p className="text-modo-body text-modo-muted-foreground">{artist.subscribers} subscribers</p>
          )}
          <div className="mt-3 flex items-center gap-2">
            <Button leadingIcon={Play} disabled={!profile.topSongs.length} onClick={onPlay}>
              Play
            </Button>
            {onShuffle && (
              <Button variant="secondary" leadingIcon={Shuffle} onClick={onShuffle}>
                Shuffle
              </Button>
            )}
            {actions}
          </div>
        </div>
      </header>
      {profile.topSongs.length > 0 && (
        <section aria-label="Top songs" className="flex flex-col gap-3">
          <h2 className="px-2 text-modo-title text-modo-foreground">Top songs</h2>
          <TrackList
            tracks={profile.topSongs}
            onPlay={onPlayTrack}
            currentId={currentId}
            playing={playing}
            showArtists={false}
            label="Top songs"
          />
        </section>
      )}
      {profile.albums.length > 0 && <ShelfRow shelf={{ title: 'Albums', items: profile.albums }} onSelect={onSelect} />}
      {profile.singles?.length ? (
        <ShelfRow shelf={{ title: 'Singles & EPs', items: profile.singles }} onSelect={onSelect} />
      ) : null}
    </div>
  )
}

export type { ArtistDetailProps }
export { ArtistDetail }
