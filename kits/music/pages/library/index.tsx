/*!
 * Local addition: the just-music Library screen on mock data.
 */

'use client'

import type { LibraryTab } from '../../blocks/library'
import Library from '../../blocks/library'
import { AppWindow } from '../../mock/app-window'
import { ALBUMS, ARTISTS, PLAYLISTS, TRACKS } from '../../mock/data'

interface LibraryScreenProps {
  /** The tab open at first. Defaults to `'playlists'`. */
  tab?: LibraryTab
}

/**
 * The Library screen: the user's playlists, liked songs, saved albums and
 * followed artists in four tabs, in the app's window.
 *
 * Pressing a song plays it from there in the title bar's player.
 *
 * @example {@include ./examples.mdx}
 */
export default function LibraryScreen({ tab = 'playlists' }: LibraryScreenProps) {
  return (
    <AppWindow current="library">
      {demo => (
        <Library
          defaultValue={tab}
          playlists={PLAYLISTS}
          songs={TRACKS}
          albums={ALBUMS}
          artists={ARTISTS}
          onSelect={() => {}}
          onPlayTrack={demo.play}
          currentId={demo.player.track?.id}
          playing={demo.player.playing}
        />
      )}
    </AppWindow>
  )
}
