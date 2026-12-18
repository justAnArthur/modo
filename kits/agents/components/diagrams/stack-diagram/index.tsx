/*!
 * Local addition: a stack of layers, top to bottom, each with its parts.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { Tone } from '../../../lib/types'

const GROUND = {
  stone: 'bg-modo-sunken text-modo-foreground',
  field: 'bg-modo-tone-field text-modo-foreground',
  ink: 'dark bg-modo-sunken text-modo-foreground',
  forest: 'dark bg-modo-background text-modo-foreground',
} as const

const STEP = ['', 'lg:ml-6', 'lg:ml-12', 'lg:ml-18', 'lg:ml-24', 'lg:ml-30']

interface StackLayer {
  /** The layer's name. */
  name: string
  /** A mark before the name. */
  mark?: ReactNode
  /** What it is, one sentence. */
  what: string
  /** What it holds, as chips. */
  parts: string[]
  /** Its ground: `stone`, a `field` of the diagram's tone, `ink` or `forest` (the last two on the dark side). */
  ground: keyof typeof GROUND
}

interface StackDiagramProps {
  /** The layers, top to bottom. */
  layers: StackLayer[]
  /** The hue of the `field` layers. Defaults to `"emerald"`. */
  tone?: Tone
  /** Labels the list for assistive tech. Defaults to `"The stack, top to bottom"`. */
  label?: string
  /** Step each layer in a little from the last on a wide screen, so the stack reads as resting on what is below. Defaults to `true`. */
  stepped?: boolean
  /** Classes for the list. */
  className?: string
}

/**
 * A system as the layers it is built from, top to bottom: each a slab with
 * its name, a sentence and the parts it holds.
 *
 * The slabs run from the page's stone to the forest, lighter on top, so the
 * eye reads down into what runs underneath. On a wide screen each steps in a
 * little from the one above. It is an ordered list, read in order by a screen
 * reader.
 *
 * @example {@include ./examples.mdx}
 */
export default function StackDiagram({
  layers,
  tone = 'emerald',
  label = 'The stack, top to bottom',
  stepped = true,
  className,
}: StackDiagramProps) {
  return (
    <ol aria-label={label} className={cn('m-0 grid list-none gap-2 p-0', TONE_CLASS[tone], className)}>
      {layers.map((layer, index) => (
        <li
          key={layer.name}
          className={cn(
            'rounded-modo-3xl px-6 py-5',
            GROUND[layer.ground],
            stepped && STEP[Math.min(index, STEP.length - 1)],
          )}
        >
          <p className="m-0 flex items-center gap-2.5 text-modo-display weight-modo-semibold">
            {layer.mark}
            {layer.name}
          </p>
          <p className="m-0 mt-1 text-modo-body text-modo-muted-foreground">{layer.what}</p>
          <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
            {layer.parts.map(part => (
              <li key={part} className="rounded-full bg-modo-active px-3 py-1 text-modo-caption">
                {part}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

export type { StackDiagramProps, StackLayer }
export { StackDiagram }
