/*!
 * Local addition: the just-music Now Playing screen on mock data.
 */

'use client'

import NowPlayingView from '../../blocks/now-playing-view'
import { AppWindow } from '../../mock/app-window'

/**
 * Now Playing: the artwork large with the scrubber and the transport under
 * it, and the queue beside, in the app's window. It shares the title bar player's
 * state, so play, skip, seek and reorder here and the bar follows.
 *
 * @example {@include ./examples.mdx}
 */
export default function NowPlayingScreen() {
  return (
    <AppWindow current="home">
      {demo => (
        <NowPlayingView
          player={demo.player}
          queue={demo.queue}
          {...demo.controls}
          onReorder={demo.onReorder}
          onPlayEntry={entry => demo.play(entry.track)}
          onOpenArtist={() => {}}
        />
      )}
    </AppWindow>
  )
}
