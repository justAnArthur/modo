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
  /** The title bar's middle: a TitlebarPlayer. */
  player?: ReactNode
  /** The side pane's content, such as the QueuePanel; the title bar's pane toggle opens it. */
  pane?: ReactNode
  /** The side pane is open (controlled). */
  paneOpen?: boolean
  /** The side pane is open at first. Defaults to `false`. */
  defaultPaneOpen?: boolean
  /** Called when the side pane opens or folds, from its toggle, `]` or a drag. */
  onPaneOpenChange?: (open: boolean) => void
  /** What the side pane holds, for its toggle's label. Defaults to `'Queue'`. */
  paneLabel?: string
  /** Draws stand-ins for the window controls, for a preview in the browser; a native window draws its own. Defaults to `false`. */
  showControls?: boolean
  /** Classes for the window. */
  className?: string
}

/**
 * The whole window: the sidebar, the player in the title bar, the open
 * screen, and the queue beside it.
 *
 * It is modo-ui's DesktopShell. The player sits in the title bar (`player`,
 * a TitlebarPlayer), at the top of the window where every screen keeps it in
 * reach, never along the bottom edge the Dock rises over. The main card
 * scrolls its screen; `pane` is the side pane, opened and folded by the
 * title bar's own toggle labelled `paneLabel` (or `]`), so the queue needs
 * no button of its own. It fills its parent: give the parent a height.
 *
 * @example {@include ./examples.mdx}
 */
export default function MusicShell({
  sidebar,
  children,
  player,
  pane,
  paneOpen,
  defaultPaneOpen = false,
  onPaneOpenChange,
  paneLabel = 'Queue',
  showControls = false,
  className,
}: MusicShellProps) {
  return (
    <DesktopShell
      className={cn('h-full w-full', className)}
      showControls={showControls}
      title={player}
      left={sidebar}
      main={
        <ScrollArea className="min-h-0 flex-1" viewportClassName="scroll-fade">
          <div className="flex min-w-0 flex-col gap-8 p-6">{children}</div>
        </ScrollArea>
      }
      right={pane}
      rightOpen={paneOpen}
      defaultRightOpen={defaultPaneOpen}
      onRightOpenChange={onPaneOpenChange}
      defaultPaneSize={30}
      rightLabel={paneLabel}
    />
  )
}

export type { MusicShellProps }
export { MusicShell }
