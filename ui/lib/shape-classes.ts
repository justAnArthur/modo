/*!
 * Ported from Fluid Functionalism — `registry/default/lib/shape-context.tsx` at
 * github.com/mickadesign/fluid-functionalism@b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * (fluidfunctionalism.com). MIT License © 2026 Micka Touillaud — see
 * LICENSE.fluid-functionalism in this package.
 * Local changes: see PORTING.md.
 */

type ShapeVariant = 'pill' | 'rounded'

interface ShapeClasses {
  /** The variant these classes belong to — handy for conditionals. */
  variant: ShapeVariant
  item: string
  bg: string
  focusRing: string
  mergedBg: string
  container: string
  button: string
  input: string
  // Numeric counterparts of `bg` / `mergedBg`, in px. Needed where individual
  // corners are animated (e.g. the selected-background merge/split animation),
  // which requires per-corner numeric border-radii rather than a class.
  bgRadius: number
  mergedRadius: number
}

const shapeMap: Record<ShapeVariant, ShapeClasses> = {
  pill: {
    variant: 'pill',
    item: 'rounded-modo-pill',
    bg: 'rounded-modo-pill',
    focusRing: 'rounded-modo-pill-focus-ring',
    mergedBg: 'rounded-modo-2xl',
    container: 'rounded-modo-3xl',
    button: 'rounded-modo-pill',
    input: 'rounded-modo-pill',
    bgRadius: 20,
    mergedRadius: 16,
  },
  rounded: {
    variant: 'rounded',
    // --modo-ui-radius-item / --modo-ui-radius-container, else the knob's lg / xl steps (8 / 12px)
    item: 'rounded-modo-item',
    bg: 'rounded-modo-item',
    focusRing: 'rounded-modo-focus-ring',
    mergedBg: 'rounded-modo-item',
    container: 'rounded-modo-container',
    button: 'rounded-modo-button',
    input: 'rounded-modo-control',
    bgRadius: 8,
    mergedRadius: 8,
  },
}

export type { ShapeClasses, ShapeVariant }
export { shapeMap }
