import type { Tone } from './types'

/** A team's hue as its tone scope: `bg-modo-tone-*` and `text-modo-tone-ink` inside it mix that hue. */
export const TONE_CLASS: Record<Tone, string> = {
  emerald: 'tone-modo-emerald',
  lime: 'tone-modo-lime',
  green: 'tone-modo-green',
  teal: 'tone-modo-teal',
  cyan: 'tone-modo-cyan',
  amber: 'tone-modo-amber',
  yellow: 'tone-modo-yellow',
  orange: 'tone-modo-orange',
  rose: 'tone-modo-rose',
}
