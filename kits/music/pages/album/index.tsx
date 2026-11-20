/*!
 * Local addition: a just-music album screen on mock data.
 */

'use client'

import CollectionDetail from '../../blocks/collection-detail'
import { AppWindow } from '../../mock/app-window'
import { ALBUMS, CURRENT, SALT_TRACKS } from '../../mock/data'

/**
 * An album open: its artwork, title, artist, year and length, Play and
 * Shuffle, then its songs by number, in the app's window. The song that
 * plays carries the level bars in its number's place.
 *
 * @example {@include ./examples.mdx}
 */
export default function AlbumScreen() {
  return (
    <AppWindow current="library">
      {demo => (
        <CollectionDetail
          collection={ALBUMS[0]!}
          tracks={SALT_TRACKS}
          onPlay={demo.controls.onPlayPause}
          onShuffle={() => {}}
          onPlayTrack={demo.play}
          onOpenArtist={() => {}}
          currentId={demo.player.track?.id ?? CURRENT.id}
          playing={demo.player.playing}
        />
      )}
    </AppWindow>
  )
}
