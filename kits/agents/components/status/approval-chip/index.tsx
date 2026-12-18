/*!
 * Local addition: where a call that needs a yes stands, as a chip on modo-ui's Badge.
 */

'use client'

import Badge from '@justanarthur/modo-ui/components/data-display/badge'
import type { BadgeColor } from '@justanarthur/modo-ui/components/data-display/badge/variants'
import type { SizeVariant } from '@justanarthur/modo-ui/lib/size-scale'
import type { ApprovalState } from '../../../lib/types'

const APPROVAL: Record<ApprovalState, { color: BadgeColor; label: string }> = {
  needed: { color: 'amber', label: 'Needs your yes' },
  approved: { color: 'green', label: 'Approved' },
  denied: { color: 'red', label: 'Denied' },
  auto: { color: 'gray', label: 'Approved by policy' },
}

interface ApprovalChipProps {
  /** Where the call stands. */
  state: ApprovalState
  /** The words on the chip. Defaults to the state's own: Needs your yes, Approved, Denied, Approved by policy. */
  label?: string
  /** A step on the size ladder. Defaults to the surrounding SizeProvider. */
  size?: SizeVariant
  /** Classes for the chip. */
  className?: string
}

/**
 * Where a call that needs a person's yes stands: needed, approved, denied, or
 * approved by policy without asking.
 *
 * A solid chip, so it reads apart from an agent's status dot beside it: amber
 * while it waits, green once approved, red when denied, neutral when a policy
 * said yes on its own.
 *
 * @example {@include ./examples.mdx}
 */
export default function ApprovalChip({ state, label, size, className }: ApprovalChipProps) {
  const { color, label: own } = APPROVAL[state]
  return (
    <Badge color={color} size={size} className={className}>
      {label ?? own}
    </Badge>
  )
}

export type { ApprovalChipProps }
export { ApprovalChip }
