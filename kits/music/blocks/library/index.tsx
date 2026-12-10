/*!
 * Local addition: the music app's Library, on modo-ui's Tabs.
 */

'use client'

import EmptyState from '@justanarthur/modo-ui/components/feedback/empty-state'
import Tabs from '@justanarthur/modo-ui/components/navigation/tabs'
import type { IconComponent } from '@justanarthur/modo-ui/lib/icon-context'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import FluidHover from '@justanarthur/modo-ui/primitives/systems/fluid-hover'
import { Disc3, ListMusic, MicVocal } from 'lucide-react'
import MediaCard from '../../components/media/media-card'
import TrackList from '../../components/tracks/track-list'
import type { Album, Artist, MediaItem, Playlist, Track } from '../../lib/types'

// As many 10rem columns as fit: FluidHover's own template is a fixed count.
const GRID = 'repeat(auto-fill, minmax(10rem, 1fr))'

type LibraryTab = 'playlists' | 'songs' | 'albums' | 'artists'

interface LibraryProps {
  /** The user's playlists, liked songs first. */
  playlists: Playlist[]
  /** The songs the user liked or saved. */
  songs: Track[]
  /** The albums the user saved. */
  albums: Album[]
  /** The artists the user follows. */
  artists: Artist[]
  /** The open tab (controlled). */
  value?: LibraryTab
  /** The open tab at first. Defaults to `'playlists'`. */
  defaultValue?: LibraryTab
  /** Called with the tab that opens. */
  onValueChange?: (tab: LibraryTab) => void
  /** Called when a playlist, album or artist is pressed. */
  onSelect?: (item: MediaItem) => void
  /** Called when a song is pressed, with its place in `songs`. */
  onPlayTrack?: (track: Track, index: number) => void
  /** The id of the track that plays now. */
  currentId?: string
  /** The current track plays. Defaults to `true`. */
  playing?: boolean
  /** Still loading: placeholder cards and rows in every tab. Defaults to `false`. */
  loading?: boolean
  /** Classes for the library. */
  className?: string
}

interface GridProps {
  items: MediaItem[]
  onSelect?: (item: MediaItem) => void
  loading: boolean
  circle?: boolean
  empty: { icon: IconComponent; title: string }
}

function Grid({ items, onSelect, loading, circle = false, empty }: GridProps) {
  if (loading)
    return (
      <div aria-hidden className="grid gap-1" style={{ gridTemplateColumns: GRID }}>
        {Array.from({ length: 8 }, (_, i) => (
          <MediaCard.Skeleton key={i} circle={circle} className="w-full" />
        ))}
      </div>
    )
  if (!items.length) return <EmptyState icon={empty.icon} title={empty.title} size="compact" />
  return (
    <FluidHover axis="xy" className="gap-1" style={{ gridTemplateColumns: GRID }}>
      {items.map(item => (
        <MediaCard key={item.id} item={item} onSelect={onSelect} className="w-full" />
      ))}
    </FluidHover>
  )
}

/**
 * The user's library in four tabs: Playlists, Songs, Albums and Artists.
 *
 * Playlists, albums and artists are grids of MediaCards that fill the width
 * and share one highlight across rows and columns; songs are a TrackList.
 * Each tab says so when it is empty. The tab is controlled or not (`value` /
 * `defaultValue` / `onValueChange`), so a host can keep it in its route.
 * `loading` draws every tab as placeholders.
 *
 * @example {@include ./examples.mdx}
 */
export default function Library({
  playlists,
  songs,
  albums,
  artists,
  value,
  defaultValue = 'playlists',
  onValueChange,
  onSelect,
  onPlayTrack,
  currentId,
  playing = true,
  loading = false,
  className,
}: LibraryProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-4', className)}>
      <h1 className="px-2 text-modo-display text-modo-foreground">Library</h1>
      <Tabs value={value} defaultValue={defaultValue} onValueChange={tab => onValueChange?.(tab as LibraryTab)}>
        <Tabs.List>
          <Tabs.Item value="playlists" label="Playlists" />
          <Tabs.Item value="songs" label="Songs" />
          <Tabs.Item value="albums" label="Albums" />
          <Tabs.Item value="artists" label="Artists" />
        </Tabs.List>
        <Tabs.Panel value="playlists" className="pt-4">
          <Grid
            items={playlists}
            onSelect={onSelect}
            loading={loading}
            empty={{ icon: ListMusic, title: 'No playlists yet' }}
          />
        </Tabs.Panel>
        <Tabs.Panel value="songs" className="pt-4">
          <TrackList
            tracks={songs}
            onPlay={onPlayTrack}
            currentId={currentId}
            playing={playing}
            loading={loading}
            label="Songs"
          />
        </Tabs.Panel>
        <Tabs.Panel value="albums" className="pt-4">
          <Grid items={albums} onSelect={onSelect} loading={loading} empty={{ icon: Disc3, title: 'No albums yet' }} />
        </Tabs.Panel>
        <Tabs.Panel value="artists" className="pt-4">
          <Grid
            items={artists}
            onSelect={onSelect}
            loading={loading}
            circle
            empty={{ icon: MicVocal, title: 'No artists yet' }}
          />
        </Tabs.Panel>
      </Tabs>
    </div>
  )
}

export type { LibraryProps, LibraryTab }
export { Library }
