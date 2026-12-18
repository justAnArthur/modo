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

/**
 * Each team hue as an OKLCH hue angle, the one its badge colour (`--modo-ui-badge-*`) sits on: what a glow
 * avatar takes as its own hue. Gray has no chroma, so its angle is a cool grey's, 250.
 */
export const TONE_HUE: Record<Tone, number> = {
  gray: 250,
  red: 25.33,
  orange: 47.6,
  amber: 70.08,
  yellow: 86.05,
  lime: 130.85,
  green: 149.58,
  emerald: 162.48,
  teal: 182.5,
  cyan: 215.22,
  blue: 259.81,
  indigo: 277.12,
  violet: 292.72,
  purple: 303.9,
  fuchsia: 322.15,
  pink: 354.31,
  rose: 16.44,
}
