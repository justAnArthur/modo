import type { ConfigExtension } from 'cn/config'

const TYPE_ROLES = ['display', 'title', 'subtitle', 'body', 'caption', 'micro']
// A page's roles (preset.ts PAGE_ROLES): modo-ui's names only, with no compact step.
const PAGE_ROLES = ['lead', 'headline', 'hero'].map(role => `modo-${role}`)
// The stacking scale (preset.ts LAYERS), so `cn('z-modo-overlay', 'z-modo-tooltip')` keeps the last.
const LAYERS = ['raised', 'sticky', 'panel', 'overlay', 'toast', 'tooltip'].map(layer => `modo-${layer}`)
const WEIGHTS = ['normal', 'medium', 'semibold', 'bold']
const TIERS = ['fast', 'fast-exit', 'moderate', 'moderate-exit', 'slow', 'slow-exit']
const RADII = ['box', 'glyph', 'pill', 'focus-ring', 'pill-focus-ring', 'shell', 'pill-shell']
// The shadow theme keys (preset.ts `shadow`): sizes, so `shadow-modo-button-primary shadow-black/10` keeps both.
const SHADOWS = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(step => `surface-${step}`),
  'thumb',
  'button-ghost',
  'button-primary',
  'button-outline',
  'button-outline-pressed',
  'picker-thumb',
  'picker-cursor',
  'swatch',
  'swatch-hover',
  'swatch-selected',
]
// The corner scale over --modo-ui-radius and the button, control, item and container corners (preset.ts): modo-ui's
// own names only, the 3.x ones were the host's.
const SCALE = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'button', 'control', 'item', 'container'].map(
  step => `modo-${step}`,
)
const SIDES = ['t', 'r', 'b', 'l', 's', 'e']

// Each value under its 4.0 name (`text-modo-body`) and its 3.x name
// (`text-body`), which compat.css hosts still write.
const both = (values: string[]) => values.flatMap(value => [`modo-${value}`, value])

/**
 * modo's class groups on top of tailwind-merge's defaults, compiled into
 * `./tables.js` by `bun run gen:cn`. Exported (`@justanarthur/modo-ui/lib/cn/config`)
 * for a package with utilities of its own to compile its `cn` from the same
 * groups, `mergeConfigs(defaultConfig(), cnConfig, own)`.
 *
 * The type-scale role utilities (see /docs/sizes) are font sizes, but
 * tailwind-merge can't know that for custom classes — by default anything
 * text-<word> it doesn't recognize is treated as a text *color*, so
 * cn("text-modo-body", "text-modo-muted-foreground") would silently drop the size.
 */
export const cnConfig = {
  extend: {
    classGroups: {
      'font-size': [{ text: [...both(TYPE_ROLES.flatMap(role => [role, `${role}-compact`])), ...PAGE_ROLES] }],
      'z-index': [{ z: LAYERS }],
      'font-family': [{ font: ['modo-sans', 'modo-mono', 'modo-serif'] }],
      // weight-modo-* sets font-weight (and Inter's optical size), so it and font-* override each other.
      'font-weight': [{ weight: both(WEIGHTS) }],
      duration: [{ duration: both(TIERS) }],
      delay: [{ delay: both(TIERS) }],
      rounded: [{ rounded: [...both(RADII), ...SCALE] }],
      ...Object.fromEntries(SIDES.map(side => [`rounded-${side}`, [{ [`rounded-${side}`]: SCALE }]])),
      shadow: [{ shadow: both(SHADOWS) }],
      'drop-shadow': [{ 'drop-shadow': both(['picker-cursor']) }],
      'text-box': ['text-trim'],
    },
  },
} satisfies ConfigExtension
