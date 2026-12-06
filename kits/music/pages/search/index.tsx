/*!
 * Local addition: the just-music Search screen on mock data.
 */

'use client'

import { useState } from 'react'
import SearchView from '../../blocks/search-view'
import { AppWindow } from '../../mock/app-window'
import { SEARCH } from '../../mock/data'

interface SearchScreenProps {
  /** What is typed at first; empty shows the screen before a search. Defaults to `'low tide'`. */
  query?: string
}

/**
 * The Search screen: the field, then the top result, songs, albums,
 * artists and playlists, in the app's window.
 *
 * Any text finds the same mock results; clear the field to see the screen
 * before a search. Pressing a song plays it.
 *
 * @example {@include ./examples.mdx}
 */
export default function SearchScreen({ query: initial = 'low tide' }: SearchScreenProps) {
  const [query, setQuery] = useState(initial)
  return (
    <AppWindow current="search">
      {demo => (
        <SearchView
          query={query}
          onQueryChange={setQuery}
          results={query.trim() ? SEARCH : null}
          onSelect={() => {}}
          onPlayTrack={demo.play}
          currentId={demo.player.track?.id}
          playing={demo.player.playing}
        />
      )}
    </AppWindow>
  )
}
