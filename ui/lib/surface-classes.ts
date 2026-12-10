/*!
 * Ported from Fluid Functionalism — `registry/default/lib/surface-classes.ts` at
 * github.com/mickadesign/fluid-functionalism@b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * (fluidfunctionalism.com). MIT License © 2026 Micka Touillaud — see
 * LICENSE.fluid-functionalism in this package.
 * Local changes: see PORTING.md.
 */

/**
 * Static lookup tables for surface tokens.
 *
 * Tailwind v4's static scanner only generates utility classes for literal
 * strings it sees in source. Template-literal class names like
 * `bg-surface-${level}` are invisible to the scanner, so the matching
 * utility never gets generated and the background renders transparent.
 *
 * Use these maps when picking a surface level at runtime:
 *
 *   <div className={surfaceClasses(level)} />
 *
 * Each entry below contains the literal class name, which is enough for
 * Tailwind to detect and emit the utility.
 */

export const SURFACE_BG: Record<number, string> = {
  1: 'bg-modo-surface-1',
  2: 'bg-modo-surface-2',
  3: 'bg-modo-surface-3',
  4: 'bg-modo-surface-4',
  5: 'bg-modo-surface-5',
  6: 'bg-modo-surface-6',
  7: 'bg-modo-surface-7',
  8: 'bg-modo-surface-8',
}

export const SURFACE_SHADOW: Record<number, string> = {
  1: 'shadow-modo-surface-1',
  2: 'shadow-modo-surface-2',
  3: 'shadow-modo-surface-3',
  4: 'shadow-modo-surface-4',
  5: 'shadow-modo-surface-5',
  6: 'shadow-modo-surface-6',
  7: 'shadow-modo-surface-7',
  8: 'shadow-modo-surface-8',
}

export function surfaceClasses(bgLevel: number, shadowLevel: number = bgLevel): string {
  // Round after clamping so a fractional level can't index out of the lookup
  // tables (which would render "undefined undefined").
  const bg = Math.round(Math.max(1, Math.min(8, bgLevel)))
  const shadow = Math.round(Math.max(1, Math.min(8, shadowLevel)))
  return `${SURFACE_BG[bg]} ${SURFACE_SHADOW[shadow]}`
}
