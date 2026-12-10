/*!
 * Local addition: the just-music menu-bar mini player on mock data.
 */

'use client'

import { useShape } from '@justanarthur/modo-ui/lib/shape-context'
import { SURFACE_BG, SURFACE_SHADOW } from '@justanarthur/modo-ui/lib/surface-classes'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { Music } from 'lucide-react'
import MiniPlayer from '../../blocks/mini-player'
import { useDemoPlayer } from '../../mock/app-window'

/**
 * The menu-bar mini player: a strip of the macOS menu bar with the app's
 * item, and its popover open under it, holding the MiniPlayer. It plays,
 * pauses, skips and seeks in memory, like the window's player aside.
 *
 * @example {@include ./examples.mdx}
 */
export default function MiniPlayerScreen() {
  const shape = useShape()
  const demo = useDemoPlayer()
  return (
    <div className="flex w-full flex-col items-end gap-2 rounded-modo-box bg-modo-muted pb-8">
      <div className="flex h-7 w-full items-center justify-end gap-4 border-b border-modo-border px-4 text-modo-caption text-modo-foreground">
        <span className="flex items-center gap-1.5 rounded-modo-glyph bg-modo-active px-1.5">
          <Music className="size-3.5" strokeWidth={1.5} />
          <span className="max-w-32 truncate">{demo.player.track?.title}</span>
        </span>
        <span>Fri 20 Nov 21:40</span>
      </div>
      <div className={cn('mr-24', SURFACE_BG[2], SURFACE_SHADOW[3], shape.container)}>
        <MiniPlayer player={demo.player} {...demo.controls} onOpenApp={() => {}} />
      </div>
    </div>
  )
}
