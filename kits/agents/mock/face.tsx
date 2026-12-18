// Docs-only: a stand-in for an agent's glow avatar (an app passes just-ai-avatar's, or any picture), drawn on
// the tone scope's hue so a team reads as one family.

import { cn } from '@justanarthur/modo-ui/lib/utils'
import { TONE_CLASS } from '../lib/tone'
import type { Tone } from '../lib/types'

/** An agent's face: a soft body in its team's hue, two eyes. `size` in px. */
export function Face({ tone, size = 40, className }: { tone: Tone; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden
      className={cn('block shrink-0', TONE_CLASS[tone], className)}
    >
      <rect x="2" y="2" width="36" height="36" rx="11" className="fill-modo-tone-wash" />
      <path d="M9 38 C9 22 13 11 20 11 C27 11 31 22 31 38 Z" className="fill-modo-tone" />
      <circle cx="16.5" cy="22" r="2.2" className="fill-modo-foreground" />
      <circle cx="23.5" cy="22" r="2.2" className="fill-modo-foreground" />
    </svg>
  )
}
