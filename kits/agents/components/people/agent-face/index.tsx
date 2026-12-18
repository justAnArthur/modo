/*!
 * Local addition: an agent's face, just-ai-avatar's still glow avatar on its team's hue, for the slots the kit's
 * components take.
 */

'use client'

import { renderAvatarSVG } from '@justanarthur/just-ai-avatar/svg'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { useMemo } from 'react'
import { TONE_HUE } from '../../../lib/tone'
import type { Tone } from '../../../lib/types'

interface AgentFaceOptions {
  /** The team's hue: the face's glow. */
  tone: Tone
  /** Picks its body, eyes and accessory: the same seed always draws the same face. Defaults to the tone. */
  seed?: string
  /** Its width and height, in px. Defaults to `40`. */
  size?: number
}

interface AgentFaceProps extends AgentFaceOptions {
  /** Classes for the image. */
  className?: string
}

/**
 * The face as SVG text, the same the component draws: for a build step that writes faces to files, or an
 * `<img>` of your own. Ids are prefixed with the seed, made a valid XML name, so several inline SVGs never share one.
 */
function agentFaceSvg({ tone, seed = tone, size = 40 }: AgentFaceOptions): string {
  return renderAvatarSVG(
    { seed, look: 'glow', hue: TONE_HUE[tone], saturation: tone === 'gray' ? 10 : 92, size, animate: false },
    { idPrefix: idPrefixOf(seed) },
  )
}

/** A seed as an SVG id prefix: a letter first, then only letters, digits, `-` and `_`. */
function idPrefixOf(seed: string): string {
  return `face-${seed.replace(/[^A-Za-z0-9_-]/g, '_')}`
}

/**
 * An agent's face: just-ai-avatar's glow avatar, still, on its team's hue. It is what the avatar and faces slots
 * of `AgentBadge`, `ListingCard`, `IntegrationSettings` and the outputs are drawn for.
 *
 * It is an image with no alt text: the agent's name is always written beside it. Import it from its own path,
 * `@justanarthur/modo-ui-agents/components/people/agent-face`, which needs `@justanarthur/just-ai-avatar` (0.7.0
 * or later, an optional peer); the kit's root entry never imports it. `agentFaceSvg` gives the same face as SVG
 * text.
 *
 * @example {@include ./examples.mdx}
 */
export default function AgentFace({ tone, seed, size = 40, className }: AgentFaceProps) {
  const src = useMemo(
    () => `data:image/svg+xml,${encodeURIComponent(agentFaceSvg({ tone, seed, size }))}`,
    [tone, seed, size],
  )
  return <img src={src} width={size} height={size} alt="" className={cn('block shrink-0', className)} />
}

export type { AgentFaceOptions, AgentFaceProps }
export { AgentFace, agentFaceSvg, idPrefixOf }
