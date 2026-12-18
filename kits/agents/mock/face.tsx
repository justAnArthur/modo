// Docs-only: an agent's face from just-ai-avatar, the avatar slot's intended filler, in its glow look and on its
// team's hue. The still SVG as an image, so a React page draws it without mounting Preact.

import { renderAvatarSVG } from '@justanarthur/just-ai-avatar'
import type { Tone } from '../lib/types'

// The OKLCH hue of each badge colour (ui/tokens/colors.css), which the avatar takes as its own.
const HUE: Record<Tone, number> = {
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

/** An agent's glow avatar: `seed` picks its body, eyes and accessory; `tone` its hue. `size` in px. */
export function Face({
  tone,
  seed,
  size = 40,
  className,
}: {
  tone: Tone
  seed?: string
  size?: number
  className?: string
}) {
  const svg = renderAvatarSVG({
    seed: seed ?? tone,
    look: 'glow',
    hue: HUE[tone],
    saturation: tone === 'gray' ? 10 : 92,
    size,
    animate: false,
  })
  return (
    <img
      src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
      width={size}
      height={size}
      alt=""
      className={`block shrink-0${className ? ` ${className}` : ''}`}
    />
  )
}
