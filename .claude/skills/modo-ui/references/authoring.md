# Authoring an item

How a new primitive, component or block is laid out, documented and verified in
`ui`, with a complete template that compiles, lints and renders. Repo-wide rules
live in `AGENTS.md` (**docs**, **file naming**, **styling**); this file is the ui-specific practice.

## Contents

- [Files](#files)
- [Header comment](#header-comment)
- [Props interface](#props-interface)
- [TSDoc](#tsdoc)
- [Compound parts](#compound-parts)
- [examples.mdx](#examplesmdx)
- [Template: Pagination](#template-pagination)
- [Porting an upstream FF component](#porting-an-upstream-ff-component)
- [Adding a token](#adding-a-token)
- [Verify](#verify)

## Files

```
components/<group>/<name>/
  index.tsx          the item: default export + TSDoc + props interface
  examples.mdx       its examples, included by `@example {@include ./examples.mdx}`
  <part>.tsx         optional helpers (a row, a docs stage), imported by index.tsx
  <name>.css         optional, auto-injected; structure only (visuals through tokens)
```

Every item sits in a group: components in `actions`, `inputs`, `navigation`, `overlays`,
`data-display`, `feedback`, `containers`; primitives in `systems`, `layout`, `content`. The id stays
`<name>`, so moving between groups changes no docs URL (the package subpath does follow the folder).
Imports: `lib/*` relatively (`../../../lib/…` from a grouped item), other items by folder
(`../../actions/button`, `../../overlays/popover`), primitives as `../../../primitives/systems/sizes`.

## Header comment

Every file opens with a `/* */` block that says where the code comes from.

A local addition (single quotes, no semicolons, repo style):

```ts
/*
 * Local addition (not part of Fluid Functionalism): <what it is, one or two lines>.
 * <Credit any idea taken from beUI / motion-primitives / Sileo: repo, path, commit, license file.>
 */
```

A port of an upstream FF file keeps upstream's code (formatted in the repo style) under a legal
comment that names its source and points at `PORTING.md`:

```ts
// biome-ignore-all lint: vendored upstream code keeps its own patterns (see the header)
/*!
 * Ported from Fluid Functionalism — github.com/mickadesign/fluid-functionalism
 * `registry/base/<name>.tsx` @ <commit>
 * MIT License © 2026 Micka Touillaud — fluidfunctionalism.com (notice: LICENSE.fluid-functionalism)
 * Local changes: see PORTING.md.
 */

'use client'
```

The `biome-ignore-all` line only when upstream's code trips the linter. A module split out of one
upstream file carries the same header. Then record every change in `PORTING.md`'s file map, one row
per file (and the tier mapping table for a new item): the mechanical pass is listed there once, so a
row holds only what is specific to the file.

## Props interface

modo's parser (`lib/src/lib/tsdoc.ts`) reads props from a same-file `interface <Item>Props`:

- **Only members declared in the body count.** Inherited members (`extends HTMLAttributes<…>`) are
  invisible in the table; re-declare the ones a reader needs (`className`, `children`, `disabled`).
- **One member per line.** A member whose type spans lines is dropped. Hoist a long union to a type
  alias (`type BadgeColor = …`) and reference it.
- **Every member has a description.** End with "Defaults to \`x\`." when there is a default: the table
  reads the default from that sentence. `@values a, b` names allowed values when the type can't.
- **The item is the file's default export**, a `function X(…)` or `const X = forwardRef<HTMLDivElement,
  XProps>(…)`; the forwardRef's first type argument holds no `<` or `,`.
- Shared prop prose is shared verbatim: the morph options (`from`, `effect`, `hideSource`, `tier`) copy
  their docs from [motion.md](motion.md#morphing-overlays) (or extend `MorphProps` / `AnchorProps`);
  a value is `value` / `defaultValue` / `onValueChange`, and `onValueChange` takes the value, not an
  event; `size` is a `SizeVariant` and reads "Pins … to one step of the size
  ladder (36px default, 28px compact). Defaults to the surrounding SizeProvider."

## TSDoc

The JSDoc block on the default export is the page's only prose:

```ts
/**
 * <Lead: one sentence, what it is for. Becomes the page lead.>
 *
 * <Concept paragraph: what it does that a stock component doesn't, in the
 * interface's terms (what moves, from where, what stays put), which Base UI
 * primitive gives the behavior, and how it is controlled.>
 *
 * Statics:
 * - `Item.Part` — what it is: its key props.
 *
 * @example {@include ./examples.mdx}
 */
```

Write for someone using the product, not the code: "the panel melts out of the button", not "a goo
filter is applied". Sentence case, plain words, present tense. Name other items by their page names
(see Morph, see Sizes).

## Compound parts

Parts hang off the default export so examples can write `<Popover.Content>`:

```ts
/** …the item's doc block, on the const… */
const Popover = Object.assign(
  function Popover(…) { … },
  { Trigger: PopoverTrigger, Content: PopoverContent },
)
export default Popover
```

Declare the parts above the root. Don't write `Popover.Trigger = …`: TypeScript types it in the
source, but bunup's `.d.ts` bundler drops it, so consumers lose the parts (`bun run check:dist` fails).

For a `forwardRef` root, type the parts on a cast (`as ForwardRefExoticComponent<…> & { Item: typeof
Item }`) and `Object.assign(Root, { Item })`. Keep upstream's named exports as well. A part that wraps a
control takes `SlotProps` from `lib/slot.tsx` (`render={<Button/>}` or `asChild`).

## examples.mdx

```mdx
import Thing from './index'
import Button from '../../button'

# Section title

One-line caption: what to try and what to notice.

<Thing defaultValue="a" />
```

- Each `#` heading is one example card; the JSX block under it is live, and its source is the card's
  Show code. `###` is a sub-heading. Fence code that should be read, never wrap it in `<Code>`.
- **Hook-free.** Nothing runs a component body in an example, so interactivity comes from `default*`
  props. When a demo needs choreography (a value that changes on a timer, a button that toggles a
  state), write a small local stage component next to the item (`badge/change-demo.tsx`) and import it.
- **Plain JS expressions** (acorn): no `as const`, no type annotations.
- **Real imports.** The item is `./index`; other items by path. An identifier used in an expression
  (`icon={Plus}`) needs an import even when it is an item.
- Order: the main use first, then each variation that changes how it looks or moves (sizes, sides,
  effects), then states (disabled, loading, error), then composition with other items.
- Examples use the same tokens as items: no arbitrary visual values; frame geometry (`w-72`,
  `min-h-[240px]`) is fine.

## Template: Pagination

A complete control built only from the shared systems: size ladder, shape, one fluid hover
highlight, a liquid current-page indicator, a `WeightLabel`, controlled + uncontrolled state,
icons from the icon context, the ghost `Button`, and a `size` prop that pins the subtree. It
typechecks, passes Biome and renders in light, dark and compact. Use it as the starting shape for any
strip or list of choices; for overlays start from Popover (see
[components.md](components.md#which-file-to-copy)). The shipped `Pagination` grew from it (first / last
buttons, a jump-to-page field, every label a prop): read it for the finished control.

`components/navigation/pagination/index.tsx`:

```tsx
/*
 * Local addition (not part of Fluid Functionalism): page navigation in the
 * system's motion language. The current page is a liquid indicator
 * (`lib/goo-indicator.tsx`) that melts from page to page, and one fluid hover
 * highlight runs along the strip.
 */

import { useRef } from 'react'
import { FluidHoverHighlight } from '../../../lib/fluid-hover-highlight'
import { GooIndicator } from '../../../lib/goo-indicator'
import { useIcon } from '../../../lib/icon-context'
import { useShape } from '../../../lib/shape-context'
import { type SizeVariant, useSize } from '../../../lib/size-context'
import { useControllableState } from '../../../lib/use-controllable-state'
import {
  type ItemRect,
  type UseFluidHoverReturn,
  useFluidHover,
  useRegisterFluidHoverItem,
} from '../../../lib/use-fluid-hover'
import { cn } from '../../../lib/utils'
import { WeightLabel } from '../../../lib/weight-label'
import { SizeScope } from '../../../primitives/systems/sizes'
import Button from '../../button'

// Literal tables: UnoCSS only generates the classes it can read whole.
const SQUARE = { default: 'min-w-9', compact: 'min-w-7' }

type Slot = number | 'gap'

/** The ends, the current page and its siblings, and a gap wherever pages are skipped. */
function slots(page: number, total: number, siblings: number): Slot[] {
  const shown = new Set([1, total])
  for (let p = page - siblings; p <= page + siblings; p++) if (p >= 1 && p <= total) shown.add(p)

  const result: Slot[] = []
  let previous = 0
  for (const p of [...shown].sort((a, b) => a - b)) {
    // A gap of one page shows that page: an ellipsis would be no shorter.
    if (p - previous === 2) result.push(p - 1)
    else if (p - previous > 2) result.push('gap')
    result.push(p)
    previous = p
  }
  return result
}

interface PageButtonProps {
  page: number
  index: number
  current: boolean
  lit: boolean
  register: UseFluidHoverReturn['registerItem']
  onSelect: (page: number) => void
}

function PageButton({ page, index, current, lit, register, onSelect }: PageButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const size = useSize()
  const shape = useShape()
  useRegisterFluidHoverItem(register, index, ref)

  return (
    <button
      ref={ref}
      type="button"
      aria-current={current ? 'page' : undefined}
      onClick={() => onSelect(page)}
      className={cn(
        'relative z-10 flex cursor-pointer items-center justify-center px-2 tabular-nums outline-none focus-visible:ring-1 focus-visible:ring-modo-focus-ring',
        size.control,
        SQUARE[size.variant],
        shape.button,
      )}
    >
      {/* The invisible semibold copy holds the width, so the current page turns semibold without moving its neighbours. */}
      <WeightLabel emphasized={current} lit={current || lit} className={size.text}>
        {page}
      </WeightLabel>
    </button>
  )
}

interface PaginationProps {
  /** Number of pages. */
  count: number
  /** Controlled current page, counted from 1. Pair with `onValueChange`. */
  value?: number
  /** Initial page, for an uncontrolled pagination. Defaults to `1`. */
  defaultValue?: number
  /** Called with the new page whenever it changes. */
  onValueChange?: (page: number) => void
  /** Pages shown on each side of the current one before a gap. Defaults to `1`. */
  siblings?: number
  /** Pins the strip to one step of the size ladder (36px default, 28px compact). Defaults to the surrounding SizeProvider. */
  size?: SizeVariant
  /** Classes for the `nav` root. */
  className?: string
}

/**
 * Page navigation: previous and next, the first and last pages, and the
 * current page's neighbours, with a gap wherever pages are skipped.
 *
 * The current page is a liquid indicator: picking another page melts it
 * across the strip (see the liquid indicators in Morph), and its number turns
 * semibold without moving the others. One fluid hover highlight runs along
 * the page buttons, so a click between two pages lands on the lit one. Works
 * controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`).
 *
 * @example {@include ./examples.mdx}
 */
function Pagination({
  count,
  value,
  defaultValue = 1,
  onValueChange,
  siblings = 1,
  size: sizeProp,
  className,
}: PaginationProps) {
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange)
  const size = useSize(sizeProp)
  const shape = useShape()
  const containerRef = useRef<HTMLDivElement>(null)
  const hover = useFluidHover(containerRef, { axis: 'x' })
  const ArrowLeft = useIcon('arrow-left')
  const ArrowRight = useIcon('arrow-right')
  const iconSize = size.variant === 'compact' ? 'icon-compact' : 'icon'

  const list = slots(current, count, siblings)
  const pages = list.filter((slot): slot is number => slot !== 'gap')
  // A page change can re-key the strip; hold the last measured rect so the
  // indicator travels from where it was instead of blinking out mid-measure.
  const measured = hover.isMeasured ? hover.itemRects[pages.indexOf(current)] : undefined
  const lastRect = useRef<ItemRect | undefined>(measured)
  if (measured) lastRect.current = measured

  const nav = (
    <nav aria-label="Pagination" className={cn('flex items-center', size.gap, className)}>
      <Button
        variant="ghost"
        size={iconSize}
        aria-label="Previous page"
        disabled={current <= 1}
        onClick={() => setCurrent(current - 1)}
      >
        <ArrowLeft />
      </Button>

      <div ref={containerRef} {...hover.handlers} className="relative flex items-center gap-1">
        {lastRect.current && <GooIndicator rect={lastRect.current} className={cn('bg-modo-accent', shape.bg)} />}
        <FluidHoverHighlight hover={hover} className={shape.bg} />
        {list.map((slot, i) =>
          slot === 'gap' ? (
            <span
              key={`gap-${i}`}
              aria-hidden="true"
              className={cn(
                'flex items-center justify-center text-modo-muted-foreground',
                size.control,
                SQUARE[size.variant],
                size.text,
              )}
            >
              …
            </span>
          ) : (
            <PageButton
              key={slot}
              page={slot}
              index={pages.indexOf(slot)}
              current={slot === current}
              lit={hover.activeIndex === pages.indexOf(slot)}
              register={hover.registerItem}
              onSelect={setCurrent}
            />
          ),
        )}
      </div>

      <Button
        variant="ghost"
        size={iconSize}
        aria-label="Next page"
        disabled={current >= count}
        onClick={() => setCurrent(current + 1)}
      >
        <ArrowRight />
      </Button>
    </nav>
  )

  // A size prop pins the whole strip, the page buttons included.
  return <SizeScope size={sizeProp}>{nav}</SizeScope>
}

export type { PaginationProps }
export { Pagination }

export default Pagination
```

`components/navigation/pagination/examples.mdx`:

```mdx
import Pagination from './index'

# Pages

The current page melts from page to page, and the hover glides along the strip. A click between two pages lands on the lit one.

<Pagination count={12} defaultValue={5} />

# Few pages

With nothing to skip, every page shows.

<Pagination count={5} defaultValue={2} />

# Compact

The strip steps down the size ladder with everything around it.

<Pagination count={20} defaultValue={10} size="compact" />
```

What each part shows:

- **`SQUARE` table** — dynamic classes come from literal tables so UnoCSS can see them.
- **`useSize(sizeProp)` + `<SizeScope>`** — the root resolves its own step and pins its subtree, so
  `PageButton`'s `useSize()` and the `Button`s follow.
- **One `useFluidHover` on the strip**, `axis: 'x'`, handlers spread on the `relative` container; only
  page buttons register (the gap is not a click target); rows have no `:hover` fill and sit at `z-10`.
- **`GooIndicator` from `itemRects`**, held at the last measured rect while a page change re-keys the
  strip, so it travels instead of blinking.
- **`WeightLabel`** on the page number; text color follows the highlight (`lit`), weight follows the
  persistent state (`current`).
- **`aria-current="page"`**, labelled icon buttons, native buttons for focus and activation.

## Porting an upstream FF component

The mechanical pass every ported item went through (PORTING › Items):

1. Take `registry/base/<name>.tsx` when upstream ships a flavored file, else `registry/default/`. Note
   the commit. Components newer than the port's pin (`b3587bd`) may lean on upstream libs this port
   lacks (`typeClass`, `nestedRadius`, `useSize().field`); port those pieces or translate them.
2. Keep `"use client"` (below the header); rewrite `@/lib/*` and `@/hooks/*` to `../../../lib/*`, `SizeProvider` to
   `primitives/systems/sizes`, `Elevated` to `primitives/systems/surface`, `@/registry/radix/*` to the Base sibling,
   `framer-motion` to `motion/react`, `next/link` to an anchor.
3. Translate styling to tokens: `text-[Npx]` → `text-modo-<role>[-compact]`, `fontVariationSettings` →
   `weight-modo-*`, `duration-80|160|240` → `duration-modo-<tier>`, hex rings → `ring-modo-focus-ring`. Sizes go on
   the ladder (`SizeVariant`), dropping upstream's aliases.
4. Replace upstream motion with the local layer where it applies: popups and tooltips morph
   (`useMorph` + `MorphSurface`), traveling fills become `GooIndicator`s.
5. Add `default*` twins through `useControllableState` for every controlled-only prop; values report
   through `onValueChange`. Swap FF's per-file copies for the shared helpers (`ui/lib/README.md`):
   `useMergeRefs`, `FocusRing`, `WeightLabel`, `useRowFocus`, `useOverlayRoot`, `PopupSurface`,
   `POPUP_SHAPE`, `springEnter`, `useLift`, `SizeScope`.
6. React 18: `MutableRefObject` casts where a forwarded ref is written, `useRef<T | null>(null)`,
   `forwardRef` for components that receive refs.
7. Re-declare the props interface one member per line with the FF docs API-table text; write the TSDoc
   from the FF docs page; one `# <FF section title>` example per docs section in `examples.mdx`
   (Playground and API Reference are never ported).
8. The provenance header ("Local changes: see PORTING.md"); a PORTING file-map row per file listing
   every change.

## Adding a token

1. The var in `tokens/<group>.css` (colors as one `light-dark(light, dark)` value on `:root, .light,
   .dark`; a shadow that differs per scheme goes in `primitives/systems/surface/surface.css` with the per-scheme
   re-pointing).
2. Its utility in `uno.config.ts`: `theme.colors` / `theme.shadow` for a color or shadow (pointing at the
   var), a `rules` entry for a new utility family.
3. A class group in `lib/utils.ts` when the utility's prefix could collide in `cn` (a `text-*` that is
   not a color, a new `duration-modo-*`).
4. Mirror it in `DESIGN.md` (front matter and prose) so the design doc stays the readable source.

## Verify

From the repo root unless noted:

```bash
bun run lint
```

```bash
cd ui && bunx tsc -p . --noEmit
```

```bash
rg -n -e 'font-(normal|medium|semibold|bold)\b' -e "from 'framer-motion'" -e '\b(uppercase|tracking-[a-z]+)\b' -e 'text-(foreground|muted-foreground)/[0-9]' -e '(duration|delay): ?[0-9.]+' -e 'useReducedMotion\(' -e 'hover:bg-' -e 'transition-colors' ui/components/navigation/pagination
```

Then run it and look (the runner kills stray servers and builds the lib CLI if needed):

```bash
cd demo && bun scripts/run-design-systems.ts ui
```

Open the item's page and check, in this order: `[modo:bundle]` warnings in the server output (a parser
or build problem), the props table (every prop, its default), each example in light and dark (the
Theme panel), inside a compact region, by keyboard only (ring on keyboard, none on click), with the OS
set to reduce motion (morphs fade, travel snaps), and a popup opened inside a Dialog (it must lift
above it).
