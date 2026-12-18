/*!
 * Local addition: an agent's status as a chip, on modo-ui's Badge.
 */

'use client'

import Badge from '@justanarthur/modo-ui/components/data-display/badge'
import type { BadgeColor } from '@justanarthur/modo-ui/components/data-display/badge/variants'
import type { SizeVariant } from '@justanarthur/modo-ui/lib/size-scale'
import type { AgentStatus } from '../../../lib/types'

const STATUS: Record<AgentStatus, { color: BadgeColor; label: string }> = {
  working: { color: 'teal', label: 'Working' },
  waiting: { color: 'amber', label: 'Waiting for you' },
  done: { color: 'green', label: 'Done' },
  failed: { color: 'red', label: 'Failed' },
}

interface StatusChipProps {
  /** What the agent is doing. */
  status: AgentStatus
  /** The words on the chip, such as "On shift". Defaults to the status's own: Working, Waiting for you, Done, Failed. */
  label?: string
  /** A step on the size ladder. Defaults to the surrounding SizeProvider. */
  size?: SizeVariant
  /** Classes for the chip. */
  className?: string
}

/**
 * An agent's status: working, waiting for you, done or failed, as a dot in its
 * status hue and a word.
 *
 * Working is teal, waiting amber, done green and failed red, the same hues
 * wherever a status shows (the badge, a card, a log). A new status springs the
 * chip's width and crossfades the word, as Badge does. The word is the
 * status's own unless `label` says it in the product's voice ("On shift",
 * "Done for today").
 *
 * @example {@include ./examples.mdx}
 */
export default function StatusChip({ status, label, size, className }: StatusChipProps) {
  const { color, label: own } = STATUS[status]
  return (
    <Badge variant="dot" color={color} size={size} className={className}>
      {label ?? own}
    </Badge>
  )
}

export type { StatusChipProps }
export { StatusChip }
