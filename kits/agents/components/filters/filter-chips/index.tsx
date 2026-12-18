/*!
 * Local addition: filter choices as toggle chips with a team dot and a count, on modo-ui's Button.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import type { SizeVariant } from '@justanarthur/modo-ui/lib/size-scale'
import { useControllableState } from '@justanarthur/modo-ui/lib/use-controllable-state'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { TONE_CLASS } from '../../../lib/tone'
import type { Tone } from '../../../lib/types'

interface FilterOption {
  /** The value it filters by. */
  value: string
  /** Its name. */
  label: string
  /** How many listings it holds, shown after the name. */
  count?: number
  /** A team or kind of work's hue, shown as a dot before the name. */
  tone?: Tone
}

interface FilterChipsProps {
  /** The choices, in order. */
  options: FilterOption[]
  /** The chosen value. Controlled: pair it with `onValueChange`. */
  value?: string
  /** The value chosen first when uncontrolled. Defaults to the first option. */
  defaultValue?: string
  /** Called with the value when the choice changes. */
  onValueChange?: (value: string) => void
  /** Names the group for assistive tech, such as "Kind of work". */
  label: string
  /** A step on the size ladder. Defaults to the surrounding SizeProvider. */
  size?: SizeVariant
  /** Classes for the row. */
  className?: string
}

/**
 * One choice among a few filters, such as the kind of work or teams against
 * single agents: a row of toggle buttons, the chosen one pressed and filled,
 * each with an optional dot in its hue and a count.
 *
 * A filter is not a view switch, so these are buttons in a labelled fieldset,
 * each `aria-pressed`, not tabs: Tab moves between them and Enter or Space
 * picks. They wrap onto a second line when the row is narrow. A count of zero
 * still shows, so an empty filter says so before it is picked.
 *
 * @example {@include ./examples.mdx}
 */
export default function FilterChips({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  size,
  className,
}: FilterChipsProps) {
  const [chosen, setChosen] = useControllableState(value, defaultValue ?? options[0]?.value ?? '', onValueChange)
  return (
    <fieldset className={cn('m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0', className)}>
      <legend className="sr-only">{label}</legend>
      {options.map(option => {
        const on = option.value === chosen
        return (
          <Button
            key={option.value}
            size={size}
            variant={on ? 'primary' : 'secondary'}
            aria-pressed={on}
            onClick={() => setChosen(option.value)}
          >
            <span className="inline-flex items-center gap-1.5">
              {option.tone && (
                <span aria-hidden className={cn('size-2 rounded-full bg-modo-tone', TONE_CLASS[option.tone])} />
              )}
              {option.label}
              {option.count !== undefined && <span className="tabular-nums">{option.count}</span>}
            </span>
          </Button>
        )
      })}
    </fieldset>
  )
}

export type { FilterChipsProps, FilterOption }
export { FilterChips }
