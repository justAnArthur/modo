/*!
 * Ported from Fluid Functionalism — github.com/mickadesign/fluid-functionalism
 * `registry/default/badge.tsx` @ b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * MIT License © 2026 Micka Touillaud — fluidfunctionalism.com (notice: LICENSE.fluid-functionalism)
 * Local changes: see PORTING.md.
 */

import { cva } from 'class-variance-authority'
import type { SizeVariant } from '../../../lib/size-scale'

export const badgeColors = {
  gray: 'var(--modo-ui-badge-gray)',
  red: 'var(--modo-ui-badge-red)',
  orange: 'var(--modo-ui-badge-orange)',
  amber: 'var(--modo-ui-badge-amber)',
  yellow: 'var(--modo-ui-badge-yellow)',
  lime: 'var(--modo-ui-badge-lime)',
  green: 'var(--modo-ui-badge-green)',
  emerald: 'var(--modo-ui-badge-emerald)',
  teal: 'var(--modo-ui-badge-teal)',
  cyan: 'var(--modo-ui-badge-cyan)',
  blue: 'var(--modo-ui-badge-blue)',
  indigo: 'var(--modo-ui-badge-indigo)',
  violet: 'var(--modo-ui-badge-violet)',
  purple: 'var(--modo-ui-badge-purple)',
  fuchsia: 'var(--modo-ui-badge-fuchsia)',
  pink: 'var(--modo-ui-badge-pink)',
  rose: 'var(--modo-ui-badge-rose)',
} as const

export type BadgeColor = keyof typeof badgeColors

/** Solid, dot, or the dot badge's neutral frame without the dot. */
export type BadgeVariant = 'solid' | 'dot' | 'outline'

/** A step on the size ladder. */
export type BadgeSize = SizeVariant

export const badgeVariants = cva('inline-flex items-center weight-modo-medium whitespace-nowrap', {
  variants: {
    variant: {
      solid: '',
      dot: 'border border-modo-border text-modo-foreground',
      outline: 'border border-modo-border text-modo-foreground',
    },
    size: {
      default: 'h-6 px-2.5 text-modo-caption gap-1.5',
      compact: 'h-5 px-2 text-modo-caption-compact gap-1',
    },
  },
  defaultVariants: {
    variant: 'solid',
    size: 'default',
  },
})
