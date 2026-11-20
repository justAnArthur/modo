/*!
 * Local addition: the just-music queue side panel on mock data.
 */

'use client'

import ShelfRow from '../../blocks/shelf-row'
import { AppWindow } from '../../mock/app-window'
import { SHELVES } from '../../mock/data'

/**
 * The queue open beside Home: what plays now and up next in the side pane,
 * dragged to reorder by the grip or the keyboard. The player bar's queue
 * button and the pane's own toggle (or `]`) fold it; pressing a row plays
 * from it and the bar follows.
 *
 * @example {@include ./examples.mdx}
 */
export default function QueueScreen() {
  return (
    <AppWindow current="home" queueOpen>
      <h1 className="px-2 text-display text-foreground">Home</h1>
      {SHELVES.slice(1).map(shelf => (
        <ShelfRow key={shelf.title} shelf={shelf} onSelect={() => {}} />
      ))}
    </AppWindow>
  )
}
