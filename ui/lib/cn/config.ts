import type { ConfigExtension } from 'cn/config'

const TYPE_ROLES = ['display', 'title', 'subtitle', 'body', 'caption', 'micro']
const WEIGHTS = ['normal', 'medium', 'semibold', 'bold']
const TIERS = ['fast', 'fast-exit', 'moderate', 'moderate-exit', 'slow', 'slow-exit']
const RADII = ['box', 'glyph', 'shell', 'pill-shell']
// The corner scale over --modo-ui-radius (preset.ts): modo-ui's own names only, the 3.x ones were the host's.
const SCALE = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'button', 'control'].map(step => `modo-${step}`)
const SIDES = ['t', 'r', 'b', 'l', 's', 'e']

// Each value under its 4.0 name (`text-modo-body`) and its 3.x name
// (`text-body`), which compat.css hosts still write.
const both = (values: string[]) => values.flatMap(value => [`modo-${value}`, value])

/**
 * modo's class groups on top of tailwind-merge's defaults, compiled into
 * `./tables.js` by `bun run gen:cn`.
 *
 * The type-scale role utilities (see /docs/sizes) are font sizes, but
 * tailwind-merge can't know that for custom classes — by default anything
 * text-<word> it doesn't recognize is treated as a text *color*, so
 * cn("text-modo-body", "text-modo-muted-foreground") would silently drop the size.
 */
export const cnConfig = {
  extend: {
    classGroups: {
      'font-size': [{ text: both(TYPE_ROLES.flatMap(role => [role, `${role}-compact`])) }],
      'font-variation': [{ weight: both(WEIGHTS) }],
      duration: [{ duration: both(TIERS) }],
      delay: [{ delay: both(TIERS) }],
      rounded: [{ rounded: [...both(RADII), ...SCALE] }],
      ...Object.fromEntries(SIDES.map(side => [`rounded-${side}`, [{ [`rounded-${side}`]: SCALE }]])),
      'text-box': ['text-trim'],
    },
  },
} satisfies ConfigExtension
