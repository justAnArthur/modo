import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createGenerator } from 'unocss'
import { LEGACY_VARS } from '../codemod/v4'
import { COMPONENT_DIRS, DERIVED_RADII, legacyTheme, legacyUtilities, theme, utilities } from '../preset'
import config from '../uno.config'

// The package's stylesheets, after bunup has written dist/. Two ways in:
// - styles.css: everything prebuilt, the utilities included.
// - base.css (plus tailwind.css or the UnoCSS preset): tokens and base styles
//   only, so the host's own Tailwind or UnoCSS generates the utilities from
//   the scanned dist/*.js, once, beside its own.
// Every name in them is modo-ui's own (`--modo-ui-*`, `bg-modo-*`). compat.css
// and tailwind-compat.css add the 3.x names back for a host that keeps them.

type Tree = string | { [key: string]: Tree }

const ROOT = join(import.meta.dirname, '..')
const DIST = join(ROOT, 'dist')

const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const glob = (pattern: string) => globSync(pattern, { cwd: ROOT }).sort()

// @import must lead the file, ahead of any layer block.
const IMPORT = /^@import [^;]+;\n/gm
const imports = new Set<string>()
const hoist = (css: string) => {
  for (const [line] of css.matchAll(IMPORT)) imports.add(line)
  return css.replace(IMPORT, '')
}

// The variables a host on tokens.css (with its own Uno or Tailwind) needs: the five groups, plus the systems that
// keep theirs beside their primitive (the surface ladder, the stacking layers), so no utility reads an undefined one.
const SYSTEM_TOKENS = ['primitives/systems/surface/surface.css', 'primitives/systems/layers/layers.css']
const tokens = [...glob('tokens/*.css'), ...SYSTEM_TOKENS].map(read).join('\n')
const itemCss = glob('{primitives,components,blocks}/**/*.css').filter(file => !SYSTEM_TOKENS.includes(file))
const base = [tokens, ...['base.css', ...itemCss].map(read)].map(hoist).join('\n')
const head = [...imports].join('')

const uno = await createGenerator(config)
const code = glob(`dist/{${COMPONENT_DIRS.join(',')}}/**/*.js`)
  .map(read)
  .join('\n')
// Every corner utility ships, used by a component or not: a host on the prebuilt stylesheet writes them in its own
// markup (`rounded-modo-lg`, `rounded-t-modo-xl`), and a release must not drop one when the components stop drawing it.
const corners = Object.keys(utilities).filter(name => /^rounded-([trblse]-)?modo-/.test(name))
// So do the layers, the tone scopes and their mixes, the page roles and the serif: a host writes them on its own
// sticky bars, panels and pages.
const pageKit = [
  ...Object.keys(utilities).filter(name => /^(z-modo-|tone-modo-|text-modo-(lead|headline|hero)$)/.test(name)),
  ...['', '-soft', '-wash', '-field'].map(mix => `bg-modo-tone${mix}`),
  'text-modo-tone-ink',
  'font-modo-serif',
  // The numbers the overlays drew before the layers (5.2 and earlier), which hosts were told to override with: kept
  // for all of 5.x.
  'z-50',
  'z-[60]',
]
const { css: generated } = await uno.generate(`${code}\n${[...corners, ...pageKit].join(' ')}`)

function themeVars(source: { colors: Tree; shadow: Tree; dropShadow: Tree; font?: Tree }) {
  const vars: string[] = []
  const flatten = (prefix: string, value: Tree) => {
    if (typeof value === 'string') {
      vars.push(`  ${prefix}: ${value};`)
      return
    }
    for (const [key, inner] of Object.entries(value)) flatten(key === 'DEFAULT' ? prefix : `${prefix}-${key}`, inner)
  }
  if (source.font) flatten('--font', source.font)
  flatten('--color', source.colors)
  flatten('--shadow', source.shadow)
  flatten('--drop-shadow', source.dropShadow)
  return vars.join('\n')
}

function tailwindUtility([name, decls]: [string, Record<string, string>]) {
  // wind4's --un-duration is Tailwind's --tw-duration
  const body = Object.entries(decls).map(([prop, value]) => `  ${prop.replace(/^--un-/, '--tw-')}: ${value};`)
  return `@utility ${name} {\n${body.join('\n')}\n}`
}

const tailwind = [
  '/* @justanarthur/modo-ui for Tailwind CSS v4: import after `@import "tailwindcss"`. */',
  '@import "./base.css";',
  ...COMPONENT_DIRS.map(dir => `@source "./${dir}";`),
  // The components are written against a `.dark` ancestor, as upstream FF, under a variant of their own: the host's
  // `dark:` stays the host's.
  '@custom-variant modo-dark (&:is(.dark *));',
  // inline: a token is read where it is used, never re-emitted under its own name.
  `@theme inline {\n${themeVars(theme)}\n}`,
  ...Object.entries(utilities).map(tailwindUtility),
  '',
].join('\n\n')

// ── compat.css: the 3.x variables ──
// Every global block of base.css, its variables under their 3.x names (with
// their 3.x values), and each `--modo-ui-*` pointing at its 3.x name, on the
// same selector, wrapper and layer, so it wins over base.css's own in the
// same cascade position. A host that re-points `--primary` then reaches the
// components as it did in 3.x. The docs element roles come along, as 3.x set
// them globally.

const ROOTISH =
  /^(:root|\.light|\.dark|:where\(\s*:root\s*,\s*\.light\s*,\s*\.dark\s*\)|:root:not\(\.light\)|\.light\.light|\.dark\.dark)$/
const legacyName = (value: string) => value.replaceAll('--modo-ui-', '--')

const LEGACY = new Set<string>(LEGACY_VARS)

function legacyBlocks(css: string): string[] {
  const out: string[] = []
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let i = 0
  while (i < src.length) {
    const open = src.indexOf('{', i)
    if (open === -1) break
    const prelude = src
      .slice(i, open)
      .replace(/^[\s\S]*[;}]/, '')
      .trim()
    let depth = 1
    let close = open + 1
    for (; depth > 0; close++) {
      if (src[close] === '{') depth++
      else if (src[close] === '}') depth--
    }
    const body = src.slice(open + 1, close - 1)
    i = close
    if (/^@(layer|media)\b/.test(prelude)) {
      const inner = legacyBlocks(body)
      if (inner.length) out.push(`${prelude} {\n${inner.join('\n').replace(/^/gm, '  ')}\n}`)
      continue
    }
    const selectors = prelude.split(/,(?![^(]*\))/).map(selector => selector.trim())
    if (!selectors.every(selector => ROOTISH.test(selector))) continue
    // Only the names 3.x had: a token born under its modo-ui name (`--modo-ui-tone`) gets no generic twin.
    const decls = [...body.matchAll(/(--modo-ui-[\w-]+)\s*:\s*([^;]+);?/g)]
      .filter(([, name]) => LEGACY.has(name!.slice('--modo-ui-'.length)))
      .flatMap(([, name, value]) => [
        `  ${legacyName(name!)}: ${legacyName(value!.trim())};`,
        `  ${name}: var(${legacyName(name!)});`,
      ])
    if (decls.length) out.push(`${selectors.join(',\n')} {\n${decls.join('\n')}\n}`)
  }
  return out
}

/**
 * The helper classes hosts were documented to write (`scroll-fade`, `scrollbar-hide`, a theme switcher's
 * `transitioning`), kept under their 3.x names.
 */
const LEGACY_HELPERS = ['scroll-fade', 'scroll-fade-x', 'scrollbar-hide', 'transitioning']
const HELPER = new RegExp(`\\.modo-(${LEGACY_HELPERS.join('|')})(?![\\w-])`, 'g')
/** The same pattern without `g`, so `.test` keeps no position from one selector to the next. */
const NAMES_HELPER = new RegExp(HELPER.source)

/** Every rule of `css` that names a helper, under the helper's 3.x name, inside the same at-rules. */
function legacyHelperRules(css: string): string[] {
  const out: string[] = []
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let i = 0
  while (i < src.length) {
    const open = src.indexOf('{', i)
    if (open === -1) break
    const prelude = src
      .slice(i, open)
      .replace(/^[\s\S]*[;}]/, '')
      .trim()
    let depth = 1
    let close = open + 1
    for (; depth > 0; close++) {
      if (src[close] === '{') depth++
      else if (src[close] === '}') depth--
    }
    const body = src.slice(open + 1, close - 1)
    i = close
    if (/^@(layer|media|supports)\b/.test(prelude)) {
      const inner = legacyHelperRules(body)
      if (inner.length) out.push(`${prelude} {\n${inner.join('\n').replace(/^/gm, '  ')}\n}`)
    } else if (!prelude.startsWith('@') && NAMES_HELPER.test(prelude)) {
      const selectors = prelude.split(/,(?![^(]*\))/).filter(selector => NAMES_HELPER.test(selector))
      out.push(`${selectors.map(selector => selector.trim().replace(HELPER, '.$1')).join(',\n')} {${body}}`)
    }
  }
  return out
}

const compat = [
  '/* @justanarthur/modo-ui 3.x names: the variables (`--accent`, `--text-title`, `--font-sans` …), each `--modo-ui-*` pointing at its 3.x name. Import after base.css (or tailwind.css, or styles.css). Generated by scripts/build-css.ts. */',
  ...legacyBlocks(base),
  // The corners derived from --modo-ui-radius are left unset (tokens/radius.css), so their 3.x names are not
  // declared either: a host that sets `--radius-box` reaches the components, and unset, each corner follows the knob.
  `@layer theme {\n  :root {\n${Object.keys(DERIVED_RADII)
    .map(name => `    --modo-ui-radius-${name}: var(--radius-${name});`)
    .join('\n')}\n  }\n}`,
  legacyName(read('docs/theme/elements.css')),
  '/* The helper classes under their 3.x names (base.css draws them as `.modo-scroll-fade`, `.modo-scrollbar-hide` …). */',
  ...legacyHelperRules(base),
].join('\n\n')

const tailwindCompat = [
  '/* @justanarthur/modo-ui 3.x names for Tailwind CSS v4 (`bg-accent`, `text-title`, `shadow-surface-1` …), over compat.css: import after tailwind.css. */',
  '@import "./compat.css";',
  // 3.x redefined the host's `dark:` as a `.dark` ancestor; a 3.x host keeps it.
  '@custom-variant dark (&:is(.dark *));',
  // No fonts: 3.x left `font-sans` / `font-mono` to the host's Tailwind, over compat.css's `--font-*`.
  `@theme inline {\n${themeVars({ ...legacyTheme, font: undefined })}\n}`,
  ...Object.entries(legacyUtilities).map(tailwindUtility),
  '',
].join('\n\n')

const write = (name: string, css: string) => writeFileSync(join(DIST, name), css)
write('tokens.css', tokens)
write('base.css', head + base)
write('styles.css', `${head}${generated}\n${base}`)
write('tailwind.css', tailwind)
write('compat.css', `${compat}\n`)
write('tailwind-compat.css', tailwindCompat)
