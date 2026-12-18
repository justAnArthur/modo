import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Preset, Variant } from 'unocss'

/*
 * The UI theme as a UnoCSS preset: the design system's own uno.config.ts
 * uses it, and so can a host app on UnoCSS (`@justanarthur/modo-ui/unocss`)
 * that generates the components' utilities itself instead of importing the
 * prebuilt styles.css. scripts/build-css.ts derives dist/tailwind.css from
 * the same `theme` and `utilities`, so the three never drift.
 *
 * Mirrors Fluid Functionalism's Tailwind v4 `@theme inline` + `@utility`
 * (upstream `app/globals.css` §3,
 * mickadesign/fluid-functionalism @ b3587bdbd83fc66c2a6aae3817ffb856cb09260b,
 * MIT © 2026 Micka Touillaud).
 *
 * - Requires presetWind4: the theme keys (`font`, `shadow`, `property`) are
 *   its shape, and its default `dark: 'class'` is the `.dark` ancestor
 *   contract the components are written against.
 * - Theme colors point straight at the CSS variables in tokens/colors.css and
 *   primitives/systems/surface/surface.css. wind4 applies an opacity modifier to a
 *   var() color with color-mix(), so `bg-modo-accent/12` works on the
 *   light-dark() tokens.
 * - Every corner follows one knob, `--modo-ui-radius` (10px): `rounded-modo-xs|sm|md|lg|xl|2xl|3xl`
 *   are 0.2 … 2.4 times it (2, 4, 6, 8, 12, 16 and 24px by default, wind4's own steps) unless a
 *   step's own token (`--modo-ui-radius-lg`, unset by default) sets it apart, with
 *   side variants (`rounded-t-modo-lg`). The value is inlined in each utility, so the knob set on
 *   any element reaches the corners below it. `rounded-modo-button` / `rounded-modo-control` are
 *   the `lg` step unless `--modo-ui-radius-button` / `--modo-ui-radius-control` set them apart,
 *   and `rounded-modo-item` / `rounded-modo-container` (the rounded shape's rows and the surfaces
 *   around them) the `lg` / `xl` steps unless `--modo-ui-radius-item` / `--modo-ui-radius-container`
 *   do (a role token, then the step's token, then the knob); `rounded-modo-box|glyph|focus-ring|shell`
 *   derive from the knob the same way (`DERIVED_RADII`), the focus ring and the shell from the item and
 *   container corners.
 *   The host's own `rounded-modo-lg` / `--radius-lg` never meet them.
 * - Every name is modo-ui's own (since 4.0): the theme keys carry `modo-`
 *   (`bg-modo-accent`, `shadow-modo-surface-1`, `font-modo-mono`), the
 *   utilities too (`text-modo-title`, `rounded-modo-box`), and they read the
 *   `--modo-ui-*` variables. A host's own `accent`, `text-title` or
 *   `--font-sans` never meets them.
 * - `legacyTheme` / `legacyUtilities` are the 3.x names over the 3.x
 *   variables, for a host that keeps them (`presetModoUi({ compat: true })`
 *   with compat.css, or tailwind-compat.css). `font.sans` / `font.mono` there
 *   repeat the literals from tokens/typography.css instead of
 *   `var(--font-*)`: wind4 emits theme keys as same-named variables
 *   (`--font-sans`), and a self-reference would be a cycle.
 */

const TYPE_ROLES = ['display', 'title', 'subtitle', 'body', 'caption', 'micro'] as const
/** A page's roles (a landing page's lead, section headlines and hero): one fluid step each, no compact step. */
export const PAGE_ROLES = ['lead', 'headline', 'hero'] as const
/** The stacking scale (primitives/systems/layers/layers.css), lowest first: `z-modo-<layer>`. */
export const LAYERS = ['raised', 'sticky', 'panel', 'overlay', 'toast', 'tooltip'] as const
/** The badge hues a tone scope takes (`tone-modo-<hue>`), tokens/colors.css `--modo-ui-badge-*`. */
export const TONES = [
  'gray',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
] as const
const WEIGHTS = ['normal', 'medium', 'semibold', 'bold'] as const
const TIERS = ['fast', 'moderate', 'slow'] as const
const RADII = ['box', 'glyph', 'pill', 'focus-ring', 'pill-focus-ring', 'shell', 'pill-shell'] as const
/** The corner scale as multiples of `--modo-ui-radius` (10px): wind4's 2 … 24px steps by default. `--modo-ui-radius-<step>` sets one apart. */
export const RADIUS_SCALE = { xs: 0.2, sm: 0.4, md: 0.6, lg: 0.8, xl: 1.2, '2xl': 1.6, '3xl': 2.4 } as const
/** The steps the rounded shape's item and container corners default to (`--modo-ui-radius-item|container`). */
export const ROLE_RADII = { item: 'lg', container: 'xl' } as const
type Role = keyof typeof ROLE_RADII
/**
 * A step of the scale: its own token (`--modo-ui-radius-lg`), unset by default, else its multiple of the knob
 * `v('radius')`, inlined, never a token computed on :root, so a section's own --modo-ui-radius reaches its corners.
 */
const step = (v: (name: string) => string, key: keyof typeof RADIUS_SCALE) =>
  `var(${v(`radius-${key}`)}, calc(var(${v('radius')}) * ${RADIUS_SCALE[key]}))`
/** The item or container corner: its token, else its step of the scale. modo-ui's own names only (3.x had none). */
const roleRadius = (role: Role, v: (name: string) => string) =>
  `var(${v(`radius-${role}`)}, ${step(v, ROLE_RADII[role])})`
/**
 * The role corners as `calc()` terms: their tokens for modo-ui's names. The 3.x names never had them: there the focus
 * ring sits around the `lg` step and the shell around the knob, as in 4.2.
 */
const roleTerm =
  (v: (name: string) => string, legacy = false) =>
  (role: Role) => {
    if (!legacy) return roleRadius(role, v)
    return role === 'item' ? step(v, 'lg') : `var(${v('radius')}) * ${RADIUS_SCALE.xl}`
  }
/**
 * The corners derived from the knob, as their default over `v('radius')`. tokens/radius.css leaves them unset: each
 * utility falls back to this expression where it is used, so a `--modo-ui-radius` set on a section reaches them, and
 * `--modo-ui-radius-<name>` still sets one apart. `role` is the item or container corner the focus ring and the shell
 * sit around, as a term of a `calc()`; left out (4.1's one-argument call), it is modo-ui's own, over its tokens.
 */
export const DERIVED_RADII: Partial<
  Record<(typeof RADII)[number], (v: (name: string) => string, role?: (role: Role) => string) => string>
> = {
  box: v => `calc(var(${v('radius')}) * 0.5)`,
  glyph: v => `calc(var(${v('radius')}) * 0.3)`,
  'focus-ring': (v, role = roleTerm(v)) => `calc(${role('item')} + 2px)`,
  shell: (v, role = roleTerm(v)) => `calc(${role('container')} + var(${v('space-2')}))`,
}
/** `border-radius` for a named corner: its token, else the derived default. */
const namedRadius = (radius: (typeof RADII)[number], v: (name: string) => string, legacy: boolean) => {
  const derived = DERIVED_RADII[radius]
  return derived ? `var(${v(`radius-${radius}`)}, ${derived(v, roleTerm(v, legacy))})` : `var(${v(`radius-${radius}`)})`
}
const SIDES = {
  t: ['top-left', 'top-right'],
  r: ['top-right', 'bottom-right'],
  b: ['bottom-right', 'bottom-left'],
  l: ['top-left', 'bottom-left'],
  s: ['start-start', 'end-start'],
  e: ['start-end', 'end-end'],
} as const

/**
 * The scale and the button, control, item and container corners as `[name, value]`. Each step is its own token
 * (`--modo-ui-radius-lg`), unset by default, else its multiple of the knob `v('radius')`: a host whose corners are
 * not one ratio apart (8, 12 and 24px) sets the steps it has. The button and control follow the `lg` step, the item
 * and container the `lg` and `xl` steps, unless their own tokens set them apart.
 */
function radiusScale(v: (name: string) => string): [string, string][] {
  return [
    ...(Object.keys(RADIUS_SCALE) as (keyof typeof RADIUS_SCALE)[]).map(key => [key, step(v, key)] as [string, string]),
    ['button', `var(${v('radius-button')}, ${step(v, 'lg')})`],
    ['control', `var(${v('radius-control')}, ${step(v, 'lg')})`],
    ...(Object.keys(ROLE_RADII) as Role[]).map(role => [role, roleRadius(role, v)] as [string, string]),
  ]
}

type Tree = string | { [key: string]: Tree }

export const theme = {
  font: {
    'modo-sans': 'var(--modo-ui-font-sans)',
    'modo-mono': 'var(--modo-ui-font-mono)',
    'modo-serif': 'var(--modo-ui-font-serif)',
  },
  colors: {
    modo: {
      background: 'var(--modo-ui-background)',
      foreground: 'var(--modo-ui-foreground)',
      card: { DEFAULT: 'var(--modo-ui-card)', foreground: 'var(--modo-ui-card-foreground)' },
      muted: { DEFAULT: 'var(--modo-ui-muted)', foreground: 'var(--modo-ui-muted-foreground)' },
      accent: {
        DEFAULT: 'var(--modo-ui-accent)',
        foreground: 'var(--modo-ui-accent-foreground)',
        hover: 'var(--modo-ui-accent-hover)',
      },
      brand: { DEFAULT: 'var(--modo-ui-brand)', hover: 'var(--modo-ui-brand-hover)' },
      // The primary Button's fill and label: the ink by default, a host's brand when re-pointed.
      primary: {
        DEFAULT: 'var(--modo-ui-primary)',
        hover: 'var(--modo-ui-primary-hover)',
        active: 'var(--modo-ui-primary-active)',
        foreground: 'var(--modo-ui-primary-foreground)',
      },
      'focus-ring': 'var(--modo-ui-focus-ring)',
      // The tint-direction triplet as a color, so `bg-modo-overlay/8` is the
      // rgb(var(--modo-ui-overlay) / 0.08) ramp.
      overlay: 'rgb(var(--modo-ui-overlay))',
      selected: 'var(--modo-ui-selected)',
      sunken: 'var(--modo-ui-sunken)',
      ink: 'var(--modo-ui-ink)',
      // A tone scope's hue (`tone-modo-<hue>`) and its mixes, made where they are used, so a nested
      // `.dark` re-mixes them into its own background.
      tone: {
        DEFAULT: 'var(--modo-ui-tone)',
        soft: 'color-mix(in oklab, var(--modo-ui-tone) var(--modo-ui-tone-soft), var(--modo-ui-background))',
        wash: 'color-mix(in oklab, var(--modo-ui-tone) var(--modo-ui-tone-wash), var(--modo-ui-background))',
        field: 'color-mix(in oklab, var(--modo-ui-tone) var(--modo-ui-tone-field), var(--modo-ui-background))',
        ink: 'light-dark(color-mix(in oklab, var(--modo-ui-tone) var(--modo-ui-tone-ink), black), color-mix(in oklab, var(--modo-ui-tone) var(--modo-ui-tone-ink), white))',
      },
      thumb: 'var(--modo-ui-thumb)',
      picker: { edge: 'var(--modo-ui-picker-edge)', ring: 'var(--modo-ui-picker-ring)' },
      control: 'var(--modo-ui-control-border)',
      scrim: 'var(--modo-ui-scrim)',
      skeleton: 'var(--modo-ui-skeleton)',
      status: {
        success: 'var(--modo-ui-status-success)',
        loading: 'var(--modo-ui-status-loading)',
        error: 'var(--modo-ui-status-error)',
        warning: 'var(--modo-ui-status-warning)',
        info: 'var(--modo-ui-status-info)',
        action: 'var(--modo-ui-status-action)',
      },
      border: 'var(--modo-ui-border)',
      ring: 'var(--modo-ui-ring)',
      input: 'var(--modo-ui-input)',
      destructive: {
        DEFAULT: 'var(--modo-ui-destructive)',
        light: 'var(--modo-ui-destructive-light)',
        strong: 'var(--modo-ui-destructive-strong)',
        wash: {
          DEFAULT: 'var(--modo-ui-destructive-wash)',
          hover: 'var(--modo-ui-destructive-wash-hover)',
          active: 'var(--modo-ui-destructive-wash-active)',
        },
      },
      success: {
        strong: 'var(--modo-ui-success-strong)',
        wash: {
          DEFAULT: 'var(--modo-ui-success-wash)',
          hover: 'var(--modo-ui-success-wash-hover)',
          active: 'var(--modo-ui-success-wash-active)',
        },
      },
      hover: 'var(--modo-ui-hover)',
      active: 'var(--modo-ui-active)',
      syntax: {
        keyword: 'var(--modo-ui-syntax-keyword)',
        string: 'var(--modo-ui-syntax-string)',
        class: 'var(--modo-ui-syntax-class)',
        entity: 'var(--modo-ui-syntax-entity)',
        property: 'var(--modo-ui-syntax-property)',
        comment: 'var(--modo-ui-syntax-comment)',
        identifier: 'var(--modo-ui-syntax-identifier)',
        jsx: 'var(--modo-ui-syntax-jsx)',
        sign: 'var(--modo-ui-syntax-sign)',
      },
      surface: {
        1: 'var(--modo-ui-surface-1)',
        2: 'var(--modo-ui-surface-2)',
        3: 'var(--modo-ui-surface-3)',
        4: 'var(--modo-ui-surface-4)',
        5: 'var(--modo-ui-surface-5)',
        6: 'var(--modo-ui-surface-6)',
        7: 'var(--modo-ui-surface-7)',
        8: 'var(--modo-ui-surface-8)',
      },
    },
  },
  // Arbitrary `transition-[a,b]` only accepts properties wind4 knows; FF
  // also tweens these (icon stroke on hover, the Inter weight ladder: its
  // font-weight and its optical size).
  property: {
    'stroke-width': 'stroke-width',
    'font-weight': 'font-weight',
    'font-variation-settings': 'font-variation-settings',
    // Resizable's panels glide to a size set by key or toggle.
    'flex-grow': 'flex-grow',
  },
  shadow: {
    'modo-surface-1': 'var(--modo-ui-shadow-1)',
    'modo-surface-2': 'var(--modo-ui-shadow-2)',
    'modo-surface-3': 'var(--modo-ui-shadow-3)',
    'modo-surface-4': 'var(--modo-ui-shadow-4)',
    'modo-surface-5': 'var(--modo-ui-shadow-5)',
    'modo-surface-6': 'var(--modo-ui-shadow-6)',
    'modo-surface-7': 'var(--modo-ui-shadow-7)',
    'modo-surface-8': 'var(--modo-ui-shadow-8)',
    'modo-thumb': 'var(--modo-ui-shadow-thumb)',
    'modo-button-ghost': 'var(--modo-ui-shadow-button-ghost)',
    'modo-button-primary': 'var(--modo-ui-shadow-button-primary)',
    'modo-button-outline': 'var(--modo-ui-shadow-button-outline)',
    'modo-button-outline-pressed': 'var(--modo-ui-shadow-button-outline-pressed)',
    'modo-picker-thumb': 'var(--modo-ui-shadow-picker-thumb)',
    'modo-picker-cursor': 'var(--modo-ui-shadow-picker-cursor)',
    'modo-swatch': 'var(--modo-ui-shadow-swatch)',
    'modo-swatch-hover': 'var(--modo-ui-shadow-swatch-hover)',
    'modo-swatch-selected': 'var(--modo-ui-shadow-swatch-selected)',
  },
  dropShadow: {
    'modo-picker-cursor': 'var(--modo-ui-drop-shadow-picker-cursor)',
  },
}

/** The token utilities over `--modo-ui-*`, named `<utility>-modo-<token>`. */
function tokenUtilities(ns: string, v: (name: string) => string): Record<string, Record<string, string>> {
  return Object.fromEntries([
    // FF's type-scale roles (upstream `@utility text-display` …), riding the
    // text and leading tokens in tokens/typography.css; `-compact` is the
    // ladder's compact step.
    ...TYPE_ROLES.flatMap(role =>
      ['', '-compact'].map(step => [
        `text-${ns}${role}${step}`,
        { 'font-size': `var(${v(`text-${role}${step}`)})`, 'line-height': `var(${v(`leading-${role}`)})` },
      ]),
    ),
    // The Inter weight ladder: the weight as font-weight (a variable font maps it to wght, a static one
    // picks its face, and a later font-* wins), the step's optical size as font-variation-settings.
    ...WEIGHTS.map(weight => [
      `weight-${ns}${weight}`,
      {
        'font-weight': `var(${v(`font-weight-${weight}`)})`,
        'font-variation-settings': `var(${v(`weight-${weight}`)})`,
      },
    ]),
    // The motion tiers of tokens/motion.css as CSS durations and delays.
    ...TIERS.flatMap(tier =>
      ['', '-exit'].flatMap(step => {
        const duration = `var(${v(`duration-${tier}${step}`)})`
        return [
          [`duration-${ns}${tier}${step}`, { '--un-duration': duration, 'transition-duration': duration }],
          [`delay-${ns}${tier}${step}`, { 'transition-delay': duration }],
        ]
      }),
    ),
    ...RADII.map(radius => [`rounded-${ns}${radius}`, { 'border-radius': namedRadius(radius, v, ns === '') }]),
  ])
}

/** `rounded-modo-<step>` and `rounded-<side>-modo-<step>` (see the header). Not in the 3.x names: those were the host's own. */
const radiusUtilities = (v: (name: string) => string): Record<string, Record<string, string>> =>
  Object.fromEntries(
    radiusScale(v).flatMap(([key, value]) => [
      [`rounded-modo-${key}`, { 'border-radius': value }],
      ...Object.entries(SIDES).map(([side, corners]) => [
        `rounded-${side}-modo-${key}`,
        Object.fromEntries(corners.map(corner => [`border-${corner}-radius`, value])),
      ]),
    ]),
  )

/** The page roles, each with its leading and its tracking; the stacking layers; the tone scopes. modo-ui's names only. */
const pageUtilities: Record<string, Record<string, string>> = Object.fromEntries([
  ...PAGE_ROLES.map(role => [
    `text-modo-${role}`,
    {
      'font-size': `var(--modo-ui-text-${role})`,
      'line-height': `var(--modo-ui-leading-${role})`,
      'letter-spacing': `var(--modo-ui-tracking-${role})`,
    },
  ]),
  ...LAYERS.map(layer => [`z-modo-${layer}`, { 'z-index': `var(--modo-ui-layer-${layer})` }]),
  ...TONES.map(hue => [`tone-modo-${hue}`, { '--modo-ui-tone': `var(--modo-ui-badge-${hue})` }]),
])

export const utilities: Record<string, Record<string, string>> = {
  ...tokenUtilities('modo-', name => `--modo-ui-${name}`),
  ...radiusUtilities(name => `--modo-ui-${name}`),
  ...pageUtilities,
  // A label's box from cap height to baseline, so it centres in a fixed-height row.
  'text-trim': { 'text-box': 'trim-both cap alphabetic' },
}

const legacyVar = (value: string) => value.replaceAll('--modo-ui-', '--')
const unprefixed = <T>(record: Record<string, T>) =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [key.replace(/^modo-/, ''), value]))
const mapStrings = (tree: Tree): Tree =>
  typeof tree === 'string'
    ? legacyVar(tree)
    : Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, mapStrings(v)]))

/** The 3.x theme: the same tokens under their 3.x names, over the 3.x variables (compat.css). */
export const legacyTheme = {
  font: {
    sans: "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
    mono: "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace",
  },
  // Tone came after 3.x: it has no 3.x name, so compat never declares `--color-tone*` over an undeclared `--tone`.
  colors: mapStrings(Object.fromEntries(Object.entries(theme.colors.modo).filter(([key]) => key !== 'tone'))) as Record<
    string,
    Tree
  >,
  shadow: unprefixed(mapStrings(theme.shadow) as Record<string, string>),
  dropShadow: unprefixed(mapStrings(theme.dropShadow) as Record<string, string>),
}

/** The 3.x token utilities (`text-title`, `weight-medium`, `rounded-box` …), over the 3.x variables. */
export const legacyUtilities = tokenUtilities('', name => `--${name}`)

// In the published package this file is dist/preset.js beside the built
// components. A host's UnoCSS extracts their classes through
// `content: { inline: [modoUiContent] }` in its own config: the integrations
// read `content` from the user config only (never a preset's), and drop
// `filesystem` files their pipeline filter rejects, which has no `.js`. In the
// repo these dirs hold no .js, so the docs site scans the source itself.
const dist = dirname(fileURLToPath(import.meta.url))
export const COMPONENT_DIRS = ['shared', 'primitives', 'components', 'blocks']

export function modoUiContent(): string {
  return COMPONENT_DIRS.map(dir => join(dist, dir))
    .filter(dir => existsSync(dir))
    .flatMap(dir =>
      readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter(file => file.endsWith('.js'))
        .map(file => readFileSync(join(dir, file), 'utf8')),
    )
    .join('\n')
}

/**
 * `modo-dark:`, the variant the components are written with: inside a `.dark` ancestor, as upstream FF's
 * `@custom-variant dark (&:is(.dark *))`. Its own name, so the host's `dark:` (a media query, a `[data-theme]`) is
 * never redefined. tailwind.css declares it as `@custom-variant modo-dark`.
 */
export const MODO_DARK = 'modo-dark:'
const modoDark: Variant = matcher =>
  matcher.startsWith(MODO_DARK)
    ? { matcher: matcher.slice(MODO_DARK.length), selector: input => `${input}:is(.dark *)` }
    : undefined

export interface PresetModoUiOptions {
  /**
   * Also generate the 3.x names (`bg-accent`, `text-title`, `font-sans` …)
   * over the 3.x variables, which compat.css declares. For a host that keeps
   * writing them; a host with a theme of its own leaves it off.
   */
  compat?: boolean
}

export function presetModoUi({ compat = false }: PresetModoUiOptions = {}): Preset {
  if (!compat) return { name: '@justanarthur/modo-ui', theme, rules: Object.entries(utilities), variants: [modoDark] }
  return {
    name: '@justanarthur/modo-ui',
    theme: {
      ...theme,
      font: { ...theme.font, ...legacyTheme.font },
      colors: { ...theme.colors, ...legacyTheme.colors },
      shadow: { ...theme.shadow, ...legacyTheme.shadow },
      dropShadow: { ...theme.dropShadow, ...legacyTheme.dropShadow },
    },
    rules: [...Object.entries(utilities), ...Object.entries(legacyUtilities)],
    variants: [modoDark],
  }
}

export default presetModoUi
