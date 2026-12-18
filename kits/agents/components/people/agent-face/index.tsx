/*!
 * Local addition: an agent's face, just-ai-avatar's still glow avatar on its team's hue, for the slots the kit's
 * components take.
 */

'use client'

import { cn } from '@justanarthur/modo-ui/lib/utils'
import { useMemo } from 'react'
import { type AgentFaceOptions, agentFaceSvg } from './svg'

interface AgentFaceProps extends AgentFaceOptions {
  /** Classes for the image. */
  className?: string
}

/**
 * An agent's face: just-ai-avatar's glow avatar, still, on its team's hue. It is what the avatar and faces slots
 * of `AgentBadge`, `ListingCard`, `IntegrationSettings` and the outputs are drawn for.
 *
 * It is an image with no alt text: the agent's name is always written beside it. Import it from its own path,
 * `@justanarthur/modo-ui-agents/components/people/agent-face`, which needs `@justanarthur/just-ai-avatar` (0.7.0
 * or later, an optional peer); the kit's root entry never imports it. The same face as SVG text, for a server
 * component or a build step, is `agentFaceSvg` from `.../agent-face/svg`, which has no `'use client'`.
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
export { AgentFace }
