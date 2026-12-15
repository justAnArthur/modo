---
name: modo-ui
description: >-
  Craft UI in this repo's `ui` design system (ui): Fluid Functionalism (Base UI
  flavor) on UnoCSS + cn, extended with a liquid morph layer (goo overlays, GooIndicator, fluid hover).
  Use whenever you create or change a component, primitive or block in ui, compose
  screens or demos from its items, write hover / selection / overlay / enter-exit animation there, add
  or change a token, or review UI against its design language (DESIGN.md). Also use when the user
  mentions Fluid Functionalism, fluidfunctionalism.com, @fluid, goo, morph, liquid indicator, fluid
  hover, surface levels or the size ladder in this repo. Extends the upstream fluid-functionalism skill:
  same craft, local APIs.
---

# modo ui — crafting in the Fluid Functionalism + morph language

This skill extends the upstream [Fluid Functionalism skill](https://www.fluidfunctionalism.com/docs/skill)
(`github.com/mickadesign/fluid-functionalism` `skills/fluid-functionalism`, MIT © 2026 Micka Touillaud)
for the port in `ui`. Upstream installs `@fluid` components into a shadcn app and
audits it; here the components *are* the source. The jobs are:

1. **Compose** the existing items into screens, demos and blocks.
2. **Build new items** that are indistinguishable from the shipped ones: same tokens, same ladder,
   same springs, same liquid motion, same docs shape.
3. **Review** a change against the language and keep it from drifting.

Read in this order and stop when you have what you need:

| Read | For |
|---|---|
| `ui/DESIGN.md` | The look: every token, the roles, elevation, shapes, motion, do's and don'ts. |
| `ui/primitives/systems/craft` | The rules as bad / good pairs you can try in the dev server (`/docs/primitives/craft`). |
| This file | The systems as code, the workflow, the quality bar, gotchas. |
| [references/components.md](references/components.md) | What already exists (statics, key props, systems used) and which file to copy for a new kind of thing. |
| [references/motion.md](references/motion.md) | Recipes: springs, fluid hover, liquid indicators, morphing overlays, shared parts, ghost-span, icon swaps, state morphs. |
| [references/authoring.md](references/authoring.md) | A complete new-item template + examples.mdx, the doc parser's rules, verification. |
| [references/upstream-craft.md](references/upstream-craft.md) | Upstream's per-component craft: exact behaviors, values and why. Translate through the table below. |

Repo rules in `AGENTS.md` (tokens only, TSDoc, file naming, sparse code style) apply throughout. The
installed source is the final word over every document, this one included: read the item's
`index.tsx` before wrapping, extending or imitating it, and `ui/PORTING.md` for what a vendored file
changed from upstream.

## Upstream → here

Upstream's craft, docs and snippets assume a shadcn + Tailwind + Next app. Read them through this table.

| Upstream says | Here it is |
|---|---|
| `npx shadcn add @fluid/<x>` | Already in the repo. Import relatively: `../../../lib/springs`, `../../button`. |
| Radix or `base/` flavor | Base UI only, `@base-ui/react` pinned at 1.4.1 (styling relies on its `--anchor-width`, `--available-height`, `data-side`). |
| Tailwind v4, `@theme`, `@utility` | UnoCSS `presetWind4` (`uno.config.ts`): `theme` for colors/shadows, custom `rules` for `text-modo-<role>`, `weight-modo-*`, `duration-modo-<tier>`, `rounded-modo-box\|glyph\|pill\|focus-ring\|pill-focus-ring`. |
| clsx + tailwind-merge | `cn` from `lib/utils.ts`; its class groups already know the local utilities, so `cn('text-modo-body', 'text-modo-muted-foreground')` keeps both. |
| `framer-motion` | `motion/react` (motion 15): `motion` elements through `lib/motion`, `animate` through `lib/animate`; only the light names (`AnimatePresence`, `MotionConfig`, `useMotionValue`) straight from `motion/react`. |
| `typeClass(role)`, `useSize().type.<role>`, `--fs-*` / `--lh-*` | `text-modo-<role>` / `text-modo-<role>-compact` utilities over `--modo-ui-text-*` / `--modo-ui-leading-*`. Compact keeps the role's leading. |
| `fontWeights.semibold` + inline `fontVariationSettings` | `weight-modo-normal\|medium\|semibold\|bold` utilities. |
| `duration-80\|160\|240`, a hex focus ring | `duration-modo-fast\|moderate\|slow[-exit]`; `ring-modo-focus-ring` / `border-modo-focus-ring`. |
| `@/hooks/use-fluid-hover`, `@/components/fluid-hover-highlight` | `lib/use-fluid-hover.ts`, `lib/fluid-hover-highlight.tsx` (re-exported by `primitives/systems/fluid-hover`). The fill is a `GooIndicator`: it melts from row to row. |
| `@/lib/elevated` (`Elevated`) | `primitives/systems/surface`; tables in `lib/surface-classes.ts`, context in `lib/surface-context.tsx`. |
| `SizeProvider` from `@/lib/size-context` | `primitives/systems/sizes`; the hooks stay in `lib/size-context.tsx`. |
| Popups enter with `scaleY`, tooltips slide + fade, indicators slide | The morph layer (`lib/use-morph.ts` + `lib/morph-layers.tsx`) and the liquid indicators (`lib/goo-indicator.tsx`). |
| `<MotionConfig reducedMotion="user">` at the root | No root wrapper here. Read `useReduceMotion()` (`lib/reduced-motion.ts`): the OS setting or a MotionConfig asking for it. |
| React 19 (`ref` as a prop, 1-arg `useRef(null)`) | React 18.3: `forwardRef`, `useRef<T \| null>(null)`, `MutableRefObject` casts where a forwarded ref is written. |
| `next/link`, `"use client"`, RSC | Plain anchors. A module with hooks, context, handlers or browser APIs keeps `'use client'` as its first statement (after the `/*!` header); the build hoists it per output chunk. Pure class tables live in a module without it (`lib/size-scale.ts`, `lib/shape-classes.ts`, `lib/field-classes.ts`, a component's `variants.ts`), so a Server Component can import them; `bun run check:dist` checks the built chunks. The docs site itself has no server components. |
| `nestedRadius()`, `useSize().field` / `fieldTouchClass`, `.typeset`, Banner, ChatMessage, AskUserQuestions, ThinkingSteps, CommandMenu, CarouselDots | Not in this port (pinned at `b3587bd`). Don't import them. Port one as its own item if you need it (authoring.md). |
| `CheckboxItem` / `CheckboxGroup`, `RadioItem` / `RadioGroup`, `InputCopy`, `InputField` | `Checkbox` / `Checkbox.Group`, `Radio` / `Radio.Group`, `Copy`, `Input` (+ `Label`, `InputGroup.Field`). |
| `TabsSubtle` | `Tabs variant="subtle"` (same `Tabs.List` / `Tabs.Item` / `Tabs.Panel`). |
| `selectedIndex` / `onSelect` on tabs, `onChange` on Input / Slider | `value` / `defaultValue` / `onValueChange` (the value, not an event). |
| Tooltip `forceOpen`, Dialog `size` | Tooltip `open` / `defaultOpen`; `Dialog.Content width`. |
| `size="sm" \| "md" \| "lg"`, `icon-sm` / `icon-lg` | The ladder only: `default` / `compact` (Button adds `icon` / `icon-compact`). `icon-sm` is kept for modo's shell contract alone. |
| `scripts/stack.mjs`, audit files, decisions records | Not needed: the stack is fixed and documented in `PORTING.md`. Verify with the checks in authoring.md. |

## Workflow: a new component

1. **Does it need to exist?** Search [references/components.md](references/components.md). Most asks are
   a composition (a settings panel is Dialog + `Tabs variant="subtle"` + InputGroup + Switch) or a prop on an
   existing item. Compose in an example or a block before adding an item; wrap a shipped item rather
   than forking it (AlertDialog is 77 lines over Dialog's parts).
2. **Pick the home.** `primitives/<systems|layout|content>/` for a system or building piece,
   `components/<group>/` for a control (`actions`, `inputs`, `navigation`, `overlays`, `data-display`,
   `feedback`, `containers`), `blocks/` for a composition. Folder name = id (kebab-case); default export =
   PascalCase.
3. **Behavior from Base UI.** Focus management, dismissal, positioning, typeahead, roving focus, ARIA
   and scroll lock come from `@base-ui/react/<part>`. The design system only draws on top of it.
4. **Look and motion from the systems** below. Each one is a checklist item, not an option.
5. **State both ways.** `value` / `defaultValue` / `onValueChange` (and `open` / `defaultOpen` /
   `onOpenChange`) through `useControllableState`, so examples run without hooks.
6. **Document.** Header comment (a local file: "Local addition (not part of Fluid Functionalism)";
   a vendored one: provenance ending in "Local changes: see PORTING.md", with the changes in
   `PORTING.md`), a `interface XProps` with one member per line, each described and
   ending in "Defaults to `x`." where it has one, then TSDoc (lead sentence, concept paragraph, Statics
   list) and `@example {@include ./examples.mdx}`.
7. **Verify** ([authoring.md](references/authoring.md#verify)): typecheck, lint, the style grep, then look
   at it in the dev server in light, dark, compact, by keyboard and with reduced motion.

## The systems, as code

Paths below are relative to `ui/`.

### Tokens → utilities

| Visual | Use | Never |
|---|---|---|
| Text color | `text-modo-foreground`, `text-modo-muted-foreground`, `text-modo-background` (on ink), `text-modo-destructive`, `text-modo-status-*` | `text-modo-foreground/60`, a third grey, `text-[#…]` |
| Fills | `bg-modo-surface-N` via `SURFACE_BG[level]`, `bg-modo-muted`, `bg-modo-accent`, `bg-modo-hover`, `bg-modo-active`, `bg-modo-brand`, `bg-modo-status-*/16`, `bg-modo-scrim` | `bg-white`, `bg-neutral-100`, a hard-coded surface |
| Lines | `border-modo-border`, `ring-modo-border`, 1px | thicker borders, colored borders |
| Type | `text-modo-display\|title\|subtitle\|body\|caption\|micro[-compact]` | `text-sm`, `text-[13px]`, `leading-*` on a role (it ships its own) |
| Weight | `weight-modo-normal\|medium\|semibold\|bold` | `font-medium`, `font-semibold`, `fontWeight` |
| Elevation | `SURFACE_BG[level]` + `SURFACE_SHADOW[n]` from `lib/surface-classes`, or `<Elevated offset>` | `shadow-md`, `shadow-[…]`, template strings `bg-surface-${n}` |
| Radius | `useShape()` slots; `rounded-modo-box` / `rounded-modo-glyph` / `rounded-full` for small boxes | `rounded-[10px]`, a radius that ignores pill mode |
| Motion | `spring.*` from `lib/springs`; `duration-modo-<tier>` / `delay-modo-<tier>` in CSS | `duration: 0.2`, `ease-in-out`, `duration-[200ms]` |
| Focus | `outline-none focus-visible:ring-1 focus-visible:ring-modo-focus-ring` | `ring-2`, `ring-blue-*`, an outline offset of your own |

A step the scale lacks gets a token first: the var in `tokens/<group>.css` (or `surface.css`), its
mapping in `uno.config.ts` (`theme` for a color or shadow, a `rule` for a new utility family), and a
class group in `lib/utils.ts` when the utility's prefix could be mistaken for another group by `cn`.
Biome already rejects arbitrary token values and literal colors (`biome/*.grit`).

### Size ladder (`lib/size-context.tsx` + `lib/size-scale.ts`, `primitives/systems/sizes`)

```tsx
const size = useSize(sizeProp) // explicit prop > surrounding SizeProvider > 'default'
size.control      // 'h-9' | 'h-7' — bounded controls AND list rows
size.text         // 'text-modo-body' | 'text-modo-body-compact'
size.px / size.itemPx / size.gap / size.icon / size.segmentItem / size.segmentPad
size.variant      // 'default' | 'compact' — for `compact ? 'text-modo-caption-compact' : 'text-modo-caption'`
```

A compound that takes `size` wraps its subtree in `<SizeScope size={size}>` (`primitives/systems/sizes`: a
provider only when `size` is set) so its parts and the menus it opens follow (see `Tabs`). `size` is
always `SizeVariant`; never invent a third height or a size alias.

### Shape (`lib/shape-context.tsx` + `lib/shape-classes.ts`)

`const shape = useShape()` → `shape.item`, `shape.bg`, `shape.button`, `shape.input` (8px rounded / 20px
pill), `shape.container` (12 / 24), `shape.focusRing` (10 / 22, for a ring drawn 2px outside),
`shape.mergedBg`, and the numbers `shape.bgRadius` / `shape.mergedRadius` for JS geometry.

### Surfaces (`primitives/systems/surface`, `lib/surface-*`)

```tsx
const level = useLift(2) // min(substrate + 2, 8): +1 code, +2 popups, +3 the tabs indicator, +4 dialogs
<SurfaceProvider value={level}>
  <div className={cn(SURFACE_BG[level], SURFACE_SHADOW[3], shape.container)}>…</div>
</SurfaceProvider>
```

Re-provide the level so anything nested lifts above you. Menus keep a fixed `SURFACE_SHADOW[3]`;
dialogs and sheets use `SURFACE_SHADOW[level]`. `<Elevated offset={2}>` does both for a plain div;
`<PopupSurface morph lift="popup|panel">` (`lib/popup-surface.tsx`) does both for an overlay.

### Type and weight

Pick the role by purpose (DESIGN.md › Typography): body for controls and rows, caption for secondary
lines, subtitle for card/popover titles, title for dialog and section titles, display for the page
title only. Text that changes weight with state is a `WeightLabel` (`lib/weight-label.tsx`, the ghost-span
pattern: [motion.md](references/motion.md#weight-without-reflow)). Fixed-height labels add
`text-trim` (or `<WeightLabel trim>`). Sentence case; no `uppercase`, no `tracking-*`.

### Motion (`lib/springs.ts`)

```tsx
transition={spring.moderate}                              // enter: spring
exit={{ opacity: 0, transition: spring.moderate.exit }}   // exit: tween, one tier quicker
const enter = springEnter(spring.moderate)                // when a transition object must not carry `exit`
transition={open ? spring.fast : spring.fast.exit}        // a flipped target with no unmount
```

Tier by size of what moves: `fast` hover, rings, fades, strokes, weights; `moderate` indicators,
thumbs, small panels, widths; `slow` large surfaces and shared parts; `goo` only through the morph
engine. Animate `transform` / `opacity`; only the morph engine and `GooIndicator` write boxes. Respect
`useReduceMotion()`: drop travel, keep fades.

### Fluid hover (`primitives/systems/fluid-hover`, `lib/use-fluid-hover.ts`)

Every list, menu, strip or grid with hover gets exactly one highlight. Simple lists use the
`FluidHover` container (`items` or `FluidHover.Item` children); anything custom uses
`useFluidHover(containerRef, { axis })` + `useRegisterFluidHoverItem` + `<FluidHoverHighlight hover>`.
Rows carry no `:hover` fill of their own. Only click targets register. Recipe:
[motion.md](references/motion.md#fluid-hover).

### Liquid indicators (`lib/goo-indicator.tsx`)

Anything that travels between items (an active pill, a thumb, a current-page marker) is a
`<GooIndicator rect={…} className={cn(fill, shape.bg)} shadow? transition? opacity? />` rendered beneath
the items in their `relative` container, positioned from `useFluidHover`'s `itemRects`. Runs of
contiguous selections use `useSelectionRuns` + `useMergeSplitBlocks` + `SelectionBackgrounds`
(`lib/use-merge-split.tsx`). Recipe: [motion.md](references/motion.md#liquid-indicators).

### Morphing overlays (`lib/use-morph.ts`, `lib/morph-layers.tsx`, `lib/morph-part.tsx`)

Every new floating surface grows out of its source. Root: `useOverlayRoot({ open, defaultOpen,
onOpenChange })` (`lib/overlay.tsx`): pass its `onOpenChange` to the Base UI root (it captures the
origin) and its `state` to `OverlayContext.Provider`. Content: `useOverlay('X.Content')`, then
`useMorph(open, origin, { from, effect, hideSource, tier })`, `popupRef` on the Base UI `Popup`
(through `useMergeRefs`), `positionerProps(...)` on the `Positioner`, `usePortalContainer(container)`
on the `Portal` and `<PopupSurface morph>` inside the popup. Extend `AnchorProps` and `MorphProps` for
the standard prop docs.
Shared parts between trigger and panel are `MorphPart`s. Recipe and the copyable reference:
[motion.md](references/motion.md#morphing-overlays).

### Focus and keyboard

Controls: `outline-none focus-visible:ring-1 focus-visible:ring-modo-focus-ring`. Fields get the
same ring from the field ladder (`useFieldBox`), text and button alike, and a thicker destructive one
while invalid: never add one. A button that is the field's control inside the box takes
`data-field-control`. Lists
and popups: one `<FocusRing rect>` (`lib/focus-ring.tsx`, 2px outside the row) that springs between
rows on `spring.fast`, shown only for keyboard focus (`useRowFocus` / `useRowGroup` from
`lib/row-group.tsx`; `useKeyboardNavGate` in popups). A list whose input keeps focus (Combobox) draws
none. Natively focusable things nothing styles get the global fallback ring from `global.css`.

### Icons (`lib/icon-context.tsx`)

Items take icons as `IconComponent` props or read `useIcon('<name>')` (Lucide by default, swappable via
`IconProvider`). A name the set lacks gets added to `IconName` and `defaultIcons` rather than imported
from `lucide-react` inside an item (examples may import Lucide directly). Size from `size.icon`;
`strokeWidth` 1.5 at rest, 2 when hovered or active, with `transition-[color,stroke-width] duration-modo-fast`.
Icon-only controls need an `aria-label`.

## The quality bar

What makes it read as this system rather than "a component library":

- **Nothing moves that didn't change.** Labels hold their width through weight changes; a loading
  button keeps its box; a growing search covers its neighbours instead of pushing them.
- **What is lit is what a click hits.** One highlight per list, on the nearest row, gap clicks routed to
  it; disabled rows never light.
- **Things come from somewhere and go back there.** Overlays grow from their trigger, the press point
  or an edge, and close back into it. Indicators travel; they never jump or cross-fade between items.
- **Keyboard gets a ring, the pointer never does.**
- **Rows line up with their trigger** (one control height), and density changes the whole region.
- **Exits are quicker than entrances**, and nothing bounces except the slow tier and the goo.
- **States are complete:** hover, pressed, focus-visible, selected, disabled (`opacity-50
  pointer-events-none`, faded in step with `transition-[color,opacity]`), loading, empty, error, and
  touch (hover-only affordances are always shown under `pointer-coarse`; `useTouchPrimary` skips custom
  scroll machinery).
- **Text survives:** `min-w-0` + `truncate` in flex rows; balanced headings; trimmed fixed-height labels.
- **Light and dark are both designed**, and a menu inside a dialog still lifts.

## Gotchas

- **UnoCSS only sees literal class names**, scanned from disk (`{lib,primitives,components,blocks}/**`
  and `modo.components.tsx`; `docs/chrome.tsx` uses none). Pick dynamic classes from literal tables (`SURFACE_BG[level]`), never
  template strings. `transition-[x]` with a property wind4 doesn't know needs `theme.property` in
  `uno.config.ts`.
- **One shared esbuild build** makes contexts (size, shape, surface, morph scope) cross items. Import the
  `lib/*` module; never copy a context into an item.
- **The docs parser is strict** (authoring.md): props come only from members declared one per line in a
  same-file interface; a `forwardRef`'s first type argument has no `<` or `,`; statics are attached by
  `const X = Object.assign(function X(…) {…}, { Part })` or, for a `forwardRef`, `Object.assign` with a typed cast
  (never `X.Part = …`: bunup's `.d.ts` drops it); examples are hook-free plain JS.
- **Base UI unmounts a closed popup when `getAnimations()` settles.** JS-driven exits need a hold
  (`holdExit` in `use-morph.ts`); `useMorph` already does it.
- **Vendored files keep upstream's code** (formatted in the repo style, lint-exempt where needed); their
  header ends in "Local changes: see PORTING.md". Don't restyle a vendored component in place: compose
  or wrap it. If its behavior must change, record the change in `PORTING.md`'s file map.
- **Two `modo dev` servers in one DS share `.modo-tmp/build`.** Use the runner (it kills strays).
- **Chrome restyling** goes through `data-modo` attributes in `global.css`, never lib CSS.

## The Craft page

`primitives/systems/craft` puts a naive version next to the system's item, one rule per pair: weight without
reflow, hover that never blinks, a press that keeps its shape, copy from anywhere, overlays that come
from somewhere, indicators that travel, surfaces that lift at any depth, a ring only for the keyboard.
When a review turns up a new rule worth teaching, add a pair: the bad side goes in
`primitives/systems/craft/demos.tsx` (a small component breaking exactly that one rule and nothing else, on
tokens), the good side is the shipped item used in `examples.mdx`, and each side gets a one-line
`badNote` / `goodNote` written from what a user sees.

## Review checklist

Biome covers arbitrary token values and literal colors. This grep covers the rest of the language;
every hit is a question, not a verdict (a `hover:bg-modo-hover` on a standalone control is fine, on a row
of a fluid-hover list it's a bug; `transition-colors` is fine unless the weight changes too):

```bash
rg -n -e 'font-(normal|medium|semibold|bold)\b' -e "from 'framer-motion'" -e '\b(uppercase|tracking-[a-z]+)\b' -e 'text-(foreground|muted-foreground)/[0-9]' -e '(duration|delay): ?[0-9.]+' -e 'useReducedMotion\(' -e 'hover:bg-' -e 'transition-colors' ui/<your files>
```

Then answer, for the change as a user sees it: does every list have one highlight? does every overlay
grow from its source? does every traveling marker melt? do light, dark, compact and reduced motion all
hold? would a row inside the popup line up with its trigger?
