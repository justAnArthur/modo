/*!
 * Local addition: the music app's Search screen.
 */

'use client'

import EmptyState from '@justanarthur/modo-ui/components/feedback/empty-state'
import Input from '@justanarthur/modo-ui/components/inputs/input'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import Artwork from '../../components/media/artwork'
import TrackList from '../../components/tracks/track-list'
import { itemSubtitle, itemTitle } from '../../lib/format'
import type { MediaItem, SearchResults, Track } from '../../lib/types'
import ShelfRow from '../shelf-row'

interface SearchViewProps {
  /** What is typed in the field. */
  query: string
  /** Called with the field's text as it changes. */
  onQueryChange?: (query: string) => void
  /** Called when Enter is pressed in the field. */
  onSubmit?: (query: string) => void
  /** The results for `query`, or `null` before a search ran. */
  results: SearchResults | null
  /** Called when the top result, an album, an artist or a playlist is pressed. */
  onSelect?: (item: MediaItem) => void
  /** Called when a song is pressed, with its place in the songs. */
  onPlayTrack?: (track: Track, index: number) => void
  /** The id of the track that plays now. */
  currentId?: string
  /** The current track plays. Defaults to `true`. */
  playing?: boolean
  /** A search is running: placeholders under the field. Defaults to `false`. */
  loading?: boolean
  /** The field's placeholder. Defaults to `'Songs, albums, artists, playlists'`. */
  placeholder?: string
  /** Classes for the screen. */
  className?: string
}

function TopResult({ item, onSelect }: { item: MediaItem; onSelect?: (item: MediaItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(item)}
      className="flex w-full max-w-md items-center gap-4 rounded-modo-box bg-modo-muted p-4 text-left outline-none transition-[background-color] duration-modo-fast hover:bg-modo-hover focus-visible:ring-1 focus-visible:ring-modo-focus-ring"
    >
      <Artwork src={item.artwork} shape={item.kind === 'artist' ? 'circle' : 'square'} className="size-24" />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-modo-title text-modo-foreground">{itemTitle(item)}</span>
        <span className="truncate text-modo-caption text-modo-muted-foreground">{itemSubtitle(item)}</span>
      </span>
    </button>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-3">
      <h2 className="px-2 text-modo-title text-modo-foreground">{title}</h2>
      {children}
    </section>
  )
}

/**
 * Search: a field, then the results grouped as the top result, songs,
 * albums, artists and playlists.
 *
 * The top result is one large card (its artwork round for an artist); songs
 * are a TrackList; albums, artists and playlists are Shelves, each shown only
 * when it has results. Before a search runs (`results` is `null`) the screen
 * says what can be found; a search with nothing found says so. `loading`
 * keeps the field and draws the groups as placeholders. The field is
 * controlled (`query`, `onQueryChange`); debounce in the host.
 *
 * @example {@include ./examples.mdx}
 */
export default function SearchView({
  query,
  onQueryChange,
  onSubmit,
  results,
  onSelect,
  onPlayTrack,
  currentId,
  playing = true,
  loading = false,
  placeholder = 'Songs, albums, artists, playlists',
  className,
}: SearchViewProps) {
  const empty =
    results && !results.top && ![results.songs, results.albums, results.artists, results.playlists].some(g => g.length)

  return (
    <div className={cn('flex min-w-0 flex-col gap-8', className)}>
      <form
        aria-label="Search"
        className="max-w-xl px-2"
        onSubmit={e => {
          e.preventDefault()
          onSubmit?.(query)
        }}
      >
        <Input
          variant="bordered"
          icon={Search}
          aria-label="Search"
          placeholder={placeholder}
          value={query}
          onValueChange={onQueryChange}
        />
      </form>

      {loading && (
        <div aria-hidden className="flex flex-col gap-8">
          <Skeleton className="mx-2 h-32 w-full max-w-md rounded-modo-box" />
          <TrackList tracks={[]} loading skeletonRows={4} />
          <ShelfRow shelf={{ title: '', items: [] }} loading />
        </div>
      )}

      {!loading && !results && (
        <EmptyState
          icon={Search}
          title="Find something to play"
          description="Search for songs, albums, artists and playlists."
        />
      )}

      {!loading && empty && (
        <EmptyState
          icon={Search}
          title={`No results for “${query}”`}
          description="Check the spelling, or try fewer words."
        />
      )}

      {!loading && results && !empty && (
        <>
          {results.top && (
            <Group title="Top result">
              <div className="px-2">
                <TopResult item={results.top} onSelect={onSelect} />
              </div>
            </Group>
          )}
          {results.songs.length > 0 && (
            <Group title="Songs">
              <TrackList
                tracks={results.songs}
                onPlay={onPlayTrack}
                currentId={currentId}
                playing={playing}
                label="Songs"
              />
            </Group>
          )}
          {results.albums.length > 0 && (
            <ShelfRow shelf={{ title: 'Albums', items: results.albums }} onSelect={onSelect} />
          )}
          {results.artists.length > 0 && (
            <ShelfRow shelf={{ title: 'Artists', items: results.artists }} onSelect={onSelect} />
          )}
          {results.playlists.length > 0 && (
            <ShelfRow shelf={{ title: 'Playlists', items: results.playlists }} onSelect={onSelect} />
          )}
        </>
      )}
    </div>
  )
}

export type { SearchViewProps }
export { SearchView }
