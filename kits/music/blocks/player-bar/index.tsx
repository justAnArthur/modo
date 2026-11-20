/*!
 * Local addition: the music app's bottom player bar.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import MediaScrubber from '@justanarthur/modo-ui-notch/components/indicators/media-scrubber'
import { ListMusic, MicVocal } from 'lucide-react'
import Artwork from '../../components/media/artwork'
import Transport from '../../components/player/transport'
import VolumeControl from '../../components/player/volume-control'
import { artistNames } from '../../lib/format'
import type { PlayerState, RepeatMode, Track } from '../../lib/types'

interface PlayerBarProps {
  /** The player, as the provider reports it. */
  player: PlayerState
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
  /** Called when the artwork or the title is pressed: open Now Playing. */
  onOpenNowPlaying?: (track: Track) => void
  /** The queue panel is open: its button reads pressed. Defaults to `false`. */
  queueOpen?: boolean
  /** Called when the queue button is pressed; without it, no queue button. */
  onQueueToggle?: () => void
  /** The lyrics are open: their button reads pressed. Defaults to `false`. */
  lyricsOpen?: boolean
  /** Called when the lyrics button is pressed; without it, no lyrics button. */
  onLyricsToggle?: () => void
  /** Classes for the bar. */
  className?: string
}

/**
 * The bar along the bottom of the window: what plays, the transport over the
 * scrubber, and the volume with the queue and lyrics.
 *
 * Its left third is the track (artwork, title, artists), one button that
 * opens Now Playing; the middle is the Transport over the notch kit's
 * MediaScrubber, which runs on by itself while playing and seeks once a drag
 * ends; the right holds the lyrics and queue toggles and the VolumeControl.
 * It reads the whole `player` state the provider reports. Before anything
 * plays (`player.track` is `null`) it says so and the transport is off.
 *
 * @example {@include ./examples.mdx}
 */
export default function PlayerBar({
  player,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onMutedChange,
  onShuffleChange,
  onRepeatChange,
  onOpenNowPlaying,
  queueOpen = false,
  onQueueToggle,
  lyricsOpen = false,
  onLyricsToggle,
  className,
}: PlayerBarProps) {
  const { track } = player
  const identity = (
    <>
      <Artwork src={track?.artwork} className="size-12" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body weight-medium text-foreground">{track?.title ?? 'Nothing playing'}</span>
        <span className="truncate text-caption text-muted-foreground">
          {track ? artistNames(track.artists) : 'Pick a song to start'}
        </span>
      </span>
    </>
  )

  return (
    <div
      className={cn(
        'grid h-20 shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center gap-4 border-t border-border px-4',
        className,
      )}
    >
      {track && onOpenNowPlaying ? (
        <button
          type="button"
          aria-label={`Now playing: ${track.title}`}
          onClick={() => onOpenNowPlaying(track)}
          className="flex min-w-0 items-center gap-3 rounded-box text-left outline-none focus-visible:ring-1 focus-visible:ring-focus-ring"
        >
          {identity}
        </button>
      ) : (
        <div className="flex min-w-0 items-center gap-3">{identity}</div>
      )}

      <div className="flex min-w-0 flex-col items-center gap-1">
        <Transport
          size="compact"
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
        <MediaScrubber
          className="w-full max-w-xl"
          position={player.position}
          duration={player.duration}
          playing={player.playing}
          disabled={!track}
          onSeek={onSeek}
        />
      </div>

      <div className="flex min-w-0 items-center justify-end gap-1">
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
        {onQueueToggle && (
          <Button
            variant="ghost"
            size="icon-compact"
            aria-label="Queue"
            aria-pressed={queueOpen}
            active={queueOpen}
            onClick={onQueueToggle}
          >
            <ListMusic />
          </Button>
        )}
        <VolumeControl
          volume={player.volume}
          muted={player.muted}
          onVolumeChange={onVolumeChange}
          onMutedChange={onMutedChange}
        />
      </div>
    </div>
  )
}

export type { PlayerBarProps }
export { PlayerBar }
