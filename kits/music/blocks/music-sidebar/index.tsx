/*!
 * Local addition: the music app's sidebar, on modo-ui's Sidebar.
 */

'use client'

import Sidebar from '@justanarthur/modo-ui/components/navigation/sidebar'
import Equalizer from '@justanarthur/modo-ui-notch/components/indicators/equalizer'
import { House, Library, Plus, Search } from 'lucide-react'
import type { ReactNode } from 'react'
import Artwork from '../../components/media/artwork'
import type { Playlist } from '../../lib/types'

type MusicView = 'home' | 'search' | 'library'

const VIEWS = [
  { value: 'home', label: 'Home', icon: House },
  { value: 'search', label: 'Search', icon: Search },
  { value: 'library', label: 'Library', icon: Library },
] as const

interface MusicSidebarProps {
  /** What is open: `'home'`, `'search'`, `'library'`, or a playlist's browse id. */
  value?: string
  /** Called with the view or the playlist id a row opens. */
  onValueChange?: (value: string) => void
  /** The user's playlists, under the views. */
  playlists?: Playlist[]
  /** The id of the playlist that plays from: its row carries the level bars. */
  playingId?: string
  /** It plays (the bars dance) or is paused (they settle). Defaults to `true`. */
  playing?: boolean
  /** Called when New playlist is pressed; without it, no button. */
  onNewPlaylist?: () => void
  /** Above the views, such as the provider and the account. */
  header?: ReactNode
  /** Below the playlists. */
  footer?: ReactNode
}

/**
 * The app's left side: Home, Search and Library, then the user's playlists.
 *
 * It is modo-ui's Sidebar (variant `inset`, for DesktopShell's `left`), so
 * the current row is a liquid pill and the rows share one hover. A playlist
 * row leads with its artwork, small, and the one playing from carries the
 * notch kit's level bars; `value` takes a view or a playlist's
 * browse id, and `onValueChange` hands back whichever row was pressed.
 *
 * @example {@include ./examples.mdx}
 */
export default function MusicSidebar({
  value = 'home',
  onValueChange,
  playlists = [],
  playingId,
  playing = true,
  onNewPlaylist,
  header,
  footer,
}: MusicSidebarProps) {
  return (
    <Sidebar variant="inset" value={value} onValueChange={onValueChange}>
      {header && <Sidebar.Header>{header}</Sidebar.Header>}
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.Menu>
            {VIEWS.map(view => (
              <Sidebar.MenuItem key={view.value}>
                <Sidebar.MenuButton icon={view.icon} value={view.value}>
                  {view.label}
                </Sidebar.MenuButton>
              </Sidebar.MenuItem>
            ))}
          </Sidebar.Menu>
        </Sidebar.Group>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Playlists</Sidebar.GroupLabel>
          {onNewPlaylist && (
            <Sidebar.GroupActions>
              <Sidebar.GroupAction aria-label="New playlist" onClick={onNewPlaylist}>
                <Plus />
              </Sidebar.GroupAction>
            </Sidebar.GroupActions>
          )}
          <Sidebar.Menu>
            {playlists.map(playlist => (
              <Sidebar.MenuItem key={playlist.id}>
                <Sidebar.MenuButton value={playlist.id}>
                  <Artwork src={playlist.artwork} className="size-5 rounded-modo-glyph" />
                  <span className="min-w-0 truncate">{playlist.title}</span>
                </Sidebar.MenuButton>
                {playlist.id === playingId && (
                  <Sidebar.MenuBadge>
                    <Equalizer playing={playing} bars={3} label={playing ? 'Playing' : 'Paused'} className="h-3" />
                  </Sidebar.MenuBadge>
                )}
              </Sidebar.MenuItem>
            ))}
          </Sidebar.Menu>
        </Sidebar.Group>
      </Sidebar.Content>
      {footer && <Sidebar.Footer>{footer}</Sidebar.Footer>}
    </Sidebar>
  )
}

export type { MusicSidebarProps, MusicView }
export { MusicSidebar }
