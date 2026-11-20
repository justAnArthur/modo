/*!
 * Docs-only: the just-music window the pages put their screens in, the
 * kit's MusicShell at a fixed window size, scaled down to the width it gets
 * (CSS zoom, as the standards kit's AppWindow does), with a player that
 * plays, pauses, skips and seeks in memory.
 */

'use client'

import { useShape } from '@justanarthur/modo-ui/lib/shape-context'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import MusicShell from '../blocks/music-shell'
import MusicSidebar from '../blocks/music-sidebar'
import PlayerBar from '../blocks/player-bar'
import QueuePanel from '../blocks/queue-panel'
import type { PlayerState, Queue, Track } from '../lib/types'
import { PLAYER, PLAYLISTS, QUEUE } from './data'

/** A player held in memory: play / pause, previous / next through the queue, seek, volume, shuffle and repeat. */
export function useDemoPlayer(initial: PlayerState = PLAYER, initialQueue: Queue = QUEUE) {
  const [player, setPlayer] = useState(initial)
  const [queue, setQueue] = useState(initialQueue)

  const play = (track: Track) => {
    setPlayer(p => ({ ...p, track, playing: true, position: 0, duration: track.duration }))
    setQueue(q => ({ current: track, upNext: q.upNext.filter(e => e.track.id !== track.id) }))
  }

  return {
    player,
    queue,
    play,
    controls: {
      onPlayPause: () => setPlayer(p => ({ ...p, playing: !p.playing })),
      onNext: () => {
        const [next] = queue.upNext
        if (next) play(next.track)
      },
      onPrevious: () => setPlayer(p => ({ ...p, position: 0 })),
      onSeek: (position: number) => setPlayer(p => ({ ...p, position })),
      onVolumeChange: (volume: number) => setPlayer(p => ({ ...p, volume })),
      onMutedChange: (muted: boolean) => setPlayer(p => ({ ...p, muted })),
      onShuffleChange: (shuffle: boolean) => setPlayer(p => ({ ...p, shuffle })),
      onRepeatChange: (repeat: PlayerState['repeat']) => setPlayer(p => ({ ...p, repeat })),
    },
    onReorder: (order: string[]) =>
      setQueue(q => ({ ...q, upNext: order.map(id => q.upNext.find(e => e.id === id)!) })),
  }
}

export type DemoPlayer = ReturnType<typeof useDemoPlayer>

interface AppWindowProps {
  /** The screen, as a node or drawn from the demo player. */
  children: ReactNode | ((demo: DemoPlayer) => ReactNode)
  /** The sidebar row that is current. Defaults to `'home'`. */
  current?: string
  /** The queue opens beside the screen. Defaults to `false`. */
  queueOpen?: boolean
  /** The player state to start from. */
  player?: PlayerState
  /** The queue to start from. */
  queue?: Queue
  /** Signed out: the sidebar has no playlists. Defaults to `false`. */
  signedOut?: boolean
  /** The window's size in px. Defaults to 1280 × 800. */
  width?: number
  height?: number
}

export function AppWindow({
  children,
  current = 'home',
  queueOpen: queueOpenProp = false,
  player: initialPlayer,
  queue: initialQueue,
  signedOut = false,
  width = 1280,
  height = 800,
}: AppWindowProps) {
  const shape = useShape()
  const outer = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)
  const [view, setView] = useState(current)
  const [queueOpen, setQueueOpen] = useState(queueOpenProp)
  const demo = useDemoPlayer(initialPlayer, initialQueue)

  useLayoutEffect(() => {
    const el = outer.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(Math.min(1, entry.contentRect.width / width))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={outer} className="w-full" style={{ height: height * scale }}>
      <div
        className={cn('overflow-hidden border border-border', shape.container)}
        style={{ width, height, zoom: scale }}
      >
        <MusicShell
          showControls
          sidebar={
            <MusicSidebar
              value={view}
              onValueChange={setView}
              playlists={signedOut ? [] : PLAYLISTS}
              playingId={PLAYLISTS[1]?.id}
              playing={demo.player.playing}
              onNewPlaylist={signedOut ? undefined : () => {}}
            />
          }
          player={
            <PlayerBar
              player={demo.player}
              {...demo.controls}
              queueOpen={queueOpen}
              onQueueToggle={() => setQueueOpen(open => !open)}
              onLyricsToggle={() => {}}
              onOpenNowPlaying={() => {}}
            />
          }
          pane={
            queueOpen ? (
              <QueuePanel
                queue={demo.queue}
                playing={demo.player.playing}
                onReorder={demo.onReorder}
                onPlayEntry={entry => demo.play(entry.track)}
                onRemove={() => {}}
                title={false}
              />
            ) : undefined
          }
          onPaneClose={() => setQueueOpen(false)}
        >
          {typeof children === 'function' ? children(demo) : children}
        </MusicShell>
      </div>
    </div>
  )
}
