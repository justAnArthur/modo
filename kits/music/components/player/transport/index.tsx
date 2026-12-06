/*!
 * Local addition: a music player's transport for the music kit.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import { type SizeVariant, useSize } from '@justanarthur/modo-ui/lib/size-context'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import type { RepeatMode } from '../../../lib/types'

const NEXT_REPEAT: Record<RepeatMode, RepeatMode> = { off: 'all', all: 'one', one: 'off' }
const REPEAT_LABEL: Record<RepeatMode, string> = { off: 'Repeat', all: 'Repeat all', one: 'Repeat one' }

interface TransportProps {
  /** It plays: the middle button pauses. */
  playing: boolean
  /** Called when play / pause is pressed. */
  onPlayPause?: () => void
  /** Called when previous is pressed. */
  onPrevious?: () => void
  /** Called when next is pressed. */
  onNext?: () => void
  /** Shuffle is on. Defaults to `false`. */
  shuffle?: boolean
  /** Called with shuffle's new state; without it, no shuffle button. */
  onShuffleChange?: (shuffle: boolean) => void
  /** The repeat mode. Defaults to `'off'`. */
  repeat?: RepeatMode
  /** Called with the next repeat mode (off → all → one → off); without it, no repeat button. */
  onRepeatChange?: (repeat: RepeatMode) => void
  /** Nothing to play: every button is off. Defaults to `false`. */
  disabled?: boolean
  /** Step on the size ladder. Defaults to the surrounding SizeProvider. */
  size?: SizeVariant
  /** Classes for the row. */
  className?: string
}

/**
 * Shuffle, previous, play / pause, next and repeat, in one row.
 *
 * Play / pause is the one filled button; the rest are ghosts. Shuffle and
 * repeat are toggles that read pressed while on (`aria-pressed`), and repeat
 * steps off → all → one, its glyph showing a 1 on one. Each shows only when
 * its handler is given, so a mini player can drop them.
 *
 * @example {@include ./examples.mdx}
 */
export default function Transport({
  playing,
  onPlayPause,
  onPrevious,
  onNext,
  shuffle = false,
  onShuffleChange,
  repeat = 'off',
  onRepeatChange,
  disabled = false,
  size: sizeProp,
  className,
}: TransportProps) {
  const compact = useSize(sizeProp).variant === 'compact'
  const icon = compact ? 'icon-compact' : 'icon'

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {onShuffleChange && (
        <Button
          variant="ghost"
          size={icon}
          aria-label="Shuffle"
          aria-pressed={shuffle}
          active={shuffle}
          disabled={disabled}
          onClick={() => onShuffleChange(!shuffle)}
        >
          <Shuffle />
        </Button>
      )}
      <Button variant="ghost" size={icon} aria-label="Previous" disabled={disabled} onClick={onPrevious}>
        <SkipBack />
      </Button>
      <Button
        variant="primary"
        size={icon}
        aria-label={playing ? 'Pause' : 'Play'}
        disabled={disabled}
        onClick={onPlayPause}
      >
        {playing ? <Pause /> : <Play />}
      </Button>
      <Button variant="ghost" size={icon} aria-label="Next" disabled={disabled} onClick={onNext}>
        <SkipForward />
      </Button>
      {onRepeatChange && (
        <Button
          variant="ghost"
          size={icon}
          aria-label={REPEAT_LABEL[repeat]}
          aria-pressed={repeat !== 'off'}
          active={repeat !== 'off'}
          disabled={disabled}
          onClick={() => onRepeatChange(NEXT_REPEAT[repeat])}
        >
          {repeat === 'one' ? <Repeat1 /> : <Repeat />}
        </Button>
      )}
    </div>
  )
}

export type { TransportProps }
export { Transport }
