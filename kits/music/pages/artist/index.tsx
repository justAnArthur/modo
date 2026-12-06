/*!
 * Local addition: a just-music artist screen on mock data.
 */

'use client'

import ArtistDetail from '../../blocks/artist-detail'
import { AppWindow } from '../../mock/app-window'
import { ARTIST } from '../../mock/data'

/**
 * An artist open: their portrait, name and subscribers, Play and Shuffle,
 * their top songs, then their albums and singles, in the app's window.
 *
 * @example {@include ./examples.mdx}
 */
export default function ArtistScreen() {
  return (
    <AppWindow current="search">
      {demo => (
        <ArtistDetail
          profile={ARTIST}
          onPlay={() => demo.play(ARTIST.topSongs[0]!)}
          onShuffle={() => {}}
          onPlayTrack={demo.play}
          onSelect={() => {}}
          currentId={demo.player.track?.id}
          playing={demo.player.playing}
        />
      )}
    </AppWindow>
  )
}
