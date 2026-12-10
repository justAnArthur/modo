/*
 * Mock: album art and file previews for the docs, made only of tokens (a
 * gradient across the theme's hues), so nothing loads and both schemes hold.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { NowPlayingTrack } from '../blocks/activities/now-playing'
import { TRACK } from './data'

export type ArtworkVariant = 'aurora' | 'dusk' | 'night'

// Literal table: UnoCSS only generates the classes it can read whole.
const FILL: Record<ArtworkVariant, string> = {
  aurora: 'bg-linear-to-br from-modo-status-info via-modo-brand to-modo-status-success',
  dusk: 'bg-linear-to-br from-modo-status-warning via-modo-status-error to-modo-brand',
  night: 'bg-linear-to-tr from-modo-ink via-modo-brand to-modo-status-info',
}

/** The color each variant leans to: the artwork's tint, data a player would read from the image. */
export const ARTWORK_TINT: Record<ArtworkVariant, string> = {
  aurora: 'var(--modo-ui-badge-cyan)',
  dusk: 'var(--modo-ui-badge-orange)',
  night: 'var(--modo-ui-badge-violet)',
}

/** A square of generated art that fills its tile. */
export function MockArtwork({ variant = 'aurora', className }: { variant?: ArtworkVariant; className?: string }) {
  return (
    <span aria-hidden className={cn('relative block size-full overflow-hidden', FILL[variant], className)}>
      <span className="absolute -right-1/4 -bottom-1/4 size-3/4 rounded-full bg-modo-ink/25" />
      <span className="absolute top-1/5 left-1/5 size-1/4 rounded-full bg-modo-thumb/40" />
    </span>
  )
}

/** The mock track, with generated artwork. */
export const PLAYING: NowPlayingTrack = { ...TRACK, artwork: <MockArtwork />, tint: ARTWORK_TINT.aurora }
