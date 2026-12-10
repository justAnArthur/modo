/*!
 * Local addition: the just-music Home screen on mock data.
 */

'use client'

import ShelfRow from '../../blocks/shelf-row'
import { AppWindow } from '../../mock/app-window'
import { SHELVES } from '../../mock/data'

interface HomeProps {
  /** Shows the shelves still loading. Defaults to `false`. */
  loading?: boolean
}

/**
 * just-music: YouTube Music in a desktop app of its own, the site's
 * playback and the user's library behind our own screens.
 *
 * Home opens the app: the provider's shelves (quick picks, listen again,
 * mixes, new releases), each a ShelfRow of MediaCards that scrolls sideways.
 * Around it is the whole window, the MusicShell: the MusicSidebar on the
 * left, and the PlayerAside on the right: the artwork, the controls and
 * up next in one column beside every screen, never along the window's top
 * or bottom edge where the menu bar and the Dock sit. It plays, pauses,
 * skips, seeks and reorders here in memory; `]` or the pane toggle folds it. `loading` shows the shelves as the provider still fetches them.
 *
 * The other pages put the other screens in the same window: Library,
 * Search, a playlist, an album, an artist, Now Playing, the player folded, the
 * menu-bar mini player and the signed-out screen.
 *
 * @example {@include ./examples.mdx}
 */
export default function Home({ loading = false }: HomeProps) {
  return (
    <AppWindow current="home">
      <h1 className="px-2 text-modo-display text-modo-foreground">Home</h1>
      {loading
        ? SHELVES.map(shelf => <ShelfRow key={shelf.title} shelf={shelf} loading />)
        : SHELVES.map(shelf => <ShelfRow key={shelf.title} shelf={shelf} onSelect={() => {}} onMore={() => {}} />)}
    </AppWindow>
  )
}
