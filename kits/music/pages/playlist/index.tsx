/*!
 * Local addition: a just-music playlist screen on mock data.
 */

'use client'

import CollectionDetail from '../../blocks/collection-detail'
import { AppWindow } from '../../mock/app-window'
import { LATE_NIGHT, TRACKS } from '../../mock/data'

interface PlaylistScreenProps {
  /** Shows the playlist still loading. Defaults to `false`. */
  loading?: boolean
}

/**
 * A playlist open: its artwork, title, author, description and length,
 * Play and Shuffle, then its songs led by their artwork, in the app's
 * window, with its row current in the sidebar.
 *
 * @example {@include ./examples.mdx}
 */
export default function PlaylistScreen({ loading = false }: PlaylistScreenProps) {
  return (
    <AppWindow current={LATE_NIGHT.id}>
      {demo => (
        <CollectionDetail
          collection={LATE_NIGHT}
          tracks={TRACKS}
          loading={loading}
          onPlay={() => demo.play(TRACKS[0]!)}
          onShuffle={() => {}}
          onPlayTrack={demo.play}
          currentId={demo.player.track?.id}
          playing={demo.player.playing}
        />
      )}
    </AppWindow>
  )
}
