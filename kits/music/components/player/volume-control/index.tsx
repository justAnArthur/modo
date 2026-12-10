/*!
 * Local addition: a player's volume for the music kit, on modo-ui's Slider.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import Slider from '@justanarthur/modo-ui/components/inputs/slider'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { Volume, Volume1, Volume2, VolumeX } from 'lucide-react'

interface VolumeControlProps {
  /** From 0 to 1. */
  volume: number
  /** Called with the new volume, from 0 to 1, as the slider moves. */
  onVolumeChange?: (volume: number) => void
  /** Muted: the slider reads 0 and the button unmutes. Defaults to `false`. */
  muted?: boolean
  /** Called with mute's new state; without it, the button is only a glyph. */
  onMutedChange?: (muted: boolean) => void
  /** Classes for the row, such as its width. Defaults to `'w-36'`. */
  className?: string
}

function glyph(level: number) {
  if (level === 0) return VolumeX
  if (level < 0.34) return Volume
  if (level < 0.67) return Volume1
  return Volume2
}

/**
 * The volume: a mute button whose glyph follows the level, and modo-ui's
 * Slider at the compact step.
 *
 * Muted, the slider reads zero and the glyph is crossed out; moving the
 * slider while muted unmutes. The volume runs 0 to 1, as the player reports
 * it; the slider shows it in percent.
 *
 * @example {@include ./examples.mdx}
 */
export default function VolumeControl({
  volume,
  onVolumeChange,
  muted = false,
  onMutedChange,
  className = 'w-36',
}: VolumeControlProps) {
  const level = muted ? 0 : volume
  const Glyph = glyph(level)

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {onMutedChange ? (
        <Button
          variant="ghost"
          size="icon-compact"
          aria-label={muted ? 'Unmute' : 'Mute'}
          onClick={() => onMutedChange(!muted)}
        >
          <Glyph />
        </Button>
      ) : (
        <Glyph aria-hidden className="mx-1.5 size-4 shrink-0 text-modo-muted-foreground" strokeWidth={1.5} />
      )}
      <Slider
        className="mb-0 min-w-0 flex-1"
        size="compact"
        label="Volume"
        showValue={false}
        min={0}
        max={100}
        value={Math.round(level * 100)}
        formatValue={v => `${v}%`}
        onValueChange={v => {
          if (muted) onMutedChange?.(false)
          onVolumeChange?.((v as number) / 100)
        }}
      />
    </div>
  )
}

export type { VolumeControlProps }
export { VolumeControl }
