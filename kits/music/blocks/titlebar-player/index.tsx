/*!
 * Local addition: the music app's player, in the window's title bar.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import Popover from '@justanarthur/modo-ui/components/overlays/popover'
import { useShape } from '@justanarthur/modo-ui/lib/shape-context'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { MicVocal } from 'lucide-react'
import Artwork from '../../components/media/artwork'
import Transport from '../../components/player/transport'
import VolumeControl from '../../components/player/volume-control'
import { artistNames } from '../../lib/format'
import { useLivePosition } from '../../lib/live-position'
import type { PlayerState, RepeatMode, Track } from '../../lib/types'
import MiniPlayer from '../mini-player'

interface TitlebarPlayerProps {
  /** The player, as the provider reports it. */
  player: PlayerState
  /** Called when play / pause is pressed. */
  onPlayPause?: () => void
  /** Called when previous is pressed. */
  onPrevious?: () => void
  /** Called when next is pressed. */
  onNext?: () => void
  /** Called with the position to seek to, in seconds, from the expanded card's scrubber. */
  onSeek?: (seconds: number) => void
  /** Called with the new volume, from 0 to 1. */
  onVolumeChange?: (volume: number) => void
  /** Called with mute's new state. */
  onMutedChange?: (muted: boolean) => void
  /** Called with shuffle's new state, from the expanded card. */
  onShuffleChange?: (shuffle: boolean) => void
  /** Called with the next repeat mode, from the expanded card. */
  onRepeatChange?: (repeat: RepeatMode) => void
  /** Called from the expanded card's Now Playing button; without it, no button. */
  onOpenNowPlaying?: (track: Track) => void
  /** The lyrics are open: their button reads pressed. Defaults to `false`. */
  lyricsOpen?: boolean
  /** Called when the lyrics button is pressed; without it, no button. */
  onLyricsToggle?: () => void
  /** Classes for the row. */
  className?: string
}

/**
 * The player where a desktop window has room to spare: its title bar.
 * Nothing sits along the bottom edge, where the Dock rises over the window.
 *
 * Previous, play / pause and next lead the bar; in its middle a pill shows
 * what plays (small artwork, title and artists) with a line of progress
 * along its lower edge that runs on by itself while playing; the lyrics
 * toggle and the volume close it. Press the pill and it grows, through
 * modo-ui's morphing Popover, into the full player card (the MiniPlayer
 * with shuffle and repeat): the artwork, the scrubber to seek, the
 * transport, and a way into Now Playing; Escape or a press outside folds it
 * back into the pill. The queue is the title bar's own side pane toggle
 * (MusicShell's `pane`, or `]`), so the bar holds no button for it.
 *
 * Drop it in MusicShell's `player`, which puts it in DesktopShell's title.
 *
 * @example {@include ./examples.mdx}
 */
export default function TitlebarPlayer({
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
  lyricsOpen = false,
  onLyricsToggle,
  className,
}: TitlebarPlayerProps) {
  const shape = useShape()
  const { track } = player
  const live = useLivePosition(player.position, player.duration, player.playing)
  const progress = player.duration ? live / player.duration : 0

  return (
    <div className={cn('flex min-w-0 flex-1 items-center gap-3', className)}>
      <Transport
        size="compact"
        playing={player.playing}
        disabled={!track}
        onPlayPause={onPlayPause}
        onPrevious={onPrevious}
        onNext={onNext}
      />

      <div className="flex min-w-0 flex-1 justify-center">
        <Popover>
          <Popover.Trigger
            disabled={!track}
            render={
              <button
                type="button"
                aria-label={
                  track ? `${track.title}, ${artistNames(track.artists)}: open the player` : 'Nothing playing'
                }
                className={cn(
                  'relative flex h-7 w-full max-w-md min-w-0 items-center gap-2 overflow-hidden bg-muted px-1 text-left outline-none',
                  'transition-[background-color] duration-fast enabled:hover:bg-hover focus-visible:ring-1 focus-visible:ring-focus-ring',
                  shape.button,
                )}
              >
                <Artwork src={track?.artwork} className="size-5 rounded-glyph" />
                <span className="min-w-0 flex-1 truncate text-caption">
                  {track ? (
                    <>
                      <span className="weight-medium text-foreground">{track.title}</span>
                      <span className="text-muted-foreground"> · {artistNames(track.artists)}</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Nothing playing</span>
                  )}
                </span>
                {track && (
                  <span aria-hidden className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 bg-active">
                    <span
                      className="block h-full origin-left bg-foreground"
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </span>
                )}
              </button>
            }
          />
          <Popover.Content side="bottom" className="p-0">
            <MiniPlayer
              player={player}
              onPlayPause={onPlayPause}
              onPrevious={onPrevious}
              onNext={onNext}
              onSeek={onSeek}
              onShuffleChange={onShuffleChange}
              onRepeatChange={onRepeatChange}
              onOpenApp={track && onOpenNowPlaying ? () => onOpenNowPlaying(track) : undefined}
              openLabel="Open Now Playing"
              artwork="large"
            />
          </Popover.Content>
        </Popover>
      </div>

      <div className="flex shrink-0 items-center gap-1">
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
          className="w-28"
          volume={player.volume}
          muted={player.muted}
          onVolumeChange={onVolumeChange}
          onMutedChange={onMutedChange}
        />
      </div>
    </div>
  )
}

export type { TitlebarPlayerProps }
export { TitlebarPlayer }
