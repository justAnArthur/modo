#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/*
 * modo-ui 3 → 4: the tokens moved under their own names, so a host's theme
 * and modo-ui's no longer share any. Every global custom property modo-ui
 * declared (`--accent`, `--text-title`, `--font-sans` …) is `--modo-ui-*`,
 * and every utility over them carries `modo-` (`bg-accent` → `bg-modo-accent`,
 * `text-title` → `text-modo-title`, `font-mono` → `font-modo-mono`).
 *
 * `migrate(text)` rewrites one file's text; the CLI walks the paths it is
 * given. A host that keeps the 3.x names instead imports `compat.css`
 * (see guides/04-upgrading-to-4.mdx).
 *
 *   npx modo-ui-codemod-v4 src app      (or bunx, pnpm exec)
 *   node node_modules/@justanarthur/modo-ui/dist/codemod/v4.js src app
 */

/** The 3.x global custom properties, without their `--`. test/codemod-v4.test.ts holds them to the shipped CSS. */
export const LEGACY_VARS = [
  'accent',
  'accent-foreground',
  'accent-hover',
  'active',
  'background',
  'badge-amber',
  'badge-blue',
  'badge-cyan',
  'badge-emerald',
  'badge-fuchsia',
  'badge-gray',
  'badge-green',
  'badge-indigo',
  'badge-lime',
  'badge-orange',
  'badge-pink',
  'badge-purple',
  'badge-red',
  'badge-rose',
  'badge-teal',
  'badge-violet',
  'badge-yellow',
  'border',
  'brand',
  'brand-hover',
  'btn-bg',
  'card',
  'card-foreground',
  'checker-a',
  'checker-b',
  'composer-edge-drop',
  'composer-edge-focus',
  'control-border',
  'destructive',
  'destructive-light',
  'destructive-strong',
  'destructive-wash',
  'destructive-wash-active',
  'destructive-wash-hover',
  'dm-drop',
  'dm-hi-base',
  'dm-hi-high',
  'dm-hi-mid',
  'dm-hi-peak',
  'dm-ring-base',
  'dm-ring-high',
  'dm-ring-mid',
  'drop-shadow-picker-cursor',
  'duration-fast',
  'duration-fast-exit',
  'duration-goo',
  'duration-goo-exit',
  'duration-loop',
  'duration-moderate',
  'duration-moderate-exit',
  'duration-slow',
  'duration-slow-exit',
  'focus-ring',
  'font-mono',
  'font-sans',
  'font-weight-bold',
  'font-weight-medium',
  'font-weight-normal',
  'font-weight-semibold',
  'foreground',
  'group-actions-pad',
  'hover',
  'icon-size',
  'ink',
  'input',
  'leading-body',
  'leading-caption',
  'leading-display',
  'leading-micro',
  'leading-subtitle',
  'leading-title',
  'muted',
  'muted-foreground',
  'overlay',
  'picker-edge',
  'picker-ring',
  'picker-thumb-border',
  'primary',
  'primary-active',
  'primary-foreground',
  'primary-hover',
  'radius',
  'radius-box',
  'radius-focus-ring',
  'radius-glyph',
  'radius-pill',
  'radius-pill-focus-ring',
  'radius-pill-shell',
  'radius-shell',
  'rail-fade-end',
  'rail-fade-start',
  'ring',
  'row-gutter',
  'row-gutter-hover',
  'scrim',
  'scroll-divider-inset',
  'scroll-divider-size',
  'scroll-fade-size',
  'selected',
  'sf-end',
  'sf-scroller',
  'sf-start',
  'shadow-1',
  'shadow-2',
  'shadow-2-inset',
  'shadow-3',
  'shadow-3-inset',
  'shadow-4',
  'shadow-5',
  'shadow-6',
  'shadow-7',
  'shadow-8',
  'shadow-button-ghost',
  'shadow-button-outline',
  'shadow-button-outline-pressed',
  'shadow-button-primary',
  'shadow-color',
  'shadow-dark-1',
  'shadow-dark-2',
  'shadow-dark-3',
  'shadow-dark-4',
  'shadow-dark-5',
  'shadow-dark-6',
  'shadow-dark-7',
  'shadow-dark-8',
  'shadow-light-1',
  'shadow-light-2',
  'shadow-light-2-inset',
  'shadow-light-3',
  'shadow-light-3-inset',
  'shadow-light-4',
  'shadow-light-5',
  'shadow-light-6',
  'shadow-light-7',
  'shadow-light-8',
  'shadow-picker-cursor',
  'shadow-picker-thumb',
  'shadow-swatch',
  'shadow-swatch-hover',
  'shadow-swatch-selected',
  'shadow-thumb',
  'sidebar-width',
  'sidebar-width-mobile',
  'skeleton',
  'skeleton-pulse-low',
  'space-1',
  'space-2',
  'space-3',
  'space-4',
  'space-5',
  'space-6',
  'status-action',
  'status-error',
  'status-info',
  'status-loading',
  'status-success',
  'status-warning',
  'success-strong',
  'success-wash',
  'success-wash-active',
  'success-wash-hover',
  'sunken',
  'surface-1',
  'surface-2',
  'surface-3',
  'surface-4',
  'surface-5',
  'surface-6',
  'surface-7',
  'surface-8',
  'swatch-edge',
  'swatch-edge-hover',
  'syntax-class',
  'syntax-comment',
  'syntax-entity',
  'syntax-identifier',
  'syntax-jsx',
  'syntax-keyword',
  'syntax-property',
  'syntax-sign',
  'syntax-string',
  'text-body',
  'text-body-compact',
  'text-caption',
  'text-caption-compact',
  'text-display',
  'text-display-compact',
  'text-micro',
  'text-micro-compact',
  'text-subtitle',
  'text-subtitle-compact',
  'text-title',
  'text-title-compact',
  'thumb',
  'weight-bold',
  'weight-medium',
  'weight-normal',
  'weight-semibold',
] as const

export const VAR_PREFIX = '--modo-ui-'

/** The 3.x theme colors, as `bg-<name>`, `text-<name>`, `border-<name>` … */
export const LEGACY_COLORS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'accent-hover',
  'brand',
  'brand-hover',
  'primary',
  'primary-hover',
  'primary-active',
  'primary-foreground',
  'focus-ring',
  'overlay',
  'selected',
  'sunken',
  'ink',
  'thumb',
  'picker-edge',
  'picker-ring',
  'control',
  'scrim',
  'skeleton',
  'status-success',
  'status-loading',
  'status-error',
  'status-warning',
  'status-info',
  'status-action',
  'border',
  'ring',
  'input',
  'destructive',
  'destructive-light',
  'destructive-strong',
  'destructive-wash',
  'destructive-wash-hover',
  'destructive-wash-active',
  'success-strong',
  'success-wash',
  'success-wash-hover',
  'success-wash-active',
  'hover',
  'active',
  'syntax-keyword',
  'syntax-string',
  'syntax-class',
  'syntax-entity',
  'syntax-property',
  'syntax-comment',
  'syntax-identifier',
  'syntax-jsx',
  'syntax-sign',
  'surface-1',
  'surface-2',
  'surface-3',
  'surface-4',
  'surface-5',
  'surface-6',
  'surface-7',
  'surface-8',
] as const

/** The 3.x `shadow-<name>` and `drop-shadow-<name>` values. */
export const LEGACY_SHADOWS = [
  'surface-1',
  'surface-2',
  'surface-3',
  'surface-4',
  'surface-5',
  'surface-6',
  'surface-7',
  'surface-8',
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
] as const
export const LEGACY_DROP_SHADOWS = ['picker-cursor'] as const

/**
 * The 3.x token utilities: `text-<role>[-compact]`, `weight-*`, `duration-*` / `delay-*`, `rounded-*`. `font-sans` and
 * `font-mono` are left as written: they are Tailwind's own utilities too, and in an app they are the app's fonts.
 * modo-ui's are `font-modo-sans` / `font-modo-mono`.
 */
export const LEGACY_UTILITIES: Record<string, readonly string[]> = {
  text: ['display', 'title', 'subtitle', 'body', 'caption', 'micro'].flatMap(r => [r, `${r}-compact`]),
  weight: ['normal', 'medium', 'semibold', 'bold'],
  duration: ['fast', 'moderate', 'slow'].flatMap(t => [t, `${t}-exit`]),
  delay: ['fast', 'moderate', 'slow'].flatMap(t => [t, `${t}-exit`]),
  rounded: ['box', 'glyph', 'pill', 'focus-ring', 'pill-focus-ring', 'shell', 'pill-shell'],
}

/** The helper classes base.css draws, which 4.0 names `modo-*` (`scroll-fade` → `modo-scroll-fade`). */
export const LEGACY_HELPERS = ['scroll-fade-x', 'scroll-fade', 'scroll-divider', 'scrollbar-hide'] as const

const COLOR_UTILITIES = [
  'bg',
  'text',
  'border',
  'border-x',
  'border-y',
  'border-t',
  'border-r',
  'border-b',
  'border-l',
  'border-s',
  'border-e',
  'divide',
  'outline',
  'ring-offset',
  'ring',
  'inset-ring',
  'fill',
  'stroke',
  'decoration',
  'caret',
  'accent',
  'placeholder',
  'from',
  'via',
  'to',
  'shadow',
  'inset-shadow',
]

// Longest first, so `accent-foreground` is never read as `accent` plus a tail.
const alternation = (names: readonly string[]) =>
  [...names]
    .sort((a, b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')

// A class or a var stands alone: not inside a longer name (`--x-accent`, `my-bg-accent`).
const VAR = new RegExp(`(?<![\\w-])--(${alternation(LEGACY_VARS)})(?![\\w-])`, 'g')
const UTILITY = new RegExp(
  [
    `(${alternation(COLOR_UTILITIES)})-(${alternation(LEGACY_COLORS)})`,
    `(shadow)-(${alternation(LEGACY_SHADOWS)})`,
    `(drop-shadow)-(${alternation(LEGACY_DROP_SHADOWS)})`,
    ...Object.entries(LEGACY_UTILITIES).map(([utility, values]) => `(${utility})-(${alternation(values)})`),
  ]
    .map(pattern => `(?<![\\w-])${pattern}(?![\\w-])`)
    .join('|'),
  'g',
)

const COLOR_NAMES = new Set<string>(LEGACY_COLORS)
// A class name: not inside a longer name, a path (`./scroll-fade`) or a variable (`--modo-ui-scroll-fade-size`).
// A theme switcher's cross-fade class, only where it is one: a classList call or a CSS selector (the word is common).
const TRANSITIONING = /(classList\.(?:add|remove|toggle|contains)\(\s*['"`]|\.)transitioning(?![\w-])/g
const HELPER = new RegExp(`(?<![\\w/-])(${alternation(LEGACY_HELPERS)})(?![\\w-])`, 'g')

function migrateNames(text: string): string {
  return text
    .replace(HELPER, (_, name: string) => `modo-${name}`)
    .replace(TRANSITIONING, '$1modo-transitioning')
    .replace(VAR, (_, name: string) => `${VAR_PREFIX}${name}`)
    .replace(UTILITY, (match: string, ...groups: unknown[]) => {
      const [utility, value] = groups.filter((g): g is string => typeof g === 'string')
      // `accent-foreground` is a colour's name (an object key, a token), not the `accent` utility.
      if (!utility || !value || COLOR_NAMES.has(match)) return match
      return `${utility}-modo-${value}`
    })
}

/**
 * The variables an app's own Tailwind theme declares (`@theme { --font-sans: …; --radius-lg: … }`) are the app's,
 * even where modo-ui 3 used the same name: their names stay, their values are migrated.
 */
function migrateThemeBlock(block: string): string {
  return block.replace(
    /(^|[{;\s])(--[\w-]+)(\s*:)([^;}]*)/g,
    (_, head: string, name: string, colon: string, value: string) => `${head}${name}${colon}${migrateNames(value)}`,
  )
}

/** One file's text with the 3.x token names moved to their 4.0 names. Idempotent. */
export function migrate(text: string): string {
  let out = ''
  let from = 0
  for (const start of [...text.matchAll(/@theme\b[^{;]*\{/g)].map(m => m.index!)) {
    if (start < from) continue
    let depth = 0
    let end = text.indexOf('{', start)
    for (; end < text.length; end++) {
      if (text[end] === '{') depth++
      else if (text[end] === '}' && --depth === 0) break
    }
    out += migrateNames(text.slice(from, start)) + migrateThemeBlock(text.slice(start, end + 1))
    from = end + 1
  }
  return out + migrateNames(text.slice(from))
}

const EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.mdx',
  '.md',
  '.html',
  '.vue',
  '.svelte',
  '.astro',
])
const SKIP = new Set(['node_modules', 'dist', '.git', '.next', '.turbo', 'build', 'coverage'])

function walk(path: string, out: string[]): string[] {
  if (statSync(path).isFile()) {
    if (EXTENSIONS.has(extname(path))) out.push(path)
    return out
  }
  for (const entry of readdirSync(path)) if (!SKIP.has(entry)) walk(join(path, entry), out)
  return out
}

function main(paths: string[]) {
  if (paths.length === 0) throw new Error('usage: modo-ui-codemod-v4 <path> [path …]')
  let changed = 0
  for (const file of paths.flatMap(path => walk(path, []))) {
    const before = readFileSync(file, 'utf8')
    const after = migrate(before)
    if (after === before) continue
    writeFileSync(file, after)
    changed++
    console.log(`migrated ${file}`)
  }
  console.log(`modo-ui v4 codemod: ${changed} file(s) changed`)
}

/**
 * Whether this module is the script being run. Bun and pnpm link the package into node_modules and npm links the bin,
 * so the path it was run by and this module's path are compared as real paths. Node runs `node …/codemod/v4` as
 * `v4.js` but keeps the path as typed, so a path that is not on disk is tried with this module's extension; one that
 * is not there either is not this module.
 */
export function isMain(argv1: string | undefined, moduleUrl: string): boolean {
  if (argv1 === undefined) return false
  const module = fileURLToPath(moduleUrl)
  const script = [argv1, argv1 + extname(module)].find(path => existsSync(path))
  return script !== undefined && realpathSync(script) === realpathSync(module)
}

if (isMain(process.argv[1], import.meta.url)) main(process.argv.slice(2))
