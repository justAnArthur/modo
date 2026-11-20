/*!
 * Local addition: the music app's compact player card, for the menu-bar
 * popover and the title bar's expanded pill.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import MediaScrubber from '@justanarthur/modo-ui-notch/components/indicators/media-scrubber'
import { Maximize2 } from 'lucide-react'
import Artwork from '../../components/media/artwork'
import Transport from '../../components/player/transport'
import { artistNames } from '../../lib/format'
import type { PlayerState, RepeatMode } from '../../lib/types'

type MiniPlayerArtwork = 'small' | 'large'

interface MiniPlayerProps {
  /** The player, as the provider reports it. */
  player: PlayerState
  /** Called when play / pause is pressed. */
  onPlayPause?: () => void
  /** Called when previous is pressed. */
  onPrevious?: () => void
  /** Called when next is pressed. */
  onNext?: () => void
  /** Called with the position to seek to, in seconds. */
  onSeek?: (seconds: number) => void
  /** Called with shuffle's new state; without it, no shuffle button. */
  onShuffleChange?: (shuffle: boolean) => void
  /** Called with the next repeat mode; without it, no repeat button. */
  onRepeatChange?: (repeat: RepeatMode) => void
  /** Called when the open button is pressed (bring the app's window up, or open Now Playing); without it, no button. */
  onOpenApp?: () => void
  /** The open button's accessible name. Defaults to `'Open the app'`. */
  openLabel?: string
  /** `small` beside the title (the menu bar), `large` across the card over it. Defaults to `'small'`. */
  artwork?: MiniPlayerArtwork
  /** Classes for the card's body, such as its width. Defaults to `'w-72'`. */
  className?: string
}

/**
 * A compact player: the artwork, the title and artists, the scrubber and the
 * transport.
 *
 * It is the content of a popover (the menu-bar item's, or the one the title
 * bar's pill grows into), so it draws no surface of its own. The scrubber is
 * the notch kit's MediaScrubber in its quiet form, a thin line until hovered;
 * the transport is previous, play / pause and next, plus shuffle and repeat
 * when their handlers are given. `artwork="large"` puts the picture across
 * the card above the title, as given. The open button brings the app's
 * window up, or Now Playing (`openLabel`). Before anything plays, it says so
 * with the transport off.
 *
 * @example {@include ./examples.mdx}
 */
export default function MiniPlayer({
  player,
  onPlayPause,
  onPrevious,
  onNext,
  onSeek,
  onShuffleChange,
  onRepeatChange,
  onOpenApp,
  openLabel = 'Open the app',
  artwork = 'small',
  className = 'w-72',
}: MiniPlayerProps) {
  const { track } = player
  const large = artwork === 'large'

  return (
    <div className={cn('flex flex-col gap-3 p-3', className)}>
      {large && <Artwork src={track?.artwork} className="w-full" />}
      <div className="flex items-center gap-3">
        {!large && <Artwork src={track?.artwork} className="size-14" />}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body weight-medium text-foreground">{track?.title ?? 'Nothing playing'}</span>
          <span className="truncate text-caption text-muted-foreground">
            {track ? artistNames(track.artists) : 'Pick a song in the app'}
          </span>
        </span>
        {onOpenApp && (
          <Button variant="ghost" size="icon-compact" aria-label={openLabel} onClick={onOpenApp}>
            <Maximize2 />
          </Button>
        )}
      </div>
      <MediaScrubber
        quiet={!large}
        position={player.position}
        duration={player.duration}
        playing={player.playing}
        disabled={!track}
        onSeek={onSeek}
      />
      <Transport
        size="compact"
        className="justify-center"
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
  )
}

export type { MiniPlayerArtwork, MiniPlayerProps }
export { MiniPlayer }
