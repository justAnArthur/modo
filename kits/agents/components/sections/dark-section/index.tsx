/*!
 * Local addition: a forest section in a light page.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

interface DarkSectionProps {
  /** The section's content. */
  children?: ReactNode
  /** The element. Defaults to `"section"`. */
  as?: 'section' | 'div' | 'footer' | 'aside'
  /** Labels the section for assistive tech, by the id of its heading. */
  'aria-labelledby'?: string
  /** Classes for the section: its padding. Defaults to `'px-6 py-16'`. */
  className?: string
}

/**
 * A dark section in a light page: the theme's forest, with everything in it
 * on its dark side.
 *
 * It is the `.dark` scheme on a subtree, not a colour of its own: every token
 * inside re-resolves (ink turns light, paper turns forest, the focus ring
 * moss), so any component dropped in reads right without a prop. Under a
 * dark page it changes nothing.
 *
 * @example {@include ./examples.mdx}
 */
export default function DarkSection({
  children,
  as: Tag = 'section',
  className = 'px-6 py-16',
  ...props
}: DarkSectionProps) {
  return (
    <Tag className={cn('dark bg-modo-background text-modo-foreground', className)} {...props}>
      {children}
    </Tag>
  )
}

export type { DarkSectionProps }
export { DarkSection }
