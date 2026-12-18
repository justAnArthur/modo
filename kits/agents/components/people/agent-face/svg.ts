/*!
 * Local addition: an agent's face as SVG text, just-ai-avatar's still glow avatar on its team's hue. No
 * 'use client': a server component or a build step calls it as it is.
 */

import { renderAvatarSVG } from '@justanarthur/just-ai-avatar/svg'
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

/**
 * The face as SVG text, the same `AgentFace` draws: for a build step that writes faces to files, a server
 * component, or an `<img>` of your own. Ids are prefixed with `idPrefixOf(seed)`, so inline SVGs of different
 * seeds never share one. Import it from `@justanarthur/modo-ui-agents/components/people/agent-face/svg`.
 */
function agentFaceSvg({ tone, seed = tone, size = 40 }: AgentFaceOptions): string {
  return renderAvatarSVG(
    { seed, look: 'glow', hue: TONE_HUE[tone], saturation: tone === 'gray' ? 10 : 92, size, animate: false },
    { idPrefix: idPrefixOf(seed) },
  )
}

/**
 * A seed as an SVG id prefix: `face-`, then the seed with every character other than a letter, a digit or `-`
 * written as `_` and its code point in hex and `_` (`.` is `_2e_`, `_` itself `_5f_`). Different seeds always
 * give different prefixes, and every prefix is a valid XML name.
 */
function idPrefixOf(seed: string): string {
  return `face-${[...seed].map(char => (/[A-Za-z0-9-]/.test(char) ? char : `_${char.codePointAt(0)!.toString(16)}_`)).join('')}`
}

export type { AgentFaceOptions }
export { agentFaceSvg, idPrefixOf }
