/*!
 * Local addition: the music app's window layout, on modo-ui's DesktopShell.
 */

'use client'

import DesktopShell from '@justanarthur/modo-ui/blocks/desktop-shell'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import ScrollArea from '@justanarthur/modo-ui/primitives/layout/scroll-area'
import type { ReactNode } from 'react'

interface MusicShellProps {
  /** The left side: a MusicSidebar. */
  sidebar: ReactNode
  /** The open screen, in the main card; it scrolls. */
  children: ReactNode
  /** The right aside: a PlayerAside. */
  player?: ReactNode
  /** The player aside is open (controlled). */
  playerOpen?: boolean
  /** The player aside is open at first. Defaults to `true`. */
  defaultPlayerOpen?: boolean
  /** Called when the player aside opens or folds, from the window's pane toggle, `]` or a drag. */
  onPlayerOpenChange?: (open: boolean) => void
  /** Draws stand-ins for the window controls, for a preview in the browser; a native window draws its own. Defaults to `false`. */
  showControls?: boolean
  /** Classes for the window. */
  className?: string
}

/**
 * The whole window: the sidebar on the left, the open screen in the middle,
 * and the player with its queue as the right aside.
 *
 * It is modo-ui's DesktopShell. The player (a PlayerAside) is its side pane:
 * beside every screen, resizable, and folded or brought back by the window's
 * pane toggle or `]`, never along the window's top or bottom edge where
 * the menu bar and the Dock sit. Folded, the media keys and Control Center
 * still drive playback. The main card scrolls its screen. It fills its
 * parent: give the parent a height.
 *
 * @example {@include ./examples.mdx}
 */
export default function MusicShell({
  sidebar,
  children,
  player,
  playerOpen,
  defaultPlayerOpen = true,
  onPlayerOpenChange,
  showControls = false,
  className,
}: MusicShellProps) {
  return (
    <DesktopShell
      className={cn('h-full w-full', className)}
      showControls={showControls}
      left={sidebar}
      main={
        <ScrollArea className="min-h-0 flex-1" viewportClassName="modo-scroll-fade">
          <div className="flex min-w-0 flex-col gap-8 p-6">{children}</div>
        </ScrollArea>
      }
      right={player}
      rightOpen={playerOpen}
      defaultRightOpen={defaultPlayerOpen}
      onRightOpenChange={onPlayerOpenChange}
      defaultPaneSize={28}
      minPaneSize={22}
      maxPaneSize={40}
      rightLabel="Player"
    />
  )
}

export type { MusicShellProps }
export { MusicShell }
