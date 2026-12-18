/*!
 * Local addition: filter choices as tabs with a team dot and a count, on modo-ui's subtle Tabs.
 */

'use client'

import Tabs from '@justanarthur/modo-ui/components/navigation/tabs'
import type { SizeVariant } from '@justanarthur/modo-ui/lib/size-scale'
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

interface FilterTabsProps {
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
  /** Classes for the strip. */
  className?: string
}

/**
 * One choice among a few filters, such as the kind of work or teams against
 * single agents: modo-ui's subtle tabs, each with an optional dot in its hue
 * and a count.
 *
 * The chosen tab's pill travels to the next one as a liquid indicator, one
 * hover highlight glides along the strip, and the chosen label turns semibold
 * without moving its neighbours. Arrows move focus, Enter or Space chooses. A
 * strip wider than its container scrolls inside itself. A count of zero
 * still shows, so an empty filter says so before it is picked.
 *
 * @example {@include ./examples.mdx}
 */
export default function FilterTabs({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  size,
  className,
}: FilterTabsProps) {
  return (
    <Tabs
      variant="subtle"
      value={value}
      defaultValue={defaultValue ?? options[0]?.value}
      onValueChange={onValueChange}
      size={size}
    >
      <Tabs.List aria-label={label} className={className}>
        {options.map(option => (
          <Tabs.Item
            key={option.value}
            value={option.value}
            label={
              <span className="inline-flex items-center gap-1.5">
                {option.tone && (
                  <span aria-hidden className={cn('size-2 rounded-full bg-modo-tone', TONE_CLASS[option.tone])} />
                )}
                {option.label}
                {option.count !== undefined && (
                  <span className="tabular-nums text-modo-muted-foreground">{option.count}</span>
                )}
              </span>
            }
          />
        ))}
      </Tabs.List>
    </Tabs>
  )
}

export type { FilterOption, FilterTabsProps }
export { FilterTabs }
