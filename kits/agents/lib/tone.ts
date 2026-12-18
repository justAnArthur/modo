import type { Tone } from './types'

/** A team's hue as its tone scope: `bg-modo-tone-*` and `text-modo-tone-ink` inside it mix that hue. */
export const TONE_CLASS: Record<Tone, string> = {
  gray: 'tone-modo-gray',
  red: 'tone-modo-red',
  orange: 'tone-modo-orange',
  amber: 'tone-modo-amber',
  yellow: 'tone-modo-yellow',
  lime: 'tone-modo-lime',
  green: 'tone-modo-green',
  emerald: 'tone-modo-emerald',
  teal: 'tone-modo-teal',
  cyan: 'tone-modo-cyan',
  blue: 'tone-modo-blue',
  indigo: 'tone-modo-indigo',
  violet: 'tone-modo-violet',
  purple: 'tone-modo-purple',
  fuchsia: 'tone-modo-fuchsia',
  pink: 'tone-modo-pink',
  rose: 'tone-modo-rose',
}
