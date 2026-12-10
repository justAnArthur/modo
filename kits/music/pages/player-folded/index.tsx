/*!
 * Local addition: the just-music window with its player aside folded, on mock data.
 */

'use client'

import ShelfRow from '../../blocks/shelf-row'
import { AppWindow } from '../../mock/app-window'
import { SHELVES } from '../../mock/data'

/**
 * The window with the player aside folded: the screen takes the room, and
 * the pane toggle in the window's corner (or `]`) brings the player back.
 * Folded, playback still answers the media keys and Control Center, which
 * the provider's media session drives.
 *
 * @example {@include ./examples.mdx}
 */
export default function PlayerFolded() {
  return (
    <AppWindow current="home" playerOpen={false}>
      <h1 className="px-2 text-modo-display text-modo-foreground">Home</h1>
      {SHELVES.map(shelf => (
        <ShelfRow key={shelf.title} shelf={shelf} onSelect={() => {}} />
      ))}
    </AppWindow>
  )
}
