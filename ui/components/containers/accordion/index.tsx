/*!
 * Ported from Fluid Functionalism — github.com/mickadesign/fluid-functionalism
 * `registry/base/accordion.tsx` @ b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * MIT License © 2026 Micka Touillaud — fluidfunctionalism.com (notice: LICENSE.fluid-functionalism)
 * Local changes: see PORTING.md.
 */

'use client'

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { AnimatePresence } from 'motion/react'
import {
  type ForwardRefExoticComponent,
  forwardRef,
  type HTMLAttributes,
  isValidElement,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefAttributes,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { type IconComponent, useIcon } from '../../../lib/icon-context'
import { mergeRefs, useMergeRefs } from '../../../lib/merge-refs'
import { motion } from '../../../lib/motion'
import { useRowPosition } from '../../../lib/row-index'
import { useShape } from '../../../lib/shape-context'
import { type SizeVariant, useSize } from '../../../lib/size-context'
import { type SlotProps, slotRender } from '../../../lib/slot'
import { spring } from '../../../lib/springs'
import { useRegisterFluidHoverItem } from '../../../lib/use-fluid-hover'
import { useHydrated } from '../../../lib/use-hydrated'
import { useIsoLayoutEffect } from '../../../lib/use-iso-layout-effect'
import { cn } from '../../../lib/utils'
import { WeightLabel } from '../../../lib/weight-label'
import { SizeScope } from '../../../primitives/systems/sizes'
import { AccordionContent } from './accordion-content'
import {
  AccordionGroupContext,
  AccordionItemContext,
  type AccordionStandaloneHighlight,
  type AccordionValueProps,
  FOCUSABLE,
  HiddenUntilFoundContext,
  htmlProps,
  NativeContext,
  type NativeDetails,
  type NativeFocus,
  NativeFocusContext,
  StandaloneContext,
  useAccordionItem,
  useAccordionValue,
} from './accordion-context'
import { AccordionGroup } from './accordion-group'

// The literal is what the docs list; the union narrows `value` and `onValueChange` per `type`.
type AccordionProps = {
  /** The accordion's items (`Accordion.Item`). */
  children: ReactNode
  /** Whether one or multiple items can be expanded. Defaults to `"single"`. */
  type?: 'single' | 'multiple'
  /** In single mode, whether the open item closes when its row is pressed again; `false` keeps one item open. Defaults to `true`. */
  collapsible?: boolean
  /** Initially expanded item value — uncontrolled. A string for `type="single"`, an array for `type="multiple"`. */
  defaultValue?: string | string[]
  /** Controlled expanded value. A string for `type="single"`, an array for `type="multiple"`. */
  value?: string | string[]
  /** Called when the expanded value changes, with a string in single mode and an array in multiple mode. */
  onValueChange?: ((value: string) => void) | ((value: string[]) => void)
  /** What an open item tints: `item` holds a block across the row and its panel, `trigger` scopes it to the row and shows it on hover, `none` draws nothing (no hover fill, no open tint), for a trigger that brings its own look through `render` / `asChild`. The panel still morphs open and closed. Same prop on a standalone `Accordion.Item`; `Accordion.Group` takes `item` or `trigger` only, since its magnetic hover always draws. Defaults to `"item"`. */
  highlight?: AccordionStandaloneHighlight
  /** Pins the accordion's rows to one step of the size ladder (default 36px, compact 28px). Omitted, they follow the surrounding SizeProvider. */
  size?: SizeVariant
  /** Hides closed panels with `hidden="until-found"`, so the browser's find in page (and a link to an anchor inside) can reach their text and opens the item it lands in. React can't server-render `hidden="until-found"` (facebook/react#24740), so server HTML serves a closed panel's text unhidden, the panel collapsed and inert (not seen, focused or read out), and closed panels are searchable once the page has hydrated. Defaults to `false`. */
  hiddenUntilFound?: boolean
  /** Serves each item as a native `<details>` with its trigger as the `<summary>`, so the server HTML opens and closes without JavaScript (and find in page opens it); once the page has hydrated the items become the animated accordion, open as the visitor left them. Before then an item looks as it does after: the same row, label weight, chevron turn and open tint, with no hover fill and no morph. In single mode the items share a `name`, so one is open at a time where the browser supports it (elsewhere the first open one is kept at hydration); `collapsible={false}` holds once hydrated, reopening an item the visitor closed. A `render` / `asChild` trigger must be a DOM element (a `<button>`), which serves as the `<summary>` with its props. A disabled item serves a row that can't open. Hydration mounts the items again as the accordion: the focus stays on the trigger or panel element that had it, but a panel's own state (an iframe, a form's typing) starts over. Standalone `Accordion` only. Defaults to `false`. */
  native?: boolean
} & Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> &
  AccordionValueProps

type AccordionComponent = ForwardRefExoticComponent<AccordionProps & RefAttributes<HTMLDivElement>> & {
  Group: typeof AccordionGroup
  Item: typeof AccordionItem
  Trigger: typeof AccordionTrigger
  Content: typeof AccordionContent
}

/**
 * Collapsible sections with animated expand/collapse and fluid hover in
 * grouped mode.
 *
 * Accordion is the standalone form: every row carries its own hover fill,
 * or none under `highlight="none"`.
 * Accordion.Group takes the same props and adds one magnetic highlight that
 * glides between rows; it numbers its items itself. Built on Base UI
 * Accordion (WAI-ARIA wiring, keyboard navigation, focus management).
 * Uncontrolled through `defaultValue`, controlled through `value` +
 * `onValueChange`. Both roots fill their container's width.
 *
 * The panel grows out of its row (see Morph): a shape drips from where the
 * row was pressed (its middle, from the keyboard), widens into the whole
 * item, and the content is revealed by a clip from the same shape. Under the
 * default `highlight="item"` that shape is the open tint, melted into the
 * row through a liquid goo neck; closing folds it back into the row. The
 * rows below ride the shape's bottom edge, so nothing jumps. Under
 * `highlight="none"` the shape only clips the content: no tint, no hover fill.
 *
 * Under `native`, a standalone root serves its items as `<details>` /
 * `<summary>`, which open without JavaScript and look the same, and becomes
 * the accordion once the page has hydrated.
 *
 * Statics:
 * - `Accordion.Group` — the grouped root: the same `type`, `collapsible`, `value`, `defaultValue`, `onValueChange`, `highlight` (`item` or `trigger`), `size` and `hiddenUntilFound`.
 * - `Accordion.Item` — `value`, `disabled`, and `index` to override its place in a group.
 * - `Accordion.Trigger` — the row that toggles its item: `icon` swaps or hides the chevron, `weightShift={false}` renders a rich label once, `render` / `asChild` make your own element the whole trigger (`nativeButton={false}` for a non-button).
 * - `Accordion.Content` — the collapsible panel: `effect` (`'goo'` or a plain `'morph'`), the spring `tier` (`'slow'` or `'moderate'`), `contentClassName` for the inner row and `hiddenUntilFound` for this panel alone.
 *
 * @example {@include ./examples.mdx}
 * @source https://github.com/mickadesign/fluid-functionalism/blob/b3587bdbd83fc66c2a6aae3817ffb856cb09260b/registry/base/accordion.tsx Fluid Functionalism
 * @license MIT © 2026 Micka Touillaud
 */
const Accordion = forwardRef<HTMLDivElement, AccordionProps>((props, ref) => {
  const { children, highlight, size, hiddenUntilFound, native, className, ...rest } = props
  const accordion = useAccordionValue(props)
  const standalone = useMemo(() => ({ open: new Set(accordion.open), highlight }), [accordion.open, highlight])
  const hydrated = useHydrated()
  const name = useId()
  const served = useMemo<NativeDetails | null>(
    () => (native && !hydrated ? { name: accordion.multiple ? undefined : name, items: new Map() } : null),
    [native, hydrated, accordion.multiple, name],
  )

  const focus = useRef<NativeFocus | null>(null)

  // Runs once, on the hydrated server HTML, before the accordion replaces it: what the visitor opened or closed
  // stays so, and the trigger or panel element they had focused takes the focus back once remounted.
  useIsoLayoutEffect(() => {
    if (!served) return
    const active = document.activeElement
    // In page order; single mode puts the `<details>` before the disabled items, since a disabled item stays open
    // beside one the visitor opened and single mode keeps the first. Unchanged, nothing is reported.
    const all: string[] = []
    const toggled: string[] = []
    const fixed: string[] = []
    for (const [value, item] of served.items) {
      if (item.open()) {
        all.push(value)
        ;(item.element instanceof HTMLDetailsElement ? toggled : fixed).push(value)
      }
      if (!active || !item.element.contains(active)) continue
      const isTrigger = (el: Element) => el.parentElement === item.element && el.tagName === 'SUMMARY'
      focus.current = isTrigger(active)
        ? { value, part: 'trigger' }
        : { value, part: [...item.element.querySelectorAll(FOCUSABLE)].filter(el => !isTrigger(el)).indexOf(active) }
    }
    // A value whose item isn't rendered yet stays, untouched.
    const unseen = accordion.open.filter(value => !served.items.has(value))
    const opened = [...(accordion.multiple ? all : [...toggled, ...fixed]), ...unseen]
    const same = opened.length === accordion.open.length && opened.every(value => accordion.open.includes(value))
    if (!same) accordion.onValueChange(opened)
  }, [served])

  const items = (
    // Its own root even inside a group's panel, not one more row of that group.
    <AccordionGroupContext.Provider value={null}>
      <StandaloneContext.Provider value={standalone}>
        <NativeFocusContext.Provider value={focus}>
          <NativeContext.Provider value={served}>{children}</NativeContext.Provider>
        </NativeFocusContext.Provider>
      </StandaloneContext.Provider>
    </AccordionGroupContext.Provider>
  )

  return (
    <SizeScope size={size}>
      <HiddenUntilFoundContext.Provider value={hiddenUntilFound ?? false}>
        {served ? (
          <div ref={ref} className={cn('flex flex-col', className)} {...htmlProps(rest)}>
            {items}
          </div>
        ) : (
          <AccordionPrimitive.Root
            value={accordion.open}
            onValueChange={accordion.onValueChange}
            multiple={accordion.multiple}
            render={rootProps => {
              const { style: _style, ...root } = rootProps as HTMLAttributes<HTMLDivElement>
              return (
                <div {...root} ref={ref} className={cn('flex flex-col', className)} {...htmlProps(rest)}>
                  {items}
                </div>
              )
            }}
          />
        )}
      </HiddenUntilFoundContext.Provider>
    </SizeScope>
  )
}) as AccordionComponent

Accordion.displayName = 'Accordion'

interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Unique identifier for this item. */
  value: string
  /** Its place in an `Accordion.Group`, for the fluid hover. Defaults to its position among the group's children. */
  index?: number
  /** Whether this item is disabled. Defaults to `false`. */
  disabled?: boolean
  /** What this open item tints, as the standalone root's prop (`item`, `trigger` or `none`). Ignored inside a group, which decides for all its rows. Defaults to the standalone root's `highlight`, else `"item"`. */
  highlight?: AccordionStandaloneHighlight
  /** The item's `Accordion.Trigger` and `Accordion.Content`. */
  children: ReactNode
}

const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, index: indexProp, disabled, highlight: highlightProp, children, className, ...props }, ref) => {
    const internalRef = useRef<HTMLDivElement>(null)
    const group = useContext(AccordionGroupContext)
    const standalone = useContext(StandaloneContext)
    const native = useContext(NativeContext)
    const position = useRowPosition()
    const index = indexProp ?? position
    const highlight = group ? group.highlight : (highlightProp ?? standalone.highlight ?? 'item')
    const isOpen = group ? group.openValues.has(value) : standalone.open.has(value)
    const triggerRef = useRef<HTMLDivElement>(null)
    const press = useRef<number | null>(null)

    useRegisterFluidHoverItem(group?.registerItem, index, triggerRef)

    const registerFullItem = group?.registerFullItem
    useEffect(() => {
      if (!registerFullItem || index === undefined) return
      registerFullItem(index, isOpen ? internalRef.current : null)
      return () => registerFullItem(index, null)
    }, [index, registerFullItem, isOpen])

    const context = { index, value, isOpen, triggerRef, highlight, press, disabled }

    if (native) {
      // A disabled item is a `<div>`: a `<details>` would still open from a screen reader's click or find in page.
      const register = (element: HTMLElement | null) => {
        if (!element) return native.items.delete(value)
        native.items.set(value, {
          element,
          open: () => (element instanceof HTMLDetailsElement ? element.open : isOpen),
        })
      }
      // The `<details>` stands in for the item's `<div>` until hydration.
      const itemRef = mergeRefs(register, ref as Ref<HTMLElement>)
      const itemProps = { className: cn('relative', className), ...(props as HTMLAttributes<HTMLElement>) }
      return (
        <AccordionItemContext.Provider value={context}>
          {disabled ? (
            <div ref={itemRef} {...itemProps}>
              {children}
            </div>
          ) : (
            // `open` is what the server served; the visitor may have toggled it since, which hydration keeps.
            <details ref={itemRef} name={native.name} open={isOpen} suppressHydrationWarning {...itemProps}>
              {children}
            </details>
          )}
        </AccordionItemContext.Provider>
      )
    }

    return (
      <AccordionItemContext.Provider value={context}>
        <AccordionPrimitive.Item
          // Through Base UI, which merges it with the list-item registration arrow keys read.
          ref={mergeRefs(internalRef, ref)}
          value={value}
          disabled={disabled}
          render={itemProps => {
            const { style: _style, ...item } = itemProps as HTMLAttributes<HTMLDivElement>
            return (
              // Positioned in a group too, so the open tint covers the whole item.
              <div {...item} data-fluid-hover-index={index} className={cn('relative', className)} {...props}>
                {children}
              </div>
            )
          }}
        />
      </AccordionItemContext.Provider>
    )
  },
)

AccordionItem.displayName = 'AccordionItem'

interface AccordionTriggerProps extends SlotProps {
  /** Trigger label content. With `render`, it fills that element when the element has no children of its own. */
  children?: ReactNode
  /** The glyph at the row's end, which turns a quarter turn when the item opens (so give it a right-pointing one), or `false` for none. Defaults to the icon context's `chevron-right`. */
  icon?: IconComponent | false
  /** Whether the label gets heavier while the item is open. On, a hidden semibold copy reserves the label's width; off, it renders once and keeps its content's own weight, for rich content that shouldn't be duplicated in the DOM. Defaults to `true`. */
  weightShift?: boolean
  /** Whether the `render` / `asChild` element is a native `<button>`: pass `false` for a `<div>`, so Base UI adds the button role and keyboard handling itself. Defaults to `true`. */
  nativeButton?: boolean
}

const ROW = 'relative z-10 flex items-center w-full cursor-pointer outline-none select-none'

// A served item's open state is the browser's own (`details[open]`), so its look follows by selector alone, never
// by `isOpen` (the visitor may close an item served open): the summary without the list marker, then the open
// label, text, chevron and icon as the hydrated trigger draws them.
const NATIVE_SUMMARY = 'list-none [&::-webkit-details-marker]:hidden'
const OPEN_LABEL =
  '[details[open]>summary_&>span:last-child]:weight-modo-semibold [details[open]>summary_&>span:last-child]:text-modo-foreground'
const OPEN_TEXT = '[details[open]>summary_&]:text-modo-foreground'
const OPEN_GLYPH = '[details[open]>summary_&]:rotate-90'
const OPEN_ICON = '[details[open]>summary_&]:stroke-2 [details[open]>summary_&]:text-modo-foreground'

// Base UI tracks the trigger by the id it is given, so a slot element's own `id` must be that id.
const slotId = (el: unknown, id?: string) => {
  const own = isValidElement(el) ? (el.props as { id?: unknown }).id : undefined
  return typeof own === 'string' ? own : id
}

const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ children, className, icon, weightShift = true, render, asChild, nativeButton, ...props }, ref) => {
    const el = slotRender(render, asChild, children)
    const ChevronRight = useIcon('chevron-right')
    const Glyph = icon === false ? null : (icon ?? ChevronRight)
    const group = useContext(AccordionGroupContext)
    const native = useContext(NativeContext)
    const nativeFocus = useContext(NativeFocusContext)
    const { index, value, isOpen, triggerRef, highlight, press, disabled } = useAccordionItem()
    const shape = useShape()
    const sizeClasses = useSize()
    const [isHovered, setIsHovered] = useState(false)
    const isActive = group ? group.activeIndex === index : isHovered
    const lit = isOpen || isActive
    const own = useRef<HTMLElement>(null)
    const triggerElementRef = useMergeRefs(own, ref as Ref<HTMLElement>)

    // Remounted by hydration while it held the focus: it takes it back.
    useIsoLayoutEffect(() => {
      const held = nativeFocus?.current
      if (!nativeFocus || native || held?.value !== value || held.part !== 'trigger') return
      nativeFocus.current = null
      own.current?.focus()
    }, [])

    if (native) {
      // A button's attributes, on the row that stands in for it until hydration.
      const {
        type: _type,
        disabled: _disabled,
        ...summary
      } = props as HTMLAttributes<HTMLElement> & {
        type?: string
        disabled?: boolean
      }
      // A disabled item is no `<details>`: its trigger is a row that says so and can't be pressed or focused.
      const Row = disabled ? 'div' : 'summary'
      const off = disabled ? { role: 'button', 'aria-disabled': true, 'aria-expanded': isOpen } : undefined
      // Only a disabled item's state is fixed: an enabled one's open look follows `details[open]`.
      const fixedOpen = !!disabled && isOpen
      if (el) {
        if (typeof el.type !== 'string') {
          throw new Error('Accordion native: a render / asChild trigger must be a DOM element, such as a <button>')
        }
        // The element's own `ref` is attached once hydrated, to the element it then is.
        const {
          type: _elType,
          ref: _elRef,
          disabled: _elDisabled,
          className: elClass,
          ...elProps
        } = el.props as HTMLAttributes<HTMLElement> & { type?: string; ref?: unknown; disabled?: boolean }
        return (
          <Row
            {...summary}
            {...elProps}
            {...off}
            ref={triggerElementRef}
            id={slotId(el, props.id)}
            className={cn(className, elClass, NATIVE_SUMMARY)}
          />
        )
      }
      return (
        <Row
          ref={triggerElementRef}
          className={cn(
            ROW,
            sizeClasses.gap,
            shape.item,
            sizeClasses.px,
            sizeClasses.variant === 'compact' ? 'py-1' : 'py-2',
            'focus-visible:ring-1 focus-visible:ring-modo-focus-ring focus-visible:ring-offset-0',
            NATIVE_SUMMARY,
            className,
          )}
          {...summary}
          {...off}
        >
          {weightShift ? (
            <WeightLabel
              emphasized={fixedOpen}
              lit={fixedOpen}
              className={cn('flex-1 text-left', sizeClasses.text, OPEN_LABEL)}
            >
              {children}
            </WeightLabel>
          ) : (
            <span
              className={cn(
                'block min-w-0 flex-1 text-left transition-[color] duration-modo-fast',
                sizeClasses.text,
                fixedOpen ? 'text-modo-foreground' : 'text-modo-muted-foreground',
                OPEN_TEXT,
              )}
            >
              {children}
            </span>
          )}
          {Glyph && (
            <span
              className={cn('shrink-0 inline-flex items-center justify-center', fixedOpen && 'rotate-90', OPEN_GLYPH)}
            >
              <Glyph
                size={sizeClasses.icon}
                strokeWidth={fixedOpen ? 2 : 1.5}
                className={cn(
                  'transition-[color,stroke-width] duration-modo-fast',
                  fixedOpen ? 'text-modo-foreground' : 'text-modo-muted-foreground',
                  OPEN_ICON,
                )}
              />
            </span>
          )}
        </Row>
      )
    }

    // In layout px, so a scaled ancestor doesn't move the source.
    const capture = (event: PointerEvent<HTMLDivElement>) => {
      const row = event.currentTarget
      const box = row.getBoundingClientRect()
      press.current = ((event.clientX - box.left) * row.offsetWidth) / box.width
    }

    const trigger = (
      // A <div>, not Base UI's default <h3>, which would break the styles' ancestor selectors.
      <AccordionPrimitive.Header render={<div />}>
        {el ? (
          // A slot element is the whole trigger, its own look included: no row padding, ring, label or glyph.
          // Base UI fills a `render` element that has no children of its own with the part's children.
          <AccordionPrimitive.Trigger
            ref={triggerElementRef}
            className={className}
            {...props}
            render={el}
            nativeButton={nativeButton}
            id={slotId(el, props.id)}
          >
            {render ? children : undefined}
          </AccordionPrimitive.Trigger>
        ) : (
          <AccordionPrimitive.Trigger
            ref={triggerElementRef}
            className={cn(
              ROW,
              sizeClasses.gap,
              shape.item,
              sizeClasses.px,
              sizeClasses.variant === 'compact' ? 'py-1' : 'py-2',
              !group && 'focus-visible:ring-1 focus-visible:ring-modo-focus-ring focus-visible:ring-offset-0',
              className,
            )}
            {...props}
          >
            {weightShift ? (
              <WeightLabel emphasized={isOpen} lit={lit} className={cn('flex-1 text-left', sizeClasses.text)}>
                {children}
              </WeightLabel>
            ) : (
              <span
                className={cn(
                  'block min-w-0 flex-1 text-left transition-[color] duration-modo-fast',
                  sizeClasses.text,
                  lit ? 'text-modo-foreground' : 'text-modo-muted-foreground',
                )}
              >
                {children}
              </span>
            )}
            {Glyph && (
              <motion.span
                className="shrink-0 inline-flex items-center justify-center"
                animate={{ rotate: isOpen ? 90 : 0 }}
                transition={spring.fast}
              >
                <Glyph
                  size={sizeClasses.icon}
                  strokeWidth={lit ? 2 : 1.5}
                  className={cn(
                    'transition-[color,stroke-width] duration-modo-fast',
                    lit ? 'text-modo-foreground' : 'text-modo-muted-foreground',
                  )}
                />
              </motion.span>
            )}
          </AccordionPrimitive.Trigger>
        )}
      </AccordionPrimitive.Header>
    )

    if (group) {
      return (
        <div ref={triggerRef} onPointerDown={capture}>
          {trigger}
        </div>
      )
    }

    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: hover and press tracking; the trigger inside is the control.
      <div
        className="relative"
        onPointerDown={capture}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <AnimatePresence>
          {isOpen && highlight === 'trigger' && isHovered && (
            <motion.div
              className={cn(
                'absolute inset-0 bg-modo-accent/20 modo-dark:bg-modo-accent/12 pointer-events-none',
                shape.bg,
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              // A state tint rides the moderate tier; the hover fill below tracks the pointer and stays fast.
              exit={{ opacity: 0, transition: spring.moderate.exit }}
              transition={{ duration: spring.moderate.exit.duration }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isHovered && (highlight === 'item' || highlight === 'trigger') && (
            <motion.div
              className={cn('absolute inset-0 z-1 bg-modo-hover pointer-events-none', shape.bg)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: spring.fast.exit }}
              transition={{ duration: spring.fast.duration }}
            />
          )}
        </AnimatePresence>
        {trigger}
      </div>
    )
  },
)

AccordionTrigger.displayName = 'AccordionTrigger'

Object.assign(Accordion, {
  Group: AccordionGroup,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
})

export type { AccordionContentProps } from './accordion-content'
export type { AccordionGroupProps } from './accordion-group'
export type { AccordionItemProps, AccordionProps, AccordionTriggerProps }
export { Accordion, AccordionContent, AccordionGroup, AccordionItem, AccordionTrigger }
export default Accordion
