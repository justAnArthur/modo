import type { ConfigExtension } from 'cn/config'

const TYPE_ROLES = ['display', 'title', 'subtitle', 'body', 'caption', 'micro']
const TIERS = ['fast', 'fast-exit', 'moderate', 'moderate-exit', 'slow', 'slow-exit']

/**
 * modo's class groups on top of tailwind-merge's defaults, compiled into
 * `./tables.js` by `bun run gen:cn`.
 *
 * The type-scale role utilities (see /docs/sizes) are font sizes, but
 * tailwind-merge can't know that for custom classes — by default anything
 * text-<word> it doesn't recognize is treated as a text *color*, so
 * cn("text-body", "text-muted-foreground") would silently drop the size.
 */
export const cnConfig = {
  extend: {
    classGroups: {
      'font-size': [{ text: TYPE_ROLES.flatMap(role => [role, `${role}-compact`]) }],
      'font-variation': [{ weight: ['normal', 'medium', 'semibold', 'bold'] }],
      duration: [{ duration: TIERS }],
      delay: [{ delay: TIERS }],
      rounded: [{ rounded: ['box', 'glyph', 'shell', 'pill-shell'] }],
      'text-box': ['text-trim'],
    },
  },
} satisfies ConfigExtension
