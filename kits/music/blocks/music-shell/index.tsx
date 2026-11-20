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
  /** Along the bottom of the window: a PlayerBar. */
  player: ReactNode
  /** The side pane beside the main card, such as the QueuePanel; folded without it. */
  pane?: ReactNode
  /** Called when the side pane folds, from its toggle, `]` or a drag. */
  onPaneClose?: () => void
  /** What the side pane holds, for its toggle's label. Defaults to `'Queue'`. */
  paneLabel?: string
  /** The title bar's middle. */
  title?: ReactNode
  /** Controls at the title bar's end, before the pane toggle. */
  trailing?: ReactNode
  /** Draws stand-ins for the window controls, for a preview in the browser; a native window draws its own. Defaults to `false`. */
  showControls?: boolean
  /** Classes for the window. */
  className?: string
}

/**
 * The whole window: the sidebar, the open screen with the queue beside it,
 * and the player bar across the bottom.
 *
 * It is modo-ui's DesktopShell (the title bar, the left sidebar, the main
 * card and a resizable side pane) over a PlayerBar that spans the window, so
 * playback stays in reach on every screen. The main card scrolls its screen;
 * `pane` opens the side pane (the queue), and folding it calls
 * `onPaneClose`. It fills its parent: give the parent a height.
 *
 * @example {@include ./examples.mdx}
 */
export default function MusicShell({
  sidebar,
  children,
  player,
  pane,
  onPaneClose,
  paneLabel = 'Queue',
  title,
  trailing,
  showControls = false,
  className,
}: MusicShellProps) {
  return (
    <div className={cn('flex h-full w-full flex-col bg-background', className)}>
      <DesktopShell
        className="min-h-0 flex-1"
        showControls={showControls}
        title={title && <span className="truncate text-body weight-medium text-foreground">{title}</span>}
        trailing={trailing}
        left={sidebar}
        main={
          <ScrollArea className="min-h-0 flex-1" viewportClassName="scroll-fade">
            <div className="flex min-w-0 flex-col gap-8 p-6">{children}</div>
          </ScrollArea>
        }
        right={pane}
        rightOpen={pane !== undefined}
        onRightOpenChange={open => !open && onPaneClose?.()}
        defaultPaneSize={30}
        rightLabel={paneLabel}
      />
      {player}
    </div>
  )
}

export type { MusicShellProps }
export { MusicShell }
