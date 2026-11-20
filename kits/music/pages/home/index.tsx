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
 * left and the TitlebarPlayer in the title bar, never along the bottom edge
 * the Dock rises over. It plays, pauses, skips and seeks here in memory;
 * press its pill and it grows into the full player card. The title bar's
 * pane toggle (or `]`) opens the QueuePanel beside the screen. `loading` shows the shelves as the provider still fetches them.
 *
 * The other pages put the other screens in the same window: Library,
 * Search, a playlist, an album, an artist, Now Playing, the queue, the
 * menu-bar mini player and the signed-out screen.
 *
 * @example {@include ./examples.mdx}
 */
export default function Home({ loading = false }: HomeProps) {
  return (
    <AppWindow current="home">
      <h1 className="px-2 text-display text-foreground">Home</h1>
      {loading
        ? SHELVES.map(shelf => <ShelfRow key={shelf.title} shelf={shelf} loading />)
        : SHELVES.map(shelf => <ShelfRow key={shelf.title} shelf={shelf} onSelect={() => {}} onMore={() => {}} />)}
    </AppWindow>
  )
}
