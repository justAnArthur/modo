# AGENTS.md — modo monorepo

modo turns a design system (DS) into its own docs site. The lib brings no content: every token, visual, component and piece of documentation comes from the host DS. The chrome carries only its own labels ("Examples", "Props", "On this page").

## layout

- `lib/` — the npm package `@justanarthur/modo` (bin `modo`):
  - `src/exports` — the public entry points and the CLI. `@justanarthur/modo` exports `defineConfig`'s types and the shell contract types (`ButtonSlotProps`, `LinkSlotProps`, `CodeSlotProps`, `IconSlotProps`, `SelectSlotProps`, `SidebarSlotProps`, `SidebarItemProps`, `SidebarSectionProps`, `SiteSwitcherSlotProps`, `PanelItemProps`, `ShellComponents`, `SelectOption`, `IconName`), from `src/lib/contract.ts`; `@justanarthur/modo/config` exports `defineConfig`.
  - `src/lib` — pure code shared by node and the browser: schemas, the shell contract, parsers, paths, helpers.
  - `src/node` — node-only code: the config loader, discovery, and `createViteConfig` (`vite-config.ts`), the whole Vite config the CLI passes inline (`configFile: false`); nothing reaches Vite through env vars.
  - `src/plugins` — the Vite plugins.
  - `src/runtime` — the renderer, a plain Vite SPA: its structural CSS in `shell/css/*.css` (imported in order from `main.tsx`, `contract.css` first), the virtual modules' types in `virtual/*.d.ts`.
  - `templates/` — the scaffold and the `modo add` stubs.
- `ui/` — the npm package `@justanarthur/modo-ui`: Fluid Functionalism (Base UI) on UnoCSS (springs, fluid hover, size ladder, surface elevation), a DS that is also published. `bun run build` writes the components, types and stylesheets to `dist/` (`index.ts` barrel, `bunup.config.ts`, `scripts/build-css.ts`); the item and `lib/` sources ship too, under a `source` export condition, so a modo host that re-exports an item gets its docs and examples; its docs build with `--out`, so they never touch `dist/`. `preset.ts` is the single source of the theme and token utilities: `uno.config.ts`, the shipped UnoCSS preset and the generated `tailwind.css` all read it. `base.css` holds the theme and base styles shipped to consumers; `global.css` imports it and adds the docs chrome. Its own guide is `ui/AGENTS.md`, its design language `ui/DESIGN.md`, its rules shown as bad / good pairs on the `primitives/systems/craft` page; `guides/` holds the docs' Getting started and Theming pages (not shipped); building in it follows the `modo-ui` skill (`.claude/skills/modo-ui`).
- `kits/<name>/` — kits: packages built on modo-ui (depending on `@justanarthur/modo-ui`), each a workspace package with its own docs site (a `modo.config.ts`). A kit wears ui's docs look through ui's package exports, as any external host would:
  - `css: './global.css'`, which imports `@justanarthur/modo-ui/base.css` (ui's tokens, base styles and item CSS, from the package build), then `@justanarthur/modo-ui/docs/contract.css` (modo's generic contract on ui's `--modo-ui-*` tokens, which ui's own CSS never sets) and `@justanarthur/modo-ui/docs/chrome.css` (the chrome's look);
  - `shell` and `panel` refs into `@justanarthur/modo-ui/docs#…` (`Button`, `Select`, `Icon`, `DocsNav` for `Sidebar`, `SiteSwitcher`, the `ThemeSwitcher` panel item) and `Code: '@justanarthur/modo-ui/primitives/content/code'`; only the `logo` (modo's mark) stays `../../ui/modo.components.tsx#Logo`;
  - `vite: './vite.ts'`: `withUno(<the kit's uno.config.ts>)` from `@justanarthur/modo-ui/docs/vite`; that uno config spreads `../../ui/uno.config` and adds the kit's sources to `content.filesystem` and `content.pipeline.include`, so the kit's own utilities are generated.
  - `kits/ai/` — the npm package `@justanarthur/modo-ui-ai`: an AI agent app kit (components, blocks, and docs-only `pages/` on `mock/` data). Same layout and conventions as ui; it imports modo-ui only through its package exports (a peer), adds no tokens, and extends ui's icon set with `AiIconProvider` (`lib/icons.tsx`). `bun run build` writes `dist/` (bunup, the same `'use client'` hoisting) and `dist/styles.css` (the kit's utilities from ui's uno config); `bun run check:dist` checks it. Its tsconfig maps `@justanarthur/modo-ui` to ui's sources.
  - `kits/notch/` — the npm package `@justanarthur/modo-ui-notch`, the UI of a macOS notch app: `components/island/` (`Island`: idle | compact | split | expanded | flash, the split bubble melting off through ui's goo; `IslandTabs`, icon tabs across the wings around the notch; `IslandFlash`; `Widget`, the frame and parts every open-island widget is built from), `components/indicators/` (`Equalizer`, `MediaScrubber`, `Countdown`, `Level`, the volume / brightness HUD) and `components/settings/` (`PermissionList`, four states: allowed, notAsked, off, stale); the widgets, each with its compact, minimal and flash parts and a `layout="tall"` view for the island's tall snap (`Widget.Sheet`), in `blocks/activities/` (`NowPlaying`, `Agenda`, `Weather`, `Clock` with its Pomodoro) and `blocks/system/` (`SystemStats`, `ClipboardHistory`, `RecentFiles`), and in `blocks/app/` the open island's layout (`ExpandedIsland`), the settings window (`SettingsWindow`) and its plugin library (`LibraryListing`); app-screen pages (`overview`, `now-playing`, `alerts`, `widgets`, `split`, `settings`); the pure geometry and radii (`RADIUS`, `innerRadius`) in `lib/geometry.ts`, the one motion scale (`motionScale` micro / small / medium / large, `settle`, `hoverDelay`) in `lib/motion.ts`, the only place the kit writes a duration, `useIsland()` in `lib/island-context.tsx`; docs-only mock data, a token-made mock desktop and window in `mock/`. Same layout and conventions as ui, wearing its docs look like `kits/ai`; it imports modo-ui only through its package exports (a peer, `^4.0.0 || ^5.0.0`), no tokens of its own. Presentational: data and callbacks come in as props. `bun run build` writes `dist/` (bunup, then `scripts/build-css.ts` for `dist/styles.css`); `check:dist` (the shared `scripts/check-kit-dist.ts`) checks it.
  - `kits/standards/` — the npm package `@justanarthur/modo-ui-standards`, the UI of just-standards (businesses measured against packs of standards, failing cells sent to an AI worker): `components/status/` (`StateCell`, one asset × item cell per state with its evidence hover card and `StateCell.Glyph`; `CoverageMeter`; `PackCoverageCell`) and `components/workers/` (`WorkerPicker`, Fix with ▾ worker); blocks `BusinessesOverview` (businesses × packs), `BusinessGrid` (assets × items, legend, multi-cell fix, item and pack heads that open them), `CellDetail` (the cell's drawer), `ItemDetail` and `PackDetail` (an item's and a pack's side pane, sharing `blocks/pane.tsx` with CellDetail), `PackList` and `WorkerList` (the Packs and Workers screens), `PrDetail` (a fix run's pull request in the side pane: state, checks, changes, body, Merge ▾), `WorkerForm` and `BusinessForm` (add or edit a worker preset or a business, for the side pane), `GithubStatus` (signed in as whom, or Sign in with the device code) and `Onboarding` (the first-launch page: workspace, Claude Code profile, GitHub, first business); `components/runs/` (`RunTimeline`, `CheckLog`, `RunTranscript`: a session on modo-ui-ai's Transcript, the prompt folded to a Task card); app-screen pages (`overview`, `business`, `failing-business`, `cell-detail`, `item-detail`, `packs`, `workers`) on real `standards status` data and the packs' real items and recipes, plus invented states and fake businesses in `mock/`; the model in `lib/types.ts` mirrors the engine's `core/schema.ts` and `core/cells.ts`, the pure grid arithmetic is `lib/cells.ts`. Same layout and conventions as notch: modo-ui through its package exports only (a peer, `^4.3.0 || ^5.0.0`, and modo-ui-ai `^0.10.1` for the Transcript), no tokens of its own, presentational. `bun run build` writes `dist/`; `check:dist` (the shared `scripts/check-kit-dist.ts`) checks it.
  - `kits/music/` — the npm package `@justanarthur/modo-ui-music`, the UI of just-music (a desktop music app; v1 provider YouTube Music): `components/media/` (`Artwork`, a picture never drawn over, square or round, a placeholder without one; `Credits`, artists as links; `MediaCard`, a card for a track, album, playlist or artist, `MediaCard.Skeleton`), `components/player/` (`Transport`, shuffle · prev · play/pause · next · repeat; `VolumeControl`) and `components/tracks/` (`TrackList`, rows led by artwork or number, the current one with notch's `Equalizer`, loading and empty); blocks `MusicShell` (DesktopShell with the player as its right side pane, folded by the pane toggle or `]`; nothing along the window's top or bottom edge, where the menu bar and the Dock sit), `MusicSidebar`, `PlayerAside` (artwork, title, notch's `MediaScrubber`, transport, lyrics, volume, then up next), `ShelfRow`, `Library` (four tabs), `SearchView`, `CollectionDetail` (album or playlist), `ArtistDetail`, `NowPlayingView`, `QueuePanel` (up next on ui's `Sortable`), `MiniPlayer` (the menu-bar popover) and `SignIn`; app-screen pages (`home`, `library`, `search`, `playlist`, `album`, `artist`, `now-playing`, `player-folded`, `mini-player`, `sign-in`) in a mock window with an in-memory player (`mock/app-window.tsx`), an invented library and generated SVG covers in `mock/`; the model in `lib/types.ts` (`Track`, `Album`, `Artist`, `Playlist`, `Shelf`, `PlayerState`, `Queue`, …, each with its browse id and a `kind`), words and numbers in `lib/format.ts`. Artwork carries no overlays, so the same tiles serve a provider whose guidelines ask for unaltered artwork. Same layout and conventions as standards: modo-ui through its package exports only (a peer, `^4.0.0 || ^5.0.0`, and modo-ui-notch `^0.12.1` for the scrubber and level bars; its tsconfig maps both to their sources), no tokens of its own, presentational. `bun run build` writes `dist/`; `check:dist` (the shared `scripts/check-kit-dist.ts`) checks it.
  - `kits/agents/` — the npm package `@justanarthur/modo-ui-agents`, the organic design system of just-agents (its canvas and its landing page): `tokens/theme.css`, shipped as `./theme.css`, an opt-in theme that only re-points modo-ui's tokens (stone light, forest dark, one type scale with nothing under 13px, a 12px corner knob); `components/people/` (`AgentBadge`; `AgentFace`, the still glow face, off the root entry so just-ai-avatar stays an optional peer), `components/status/` (`StatusChip`, `ApprovalChip`), `components/fields/` (`ToneField`), `components/cards/` (`CaseCard`, `CaseStack`, `ListingCard` with `.Grid`, `.Create`, `.Skeleton`, `PartCard` with `.Grid`, `.Skeleton`), `components/filters/` (`FilterChips`, toggle buttons), `components/integrations/` (`IntegrationField`), `components/outputs/` (`OutputPaper`, `OutputSheet`, `OutputChat`, `OutputInbox`, `OutputMail`, `OutputLog`, `OutputPlot`), `components/sections/` (`DarkSection`), `components/diagrams/` (`StackDiagram`); `blocks/integration-settings`; the guides Using it in an app (linking to ui's Layers page and its Upgrading from 0.6 guide) and Rules (no coloured bands or edge stripes, no eyebrow labels, no icon-tile rows, no gradient blobs, nothing under 13px, bars never over panels); team hues through modo-ui's tone scopes (`lib/tone.ts`). Same layout and conventions as music: modo-ui through its package exports only (a peer, `^5.3.0`), no tokens of its own beyond the theme's re-pointing, presentational, faces as slots drawn for just-ai-avatar's glow look (an optional peer; the docs' faces in `mock/face.tsx` are `AgentFace`; `TONE_HUE` in `lib/tone.ts` gives each hue's angle). `bun run build` writes `dist/`; `check:dist` (the shared `scripts/check-kit-dist.ts`) checks it.
- `demo/` — the harness. `scripts/run-design-systems.ts` runs the lib's CLI once per site (one dev server per port, or one static build each) and splices in the demo-switcher. Sites come in two groups by where they live: design systems (`demo/design-systems/*`, `ui/`) and kits (`kits/*`), design systems first. `components/demo-switcher/` renders `shell.Select` to navigate between peers, the two groups as option `group`s; the landing page (`landing/index.html`) lists them as two sections, leaving out Kits while there are none.
- `demo/design-systems/<name>/` — one workspace package per DS, each with its own deps (the runner also picks up `ui/`):
  - `filled/` — the minimal reference, with a `guides/` folder.
  - `shadcn/` — shadcn/ui pulled with the real CLI (Tailwind v4).
  - `fluid-functionalism/` — the @fluid registry layer on its own shadcn foundation.
  - `mui/` — adapters over `@mui/material`; `scripts/extract-tokens.ts` extracts the default theme into token files.

## code style (sparse)

From the `sparse` skill: how code reads. ponytail decides whether to write it.

- **Ladder** — stop at the first rung that holds:
  1. Does it need to exist?
  2. Is it already in the repo?
  3. Stdlib.
  4. Native platform.
  5. An installed dep.
  6. One line.
  7. The minimum code.
- **Trust the types.**
  - No `=== true`, no `!== undefined` on a non-optional value, no `Boolean(x)` on a boolean.
  - Guard at runtime only what the type can't encode. A guard you "need" means the type is wrong: fix the type.
- **Flags:** write the positive form (`x === 'the-one-value'`), so a new enum member can't silently fall into it.
- **Functions:**
  - One concept per function.
  - Early returns instead of nested `if`s.
- **Whitespace:** a blank line separates phases (sibling branches in a loop, distinct groups in a literal). If deleting it loses nothing, delete it.
- **Env:** read `process.env` once at module load. Required vars throw; optional ones take an explicit `?? default`.
- **Comments:**
  - None by default.
  - Keep a non-obvious *why*, a platform constraint, or a footgun the types can't show.
  - No restating, no banners.
  - TSDoc on items and lib public types is documentation, not comments: keep it (see **docs**).
- **The surrounding file wins where sparse disagrees.**
  - Items are default exports.
  - The lib uses `interface` and `function` components.
  - Match the existing comment case.
- **Reporting:** code first, then at most three "skipped" lines.

## styling: tokens, never custom values

**No custom visuals.** Everything you can see (color, font, size, weight, radius, border, shadow, opacity, motion) comes from the theme: a token, or a DS utility mapped to one. Custom CSS is structural only: `display`, flex and grid, position, sizing, overflow, and gaps or padding through `--space-*`. When the look you need has no token, add the token (see **Missing step** below); never write the value.

Two vocabularies:

- **Generic tokens** — the shadcn-named contract the lib reads from any host:
  - colors: `--border`, `--muted-foreground`, `--ring`;
  - radius and spacing: `--radius-sm|md|lg` (else `--radius`), `--space-1…6`;
  - type: `--font-sans`, `--font-weight-medium|semibold|bold`, and per element role (`h1|h2|h3|h4|p|lead|eyebrow|sm|xs`) `--font-size-<role>`, `--line-height-<role>`, `--font-weight-<role>`, `--color-<role>` (any subset; an unset one inherits or takes the lib's default). The typography foundation page shows them as Elements;
  - motion: `--duration-fast`;
  - layout: `--modo-measure`.

  A host wires the contract to its theme in `global.css`, by reference only (mui: `--font-sans: var(--font-family)`; ui: `docs/contract.css`).
- **Theme tokens** — a DS's own, defined in its `tokens/*.css` and exposed as its utilities. In ui:
  - every name is ui's own, so a host's theme never meets it: the variables are `--modo-ui-*`, the utilities carry `modo-` (`compat.css` and `presetModoUi({ compat: true })` add the 3.x names back for a host that keeps them);
  - `bg-modo-surface-N` / `shadow-modo-surface-N`;
  - `text-modo-display|title|subtitle|body|caption`;
  - `bg-modo-hover`, `bg-modo-active`, `text-modo-muted-foreground`, `border-modo-border`;
  - `text-modo-status-*` / `bg-modo-status-*` (success, loading, error, warning, info, action);
  - `text-modo-syntax-*` (code highlighting), `font-modo-mono`;
  - `spring.*` and `--modo-ui-duration-*`;
  - the morph layer (`lib/use-morph.ts` + `MorphSurface`, docs `primitives/systems/morph`) and the liquid indicators (`lib/goo-indicator.tsx`): overlays grow from their source and travelling indicators melt between items through them, never through hand-rolled animation.
  - the field ladder (`lib/field-classes.ts` for the classes, `lib/field-box.ts` for the hooks): a text field builds the box around its control with `useFieldBox` (the ladder in its `variant`, `data-active` / `data-invalid` / `data-disabled` / `data-readonly`, the shape's radius and inset; `focusControlOnPress` for a press in its padding, `data-field-control` on a button that is the control inside it) and re-declares `variant` / `invalid` / `disabled` / `readOnly` / `size` in its props; a control whose root is not the box reads an enclosing `Field` through `useFieldState` (own prop wins); it takes `value` / `defaultValue` / `onValueChange` (the value, not an event); a leading icon takes `fieldIconClasses`, content beside the text `fieldAdornmentClasses`, an icon button inside the box `fieldActionClasses` + `FIELD_ACTION`; a label or message that lines up with the text inside reads `fieldTextInset`. Never its own hover, focus or invalid fills.
  - dates and times (`components/inputs/date-time/`): pickers sit on react-day-picker, styled through its `classNames` and custom components (never its stylesheet); they take a react-day-picker / date-fns `locale`, open through the group's `picker-shell.tsx`, and list months, years, hours and minutes in a `ScrollColumn` (`lib/scroll-column.tsx`).

Rules:

- **Lib (runtime TSX, `shell/css/*.css`):**
  - Structure only (layout, grid, spacing rhythm, measure). Every visual reads a generic token, or the host's own token when that token is what the page shows (a radius specimen applies `var(--radius-box)`).
  - No literal colors and no color fallbacks. Leave the fallback off so an undefined token inherits, or derive it from `currentColor`.
  - Borders, muted text and the focus ring read `--modo-border` / `--modo-muted` / `--modo-ring`. `tokens/host-colors.ts` sets them at startup from the host's `--border` / `--muted-foreground` / `--ring` (wrapped when the token holds bare channels, e.g. `hsl(var(--border))`), else from `currentColor`; the drawer's fill reads `--modo-background` (the host's `--background`, else `Canvas`). It sets `--modo-color-<role>` from `--color-<role>` the same way (lead and eyebrow fall back to `--modo-muted`).
  - Defaults live in one place each. `shell/css/contract.css` (imported first) holds the contract: every generic type and radius token resolves once to a `--modo-*` var, falling back to a literal size or, for weights, the keyword `bold`; the specimen tints are `--modo-tint-8|10|12|30|35|45|55`, `color-mix` of `currentColor` with transparent; it also applies the `sm` / `xs` roles to the chrome's small print. `tokens/host-colors.ts` does the same for colors. Rules read `--modo-*`, never a generic token with an inline fallback, and never write a `color-mix` of their own. Those two are the only literal visuals in the lib.
  - Spacing fallbacks stay inline (`var(--space-2, 8px)`): spacing is structure. Motion has no default; no token means no transition.
  - Inherit before you set: line-height, font family and link decoration come from the host. Capitalize in content (`cap()` in `lib/text.ts`), never with `text-transform`.
- **DS code** (items, examples, `modo.components.tsx`):
  - Use theme tokens through the DS's utilities.
  - No arbitrary values for color, type, radius, shadow or motion (`text-[15px]`, `bg-[#…]`, `rounded-[10px]`, `duration-[…]`).
  - No inline `style` for them, and no raw hex/oklch outside `tokens/*.css`.
  - Arbitrary values are fine for one-off layout geometry (a demo frame's width).
  - The same holds for the DS's own CSS (`global.css`, an item's `.css`): structure is free, visuals go through tokens.
- **Missing step on the scale:** add a token (the `tokens/*.css` var plus its utility mapping), then use it. Don't hard-code it.
- **Chrome restyling:** the host restyles the chrome through `data-modo` attrs in its `global.css`; never fork lib CSS.
- **Vendored upstream code** keeps upstream values; note any local changes in its header comment (ui records them in `ui/PORTING.md`, which its headers point to).

## docs (TSDoc)

- An item is `<tier>/[<group>/…]<name>/index.tsx`: a default-exported component plus a JSDoc block.
  - The block anchors to the default export's declaration (function or const), wherever `export default` sits.
  - The parser extracts `name`, `description`, `props` and `examples`.
- **One place per kind:** the TSDoc comment is the item's only prose (summary paragraph = page lead, the rest = body). Examples live in a co-located `examples.mdx`, included with `@example {@include ./examples.mdx}`. Reserve inline `@example` code for a few short cases.
- **Includes** are TypeDoc inline tags. Paths are relative to `index.tsx`; they are not recursive; a missing file prints `[modo:bundle] warning:`; `.md`/`.mdx` edits reload dev. A `.mdx` include belongs under `@example` (below).
  - `{@include ./x.md}` inlines the file into the description as Markdown (for prose too long for the comment).
  - `{@includeCode ./x}` inlines a file as a fenced block.
- **`@example {@include ./x.mdx}`** (the whole `@example` is the tag) compiles the file into live examples instead of inlining it. The file holds examples only:
  - Each example is a `# Title`, an optional one-line caption, and a JSX block (a live demo) or a fenced code block (code to read; it renders through the shell's Code). Never wrap code in `<Code>{`…`}</Code>`: fence it. It renders in the Examples section, after any `@example` cards.
  - It is an entry of the shared build (`@mdx-js/esbuild` + `remark-gfm`). Every top-level JSX block is a live example: `lib/src/plugins/mdx-examples.ts` wraps it in `ModoExample`, the example card, and keeps its source for Show code / Copy.
  - Imports are real: the item is `./index`, other items are `../../<tier>/<id>` (one `../` more per group folder), packages are imported by name. Items and `examples` scope exports also resolve as JSX tags without an import, but an identifier used in an expression (`icon={Plus}`) needs one.
  - Expressions are plain JS (acorn): no TS syntax such as `as const`. MDX isn't typechecked.
  - Headings (all anchored; `example-<slug>` ids on example and group titles; the TOC lists h2–h4): a `#` followed by `##` (before the next `#`) is a group (h3, `example-group-title`), each `##` under it an example (h4), and a `###` a sub-heading one level below its example (h5 in a group, so not in the TOC). Every other `#` or `##` is an example (h3), its `###` h4. A group may hold its own example straight under its `#`. The build marks each top-level heading's role (`lib/src/lib/example-groups.ts`, `remarkModoExamples`); the runtime only renders the mark.
  - Prose typography is `@scope`d down to the example cards, so it never leaks into a live example.
  - A CSS scanner (UnoCSS `content`, Tailwind `@source`) must include `.mdx`, since example classes live there.
- **Markdown** renders everywhere: item, example and prop descriptions.
  - `marked` lexer → React. Links and fences go through the shell's `Link` / `Code`; raw HTML shows as text.
  - The first paragraph is the lead; the rest renders in `data-modo="prose"`.
- **Props** come from the TypeScript checker: `extends`, `Omit` / `Pick` / `Partial`, intersections and imported types; members inherited from other packages' typings stay out unless that package is documented with modo.
  - Defaults: the destructuring, else `@default x`, else a closing "Defaults to `x`." in the prop's JSDoc (a bare constant gives way to the documented value). `@values a, b` names the allowed values and is dropped when the type already lists them.
  - An item may re-export another component: its docs, props and `examples.mdx` are read from the target (the `source` condition, else its `.d.ts`). `{@inheritDoc <specifier|name>}` prepends a base's description and examples. Includes stay inside their package.
  - Without `typescript` (optional peer, >=5) the plain parser reads same-file types only (`interface` / `type`, `forwardRef<…, XProps>`). Docs: `lib/docs/items.md`.
  - Shell slot matching reads these props, so a converted component must keep `children` (and `href` for Link) visible.
- **Parser rules:**
  - `@example` counts only at the start of a JSDoc line.
  - `//` is a comment only after start-of-line, whitespace or punctuation, so `https://` survives.
  - Inline example code can't contain `*/` (no JSX `{/* … */}`). Move it to `examples.mdx` instead.
- **Inline `@example` code compiles in-browser** (babel standalone) as `return (<>…</>)` inside `new Function`; `examples.mdx` goes through the build instead (above).
  - One JSX expression or several siblings; no hooks.
  - The code is a fenced block, else bare JSX: from the first line starting with `<` (`@example <X />` counts) up to the next tag. A `# Title` and caption may sit above either. An `@example` with neither warns.
  - Leading imports and a trailing `;` are stripped.
  - An identifier binds only if it is an item name or an `examples` scope export (items win on collision). Nothing touches globals.
  - Each stage has an error boundary.

## lib conventions

- **Workspaces:** bun. The root `package.json` `workspaces` lists `lib`, `demo`, `demo/design-systems/*`, `ui` and `kits/*`.
- **Lib package:**
  - ESM, `react-jsx`, `jsxImportSource: 'react'`.
  - bunup builds `dist/` from `src/exports/*`; the runtime and plugins ship as source, unbundled.
  - Structural CSS only (see **styling**).
- **One shared build** (`lib/src/plugins/bundle.ts`):
  - Entries in ONE esbuild build (`splitting: true`, react external): every item (`items/<tier>/<id>`), every `shell.*` / `panel.items[].component` module (`usr/<name>`) and the `examples` module (`scope/examples`).
  - Output goes to `<DS>/.modo-tmp/build/`. Shared modules (contexts, providers) land in one chunk, so they cross items and the chrome.
  - A failing entry is isolated, dropped and reported once as `[modo:bundle]`. Stale outputs are swept.
  - In dev, a source change under the DS root rebuilds and reloads. It also re-transforms every stylesheet, so a scanner (Tailwind `@source`) sees new files, and hands the file to UnoCSS's extractor (Uno's `content.filesystem` watcher misses files created after startup).
- **Shell inheritance:**
  - The chrome looks for user components per slot, matched by name plus required props (`SLOTS` in `lib/src/lib/contract.ts`). Primitives: Button (`children`), Link (`href`, `children`), Code (`children`), Icon (`name`). Components: Select (`value`, `onValueChange`, `options`), Sidebar Root/Item/Section (`children`), SiteSwitcher (`pages`, `sections`). A host Select that declares `onChange` instead falls back to Plain.
  - Type a slot or panel component with the exported contract types: `import type { SelectSlotProps, PanelItemProps } from '@justanarthur/modo'`.
  - Unmatched slots fall back to the lib's Plain components; `modo.config.ts: shell` pins slots.
  - A `shell` / `panel.items[].component` reference may name an export: `./modo.components.tsx#Select` (else the default export), or be a package specifier (`@scope/ds/docs#Select`), resolved through `exports` (`source` > `import` > `default`). Several refs into one file share its build entry, so a DS can keep all its docs-only components in one `modo.components.tsx`.
  - Contracts beyond the matched props:
    - Button gets `variant="ghost"`, `size="icon-sm"`, `aria-label`, `aria-pressed`, and on Open full screen `onAuxClick`; forward the click event, so a modified click opens a new tab.
    - Link gets `aria-label` on icon-only anchors and `title` from Markdown links; forward them.
    - Code gets `language` and a string child.
    - Icon gets `name` (`code` | `copy` | `check` | `link` | `maximize` | `menu` | `close` | `sun` | `moon`, or a `socials` key) and `label`. The host draws its own glyph; `PlainIcon` shows the label as text.
    - Select (handed only to panel items, as `shell.Select`) gets `value`, `onValueChange(value)` (the value, not an event) and `options: { value, label, group? }[]`; options with a `group` list under that heading, after the ungrouped ones.
    - SiteSwitcher (the site view's, `/site`) gets `name`, `logo` (a node), `pages: { id, title, href, current }[]`, `current` (the title), `sections: { label, content }[]` (the panel items, rendered), `links: { label, href }[]` and `corner`. The lib keeps it in a fixed box in `corner` and drags the box; the click that ends a drag never reaches the slot. Its plain fallback stays out of the Plain-fallbacks warning.
  - A host Link needn't forward data attributes: the chrome puts its hooks on wrappers.
  - One Sidebar drives both sides: each `panel.items` entry is a `Sidebar.Section`.
- **`modo.config.ts` hooks:**
  - `root` — the folder (from the project root) holding the tiers, `tokens/` and `guides/`; other paths stay project-relative.
  - `css` — injected right after the lib's structural CSS, before tokens.
  - `examples` — a module whose named exports are in scope in every example. Alias any export that collides with an item name; an unresolvable path yields scope `{}` in dev and fails `modo build`.
  - `vite` — default-exports `(config) => config`, imported natively; the path resolves like every other ref (extension optional). This is how Tailwind/Uno get added. The CLI applies it to `createViteConfig`'s result, then merges its own flags (`--port`, `--host`, `--base`, `--out`) over it.
- **Users write no Vite config and no Next.js:** the lib owns the app.

## file naming

- `tokens/<group>.css` — one group per file: `colors`, `typography`, `spacing`, `radius`, `motion`.
  - Var prefixes (`--space-*`) work as an alternative to one file per group.
  - A bare shorthand like `--radius` joins its prefix family.
  - In a group file, an unprefixed var belongs to that group (`--sm` in `spacing.css`); a var whose prefix names another group goes there (`--radius-sm` in `colors.css`).
- `<tier>/<name>/index.tsx` — the item. Tiers are `primitives/`, `components/`, `blocks/` and `pages/` (full screens assembled from blocks), auto-discovered.
  - Optional group folders: `<tier>/<group>/<name>/index.tsx`, nesting further (`components/inputs/date-time/calendar/`). A folder without an `index.tsx` is a group.
  - A group is a nested sidebar `Section` and a headed section of the tier overview (`form-controls` → "Form controls"), a nested group one level deeper in both. Each level lists its own items first, then its groups by folder name.
  - The id stays `<name>`, so urls, bundle keys and `tier:id` don't change; ids stay unique per tier across groups.
  - Compound parts hang off the default export through `Object.assign`: `const Card = Object.assign(function Card(…) { … }, { Header: CardHeader })`, the doc block above the `const`, the parts declared before it. For a forwardRef const, cast it to a type with the parts and `Object.assign` them. Not `Card.Header = …`: it typechecks in the source, but bunup's `.d.ts` drops it (ui's `check:dist` catches that).
  - Examples may use compound JSX.
- `<tier>/<name>/examples.mdx` — the item's examples; `<name>.md` for prose (see **docs**).
- `guides/**/*.mdx` (under `root`) — free-form pages at `/guides/<slug>`. Frontmatter `title` / `description`; a `01-` prefix orders a file or folder and is dropped from slugs and titles; a folder's `index.mdx` is its landing page; non-ASCII and spaces allowed. Built in the shared build (top-level JSX is a live example; headings feed the TOC). Docs: `lib/docs/guides.md`.
- `<tier>/<name>/<name>.tsx` — vendored upstream source, imported by an adapter.
  - When the upstream component is the item, rename it to `index.tsx` instead (with a local-modifications header).
  - Adapters only for real API transforms: shell contracts, options→children, prop narrowing.
- Co-located `.css` files in an item dir are auto-injected; don't import them.
- Vendored files that trip the linter start with `// biome-ignore-all lint: vendored upstream code…` (or the `/* */` form in CSS), next to their provenance header.

## running

- All DSs: `bun dev` at the root or in `demo/` (ports 5173+i). The runner builds the lib's CLI first when it's missing or older than `lib/src`.
- One DS or kit: `bun dev <name>` in `demo/` (a kit's name is its folder; it can't share one with a DS).
- The site: `bun run build` in `demo/` builds every DS and kit into `demo/dist/<name>/` (`SITE_BASE` sets the public path). `.github/workflows/pages.yml` deploys it to GitHub Pages on push to `main`.
- Checks (CI runs them on every push and pull request): `bun run lint`, `bun run build && bun run check` (typechecks every workspace), `bun run test` (the lib's parser tests, ui's `test/` and the agents kit's `test/`), `.github/scripts/check-ui-pack.sh` (the ui tarball holds its entry, styles and licence, and `bun run check:dist` passes), `.github/scripts/check-kit-pack.sh ai`, `check-kit-pack.sh notch`, `check-kit-pack.sh standards`, `check-kit-pack.sh music` and `check-kit-pack.sh agents` (the same for each kit) and `.github/scripts/smoke-init.sh` (packs the lib, `modo init`s a project with it and builds it). Pull requests also build the demo site.

## root-cause fixes, never workarounds

- Fix a problem where it's caused, not where it shows. A workaround that only makes a symptom or a check go away is not a fix.
- Fix it in the layer that owns it: the lib for the renderer and the shell contract, ui for items and tokens, Base UI or UnoCSS upstream. Release that package, then bump its consumers (the kits, `@utegsk/ui`, host DSs). Never copy or fork ui code into a kit or lib code into a host; a kit reaches ui only through its package exports.
- A lib or ui change keeps its public API, look and behaviour identical; prove it with before/after (the demo sites, screenshots, `check:dist`).
- Fail closed: no silent config fallbacks and no empty secret defaults; a config the loader can't resolve, or a build step that can't do its work, throws.
- No silencing: no bare `biome-ignore`/`eslint-disable`, `@ts-expect-error` or `as any`, no custom values to dodge the token lint (**styling**), no waivers or relaxed checks just to get green.
- Don't tune for the metric; fix what it measures.
- Previews never touch production data or storage; secrets are scoped; TLS is verified.
- If the right fix is bigger or elsewhere, propose it first. If a temporary shortcut is unavoidable, name it and open an issue to remove it.
- Every PR gets an independent review against these rules before merge.

The `integrity` standards pack ([justAnArthur/standards-justanarthur](https://github.com/justAnArthur/standards-justanarthur)) checks several of these automatically.

## commits

- Conventional commits drive releases: any commit scoped to the lib (`lib`, `modo`, `justanarthur`, `justanarthur/modo`, `@justanarthur/modo`) bumps and publishes it, and one scoped to ui (`ui`, `modo-ui`, `justanarthur/modo-ui`, `@justanarthur/modo-ui`) bumps and publishes `@justanarthur/modo-ui`, and one scoped to the ai kit (`ai`, `modo-ui-ai`, `justanarthur/modo-ui-ai`, `@justanarthur/modo-ui-ai`) bumps and publishes `@justanarthur/modo-ui-ai`, and one scoped to the notch kit (`notch`, `modo-ui-notch`, `justanarthur/modo-ui-notch`, `@justanarthur/modo-ui-notch`) bumps and publishes `@justanarthur/modo-ui-notch`, and one scoped to the standards kit (`standards`, `modo-ui-standards`, `justanarthur/modo-ui-standards`, `@justanarthur/modo-ui-standards`) bumps and publishes `@justanarthur/modo-ui-standards`, and one scoped to the music kit (`music`, `modo-ui-music`, `justanarthur/modo-ui-music`, `@justanarthur/modo-ui-music`) bumps and publishes `@justanarthur/modo-ui-music`, and one scoped to the agents kit (`agents`, `modo-ui-agents`, `justanarthur/modo-ui-agents`, `@justanarthur/modo-ui-agents`) bumps and publishes `@justanarthur/modo-ui-agents`, `refactor`/`docs`/`chore` included (`feat`/`perf` minor, a breaking change major, the rest patch; how the toolkit reads `!` is in `.github/AGENTS.md` §11); other scopes (`demo`) and unscoped commits don't. `[skip bump]` in the message suppresses it. Details in `.github/AGENTS.md`.

## chrome hooks (data-modo attrs)

- layout: `app`, `sidebar` (`data-open` while the small-screen menu is open), `content`, `panel`, `footer`; header `header`, `brand`, `brand-logo`, `brand-name`, `header-actions`, `menu-toggle`.
- nav: `sidebar-nav`, `sidebar-section`, `sidebar-section-title`, `sidebar-section-items`, `sidebar-item` (`aria-current="page"` when active), `toc`, `toc-label` (`data-level`).
- page: `page-eyebrow`, `page-title`, `page-lead`, `page-meta`, `page-meta-entry` (`data-kind`: `deprecated`, `status`, `since`, `repo`), `credits`, `credits-list`, `credit` (the overview's upstreams from `@source` / `@license`), `prose`, `section`, `section-title`, `anchor`, `hero`, `hero-stats`.
- canvas (`/canvas`, every foundation and item live on one pan-and-zoom surface): `canvas` (`data-moving`, `data-panning`, `data-space` while in use), `canvas-world`, `canvas-column` (`data-kind`), `canvas-frames`, `canvas-frame`, `canvas-frame-title`, `canvas-stage`, `canvas-controls`, `canvas-zoom`.
- site view (`/site/<id>`, a `pages/` item full screen without the chrome; `pages` in modo.config.ts lists and orders them, `pages.home` puts it at `/` and the overview at `/docs`): `site` (`data-title`), `site-page` (the page, its own stacking context), `site-indicator` (the box around `shell.SiteSwitcher`; `data-corner`: `bottom-left` | `bottom-right` | `top-left` | `top-right`; `data-dragging`), and the plain switcher's `site-switcher` (`data-open`), `site-badge`, `site-menu`, `site-menu-head`, `site-menu-title`, `site-menu-current`, `site-menu-pages`, `site-menu-page` (`aria-current="page"` on the current one), `site-menu-section`, `site-menu-label`, `site-menu-foot`.
- overviews: `bento`, `bento-card` (`data-span="wide|full"`), `bento-stage` (`data-clipped` when the preview is cut off), `bento-fit` (the preview's scaled layer), `bento-meta`, `bento-title`, `bento-count`, `bento-desc`, `bento-empty`, `guide-list` (the Guides card's links); previews `color-strip`, `token-chip`, `type-preview`, `type-preview-lines`, `type-preview-line`, `space-preview`, `space-stair`, `radius-preview`, `radius-corner`, `motion-preview`, `motion-curves`, `motion-bar`.
- examples: `example-card`, `example-card-title`, `example-group-title`, `example-card-frame`, `example-card-stage`, `example-actions` (Copy, Show code, Open full screen), `example-code`, `code-block`, `code-actions`, `icon-label`.
- full-screen example (`/docs/<tier>/<id>?example=<key>`, no chrome; Escape, Back or the close button returns): `example-solo` (its `aria-label` names the tab), `example-solo-stage`, `example-solo-actions`.
- tables and tokens: `prop-table-scroll`, `prop-table`, `token-list`, `token-row`, `token-name`, `token-meta`, `swatch` (`data-kind`).
- colors: `color-grid`, `color-stack`, `color-tile` (`data-flush` when it matches the page), `color-tile-name`, `color-tile-pair`, `color-tile-foot`, `color-tile-value`, `color-tile-schemes` (the light / dark chip, when the host declares both).
- foundations: `token-label`, `token-empty` (a group without variables); typography `type-elements`, `type-element`, `type-families`, `type-family`, `type-family-head`, `type-family-name`, `type-family-sample`, `type-family-weights`, `type-family-weight`, `type-glyph`, `type-scale`, `type-step`, `type-sample`, `type-metrics`, `type-weights`, `type-weight`; radius `radius-grid`, `radius-tile`, `radius-stage`, `radius-shape`, `radius-uses`, `radius-use` (`data-kind="control|card"`); spacing `space-scale`, `space-step`, `space-ruler`, `space-bar`, `space-specimen`, `space-insets`, `space-inset`, `space-inset-box`; motion `motion-list` (`data-end` while the dots sit at the far end), `motion-row`, `motion-lane`, `motion-track`, `motion-dot`, `motion-curve`, `motion-curve-axis`.

The lib styles their structure, including the hover reveal of `example-actions`, `code-actions` and `anchor` (shown on hover or focus-within, always shown on touch) and the responsive grid (panel strip below 1280px, stacked below 768px). The host styles everything else through the same attrs (**styling: Chrome restyling**), e.g. ui's `global.css` chrome section.
