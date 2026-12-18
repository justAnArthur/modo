/*!
 * Local addition: every tool an agent can connect to, by shelf, for the agents kit.
 */

'use client'

import { useControllableState } from '@justanarthur/modo-ui/lib/use-controllable-state'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import FluidHover from '@justanarthur/modo-ui/primitives/systems/fluid-hover'
import type { IntegrationShelf } from '../../../lib/types'

interface IntegrationFieldProps {
  /** The shelves of tools, by kind of work. */
  shelves: IntegrationShelf[]
  /** The picked tool's id. Controlled: pair it with `onValueChange`. */
  value?: string | null
  /** The tool picked first when uncontrolled. Defaults to none. */
  defaultValue?: string | null
  /** Called with a tool's id when it is picked. */
  onValueChange?: (id: string) => void
  /** Pick a tool as the pointer rests on it or focus reaches it, not only on a press, so a panel beside the field follows. Defaults to `false`. */
  pickOnHover?: boolean
  /** Columns per shelf on a wide screen. Defaults to `3`. */
  columns?: 2 | 3 | 4
  /** Classes for the field. */
  className?: string
}

const COLUMNS = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4' } as const

/**
 * Every tool an agent can connect to, shelf by shelf: each a mark and a name,
 * in one ink until it is picked, then in its own colours.
 *
 * Each shelf is a grid of buttons with one hover highlight gliding between
 * them; the picked tool stays lit and `aria-pressed`. With `pickOnHover` the
 * pointer and the keyboard pick as they move, so an `IntegrationSettings`
 * beside it shows the tool under the pointer. A shelf with no tools is left
 * out.
 *
 * @example {@include ./examples.mdx}
 */
export default function IntegrationField({
  shelves,
  value,
  defaultValue = null,
  onValueChange,
  pickOnHover = false,
  columns = 3,
  className,
}: IntegrationFieldProps) {
  const [picked, setPicked] = useControllableState<string | null>(value, defaultValue, next => {
    if (next) onValueChange?.(next)
  })
  return (
    <div className={cn('grid gap-7', className)}>
      {shelves
        .filter(shelf => shelf.items.length)
        .map(shelf => (
          <section key={shelf.name} aria-label={shelf.name}>
            <h3 className="m-0 mb-1.5 text-modo-body weight-modo-medium text-modo-muted-foreground">{shelf.name}</h3>
            <FluidHover axis="xy" columns={columns} className={cn('grid grid-cols-2 gap-1', COLUMNS[columns])}>
              {shelf.items.map(item => {
                const on = item.id === picked
                const pick = () => setPicked(item.id)
                return (
                  <FluidHover.Item
                    key={item.id}
                    aria-pressed={on}
                    onClick={pick}
                    onMouseEnter={pickOnHover ? pick : undefined}
                    onFocus={pickOnHover ? pick : undefined}
                    className={cn(
                      'group/tool min-h-0 flex-row items-center justify-start gap-3 px-3 py-2.5 text-modo-subtitle',
                      on
                        ? 'bg-modo-active text-modo-foreground'
                        : 'text-modo-muted-foreground hover:text-modo-foreground',
                    )}
                  >
                    <span className={cn('inline-flex', on && 'hidden')}>{item.logo}</span>
                    <span className={cn('hidden', on && 'inline-flex')}>{item.brandLogo ?? item.logo}</span>
                    <span className="truncate">{item.name}</span>
                  </FluidHover.Item>
                )
              })}
            </FluidHover>
          </section>
        ))}
    </div>
  )
}

export type { IntegrationFieldProps }
export { IntegrationField }
