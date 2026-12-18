/*!
 * Local addition: a team's colour field, the ground its work sits on.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { Tone } from '../../../lib/types'

const STRENGTH = {
  field: 'bg-modo-tone-field',
  wash: 'bg-modo-tone-wash',
  soft: 'bg-modo-tone-soft',
} as const

interface ToneFieldProps {
  /** The team's hue. */
  tone: Tone
  /** How much of the hue: a full `field` (a use case's ground), a `wash` (a featured card), a `soft` tint (a row). Defaults to `"field"`. */
  strength?: keyof typeof STRENGTH
  /** The element. Defaults to `"div"`. */
  as?: 'div' | 'section' | 'article' | 'li'
  /** Classes for the field: its padding and corners. Defaults to `'rounded-modo-3xl p-6'`. */
  className?: string
  /** What sits on the field. */
  children?: ReactNode
}

/**
 * A team's colour as a whole field: the ground its work sits on.
 *
 * The field is the team's hue washed into the page's background, in three
 * strengths. Inside it the tone scope stays set, so `text-modo-tone-ink`
 * (labels in the team's colour) and `bg-modo-tone-soft` (rows) follow, and a
 * paper on it stays white. In dark the same hue washes into the forest. A
 * field is how a team shows its colour: never a stripe along an edge.
 *
 * @example {@include ./examples.mdx}
 */
export default function ToneField({
  tone,
  strength = 'field',
  as: Tag = 'div',
  className = 'rounded-modo-3xl p-6',
  children,
}: ToneFieldProps) {
  return <Tag className={cn(TONE_CLASS[tone], STRENGTH[strength], 'text-modo-foreground', className)}>{children}</Tag>
}

export type { ToneFieldProps }
export { ToneField }
