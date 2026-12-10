/*!
 * Local addition: the music app's Now Playing screen.
 */

'use client'

import { cn } from '@justanarthur/modo-ui/lib/utils'
import MediaScrubber from '@justanarthur/modo-ui-notch/components/indicators/media-scrubber'
import Artwork from '../../components/media/artwork'
import Credits from '../../components/media/credits'
import Transport from '../../components/player/transport'
import type { ArtistRef, PlayerState, Queue, QueueEntry, RepeatMode } from '../../lib/types'
import QueuePanel from '../queue-panel'

interface NowPlayingViewProps {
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
  /** Called with the position to seek to, in seconds. */
  onSeek?: (seconds: number) => void
  /** Called with shuffle's new state. */
  onShuffleChange?: (shuffle: boolean) => void
  /** Called with the next repeat mode. */
  onRepeatChange?: (repeat: RepeatMode) => void
  /** Called with the up-next entry ids in their new order. */
  onReorder?: (order: string[]) => void
  /** Called when an up-next row is pressed. */
  onPlayEntry?: (entry: QueueEntry, index: number) => void
  /** Called when an artist under the title is pressed. */
  onOpenArtist?: (artist: ArtistRef) => void
  /** Classes for the screen. */
  className?: string
}

/**
 * Now Playing: the artwork large, the title and artists, the scrubber and the
 * transport, with the queue beside them.
 *
 * The artwork fills its column at its square, shown as given, with the
 * controls under it rather than on it. The queue is a QueuePanel, reorderable;
 * under a wide enough container the two sit side by side, narrower the queue
 * goes under. Before anything plays it shows the empty queue.
 *
 * @example {@include ./examples.mdx}
 */
export default function NowPlayingView({
  player,
  queue,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  onShuffleChange,
  onRepeatChange,
  onReorder,
  onPlayEntry,
  onOpenArtist,
  className,
}: NowPlayingViewProps) {
  const { track } = player

  return (
    <div className={cn('@container', className)}>
      <div className="grid gap-8 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="mx-auto flex w-full max-w-md flex-col gap-6">
          <Artwork src={track?.artwork} className="w-full rounded-modo-shell" />
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="truncate text-modo-display text-modo-foreground">{track?.title ?? 'Nothing playing'}</h1>
            <p className="truncate text-modo-body text-modo-muted-foreground">
              {track ? <Credits artists={track.artists} onOpenArtist={onOpenArtist} /> : 'Pick a song to start'}
              {track?.album && ` · ${track.album.title}`}
            </p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <MediaScrubber
              className="w-full"
              size="default"
              position={player.position}
              duration={player.duration}
              playing={player.playing}
              disabled={!track}
              onSeek={onSeek}
            />
            <Transport
              size="default"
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
          </div>
        </div>
        <QueuePanel
          queue={queue}
          playing={player.playing}
          onReorder={onReorder}
          onPlayEntry={onPlayEntry}
          className="p-0"
        />
      </div>
    </div>
  )
}

export type { NowPlayingViewProps }
export { NowPlayingView }
