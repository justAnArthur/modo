/*!
 * Ported from Fluid Functionalism — github.com/mickadesign/fluid-functionalism
 * `registry/base/accordion.tsx` @ b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * MIT License © 2026 Micka Touillaud — fluidfunctionalism.com (notice: LICENSE.fluid-functionalism)
 * Local changes: see PORTING.md.
 */

'use client'

import { createContext, type MutableRefObject, useContext, useMemo } from 'react'
import { useControllableState } from '../../../lib/use-controllable-state'
import type { ItemRect } from '../../../lib/use-fluid-hover'

/** What an open item tints in an `Accordion.Group`, whose magnetic hover draws in every case. */
type AccordionHighlight = 'trigger' | 'item'

/** A standalone root's or item's highlight: the group's, or `none`, which draws no hover fill and no open tint. */
type AccordionStandaloneHighlight = AccordionHighlight | 'none'

interface AccordionSingleProps {
  type?: 'single'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  collapsible?: boolean
}

interface AccordionMultipleProps {
  type: 'multiple'
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  collapsible?: never
}

/** `type` decided at runtime (a wrapper's own prop): the value's shape follows it. */
interface AccordionEitherProps {
  type: 'single' | 'multiple'
  value?: string | string[]
  defaultValue?: string | string[]
  onValueChange?: (value: string | string[]) => void
  collapsible?: boolean
}

/** The value props both roots take: one open item, or several. */
type AccordionValueProps = AccordionSingleProps | AccordionMultipleProps | AccordionEitherProps

const NONE: string[] = []

/**
 * Both roots' state, in Base UI's shape (`value: string[]`, `multiple`): one
 * open value in single mode, the list in multiple mode. Single mode refuses to
 * close its open item when `collapsible` is `false`.
 */
function useAccordionValue(props: AccordionValueProps) {
  // Every member fits the widest one; the union only checks the shapes against a literal `type`.
  const { type, value, defaultValue, onValueChange: onChange, collapsible } = props as AccordionEitherProps
  const multiple = type === 'multiple'
  const [current, setCurrent] = useControllableState(value, defaultValue ?? (multiple ? NONE : ''), onChange)

  const list = typeof current === 'string' ? (current ? [current] : NONE) : current
  const key = list.join('\n')
  // Keyed on the values, not the fresh array.
  const open = useMemo(() => list, [key])

  const onValueChange = (next: string[]) => {
    if (multiple) return setCurrent(next)
    if (next.length === 0 && collapsible === false) return
    setCurrent(next[0] ?? '')
  }

  return { open, key, onValueChange, multiple }
}

/** Strips the value props, leaving what goes on the root element. */
function htmlProps<P extends AccordionValueProps>({
  type: _type,
  value: _value,
  defaultValue: _defaultValue,
  onValueChange: _onValueChange,
  collapsible: _collapsible,
  ...rest
}: P) {
  return rest
}

interface AccordionGroupContextValue {
  registerItem: (index: number, element: HTMLElement | null) => void
  registerFullItem: (index: number, element: HTMLElement | null) => void
  activeIndex: number | null
  remeasure: () => void
  openValues: Set<string>
  openItemRects: Map<number, ItemRect>
  /** The group's choice; its items draw the `"item"` tint themselves. */
  highlight: AccordionHighlight
  /** A closed row is hovered: open tints step back. */
  dimOpen: boolean
}

const AccordionGroupContext = createContext<AccordionGroupContextValue | null>(null)

/** A root's `hiddenUntilFound`, for its panels. */
const HiddenUntilFoundContext = createContext(false)

/**
 * A `native` root's items until the page has hydrated: each is a `<details>`, all named alike in single mode (one
 * open at a time), registered by value so the accordion takes over in the state the visitor left them in.
 */
interface NativeDetails {
  name?: string
  /** Each item's element (a `<details>`, or a `<div>` for a disabled one) and whether it is open. */
  items: Map<string, { element: HTMLElement; open: () => boolean }>
}

const NativeContext = createContext<NativeDetails | null>(null)

/** Where the focus was in a `native` root as it hydrated: an item's trigger, or the nth focusable in its panel. */
type NativeFocus = { value: string; part: 'trigger' | number }

/** A `native` root's focus at hydration, taken back by the remounted trigger or panel that held it. */
const NativeFocusContext = createContext<MutableRefObject<NativeFocus | null> | null>(null)

/** What can hold the focus in a panel, in the same order before hydration and after. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** A standalone root's open values and highlight. */
const StandaloneContext = createContext<{ open: Set<string>; highlight?: AccordionStandaloneHighlight }>({
  open: new Set(),
})

interface AccordionItemContextValue {
  index?: number
  value: string
  isOpen: boolean
  triggerRef: MutableRefObject<HTMLDivElement | null>
  highlight: AccordionStandaloneHighlight
  /** Where the row was last pressed, in px from its left edge; the panel grows from there. */
  press: MutableRefObject<number | null>
  disabled?: boolean
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(null)

function useAccordionItem() {
  const ctx = useContext(AccordionItemContext)
  if (!ctx) throw new Error('Accordion.Trigger and Accordion.Content must be used within an Accordion.Item')
  return ctx
}

export type {
  AccordionGroupContextValue,
  AccordionHighlight,
  AccordionItemContextValue,
  AccordionStandaloneHighlight,
  AccordionValueProps,
  NativeDetails,
  NativeFocus,
}
export {
  AccordionGroupContext,
  AccordionItemContext,
  FOCUSABLE,
  HiddenUntilFoundContext,
  htmlProps,
  NativeContext,
  NativeFocusContext,
  StandaloneContext,
  useAccordionItem,
  useAccordionValue,
}
