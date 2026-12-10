/*!
 * Local addition: the music app's player, as the window's right aside.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import ScrollArea from '@justanarthur/modo-ui/primitives/layout/scroll-area'
import MediaScrubber from '@justanarthur/modo-ui-notch/components/indicators/media-scrubber'
import { Maximize2, MicVocal } from 'lucide-react'
import Artwork from '../../components/media/artwork'
import Credits from '../../components/media/credits'
import Transport from '../../components/player/transport'
import VolumeControl from '../../components/player/volume-control'
import type { ArtistRef, PlayerState, Queue, QueueEntry, RepeatMode, Track } from '../../lib/types'
import QueuePanel from '../queue-panel'

interface PlayerAsideProps {
  /** The player, as the provider reports it. */
  player: PlayerState
  /** What plays now, then next. */
  queue: Queue
  /** Called when play / pause is pressed. */
  onPlayPause?: () => void
  /** Called when previous is pressed. */
  onPrevious?: () => void
  /** Called when next is pressed. */
  onNext?: () => void
  /** Called with the position to seek to, in seconds, when a drag or a key press ends. */
  onSeek?: (seconds: number) => void
  /** Called with the new volume, from 0 to 1. */
  onVolumeChange?: (volume: number) => void
  /** Called with mute's new state. */
  onMutedChange?: (muted: boolean) => void
  /** Called with shuffle's new state. */
  onShuffleChange?: (shuffle: boolean) => void
  /** Called with the next repeat mode. */
  onRepeatChange?: (repeat: RepeatMode) => void
  /** Called with the up-next entry ids in their new order. */
  onReorder?: (order: string[]) => void
  /** Called when an up-next row is pressed: play from there. */
  onPlayEntry?: (entry: QueueEntry, index: number) => void
  /** Called when an up-next entry's remove button is pressed; without it, no button. */
  onRemove?: (entry: QueueEntry) => void
  /** Called when an artist under the title is pressed. */
  onOpenArtist?: (artist: ArtistRef) => void
  /** Called when the expand button is pressed: open Now Playing full size; without it, no button. */
  onOpenNowPlaying?: (track: Track) => void
  /** The lyrics are open: their button reads pressed. Defaults to `false`. */
  lyricsOpen?: boolean
  /** Called when the lyrics button is pressed; without it, no button. */
  onLyricsToggle?: () => void
  /** Classes for the aside. */
  className?: string
}

/**
 * The player as the window's right aside: what plays, its controls, and the
 * queue under them, in one column beside every screen.
 *
 * The artwork spans the column, shown as given with nothing over it; under
 * it the title and its artists (links when `onOpenArtist` is given), the
 * notch kit's MediaScrubber, the Transport with shuffle and repeat, then the
 * lyrics toggle and the volume. Up next follows (the QueuePanel, dragged or
 * keyed to reorder) and scrolls while the player stays put. Nothing sits
 * along the window's top or bottom edge; MusicShell puts it in DesktopShell's
 * side pane, which `]` or the window's pane toggle folds. Before anything
 * plays it says so with the controls off.
 *
 * @example {@include ./examples.mdx}
 */
export default function PlayerAside({
  player,
  queue,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onMutedChange,
  onShuffleChange,
  onRepeatChange,
  onReorder,
  onPlayEntry,
  onRemove,
  onOpenArtist,
  onOpenNowPlaying,
  lyricsOpen = false,
  onLyricsToggle,
  className,
}: PlayerAsideProps) {
  const { track } = player

  return (
    <aside aria-label="Player" className={cn('flex h-full min-h-0 min-w-0 flex-col', className)}>
      <div className="flex shrink-0 flex-col gap-4 p-4">
        <Artwork src={track?.artwork} className="w-full" />
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="truncate text-modo-title text-modo-foreground">{track?.title ?? 'Nothing playing'}</h2>
            <p className="truncate text-modo-body text-modo-muted-foreground">
              {track ? <Credits artists={track.artists} onOpenArtist={onOpenArtist} /> : 'Pick a song to start'}
            </p>
          </div>
          {track && onOpenNowPlaying && (
            <Button
              variant="ghost"
              size="icon-compact"
              aria-label="Open Now Playing"
              onClick={() => onOpenNowPlaying(track)}
            >
              <Maximize2 />
            </Button>
          )}
        </div>
        <MediaScrubber
          position={player.position}
          duration={player.duration}
          playing={player.playing}
          disabled={!track}
          onSeek={onSeek}
        />
        <Transport
          size="compact"
          className="justify-between"
          playing={player.playing}
          disabled={!track}
          onPlayPause={onPlayPause}
          onPrevious={onPrevious}
          onNext={onNext}
          shuffle={player.shuffle}
          onShuffleChange={onShuffleChange}
          repeat={player.repeat}
          onRepeatChange={onRepeatChange}
        />
        <div className="flex items-center gap-1">
          {onLyricsToggle && (
            <Button
              variant="ghost"
              size="icon-compact"
              aria-label="Lyrics"
              aria-pressed={lyricsOpen}
              active={lyricsOpen}
              disabled={!track}
              onClick={onLyricsToggle}
            >
              <MicVocal />
            </Button>
          )}
          <VolumeControl
            className="min-w-0 flex-1"
            volume={player.volume}
            muted={player.muted}
            onVolumeChange={onVolumeChange}
            onMutedChange={onMutedChange}
          />
        </div>
      </div>
      {queue.upNext.length > 0 && (
        <ScrollArea native className="min-h-0 flex-1 border-t border-modo-border" viewportClassName="modo-scroll-fade">
          <QueuePanel
            queue={{ current: null, upNext: queue.upNext }}
            playing={player.playing}
            onReorder={onReorder}
            onPlayEntry={onPlayEntry}
            onRemove={onRemove}
            title={false}
          />
        </ScrollArea>
      )}
    </aside>
  )
}

export type { PlayerAsideProps }
export { PlayerAside }
