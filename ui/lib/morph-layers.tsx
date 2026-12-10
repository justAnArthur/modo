/*!
 * Local addition (not part of Fluid Functionalism): the one renderer behind
 * every morphing overlay, driven by `lib/use-morph.ts`. It goes inside the
 * Base UI popup, which stays transparent and at its final size:
 *
 * - shapes: while goo or morph runs, the growing surface, cut around the
 *   source so the source stays visible. For goo, an SVG goo filter melts it
 *   with a copy of the source into one shape with a liquid neck. The filter
 *   (blur, alpha threshold, composite on top) is beUI's gooey popover
 *   (github.com/starc007/ui-components `components/motion/popover.tsx` @
 *   de52f337e520e7ee37749b36eb1c32df86137bcb — MIT © 2026 Saurabh Chauhan,
 *   notice: LICENSE.beui), the same one Sileo's toast uses
 *   (github.com/hiaaryan/sileo `src/sileo.tsx` @
 *   9793f844349983e140cf33cebbb8f51626d41407 — MIT, notice: LICENSE.sileo).
 * - surface: the background and, above it, the shadow (so a dark scheme's
 *   inset highlight lands on top, as on one `Elevated` element). Two layers
 *   so the shadow can fade in while the goo neck is still attached.
 * - content: in normal flow at its final place, revealed by a clip from the
 *   same rect.
 */

'use client'

import type { ReactNode, Ref } from 'react'
import { MorphPartInOverlay } from './morph-part'
import { GOO_MATRIX, type Morph } from './use-morph'
import { cn } from './utils'

interface MorphSurfaceProps {
  /** The engine, from `useMorph`. */
  morph: Morph
  /** Background class of the surface: `SURFACE_BG[level]`, or `bg-modo-foreground` for an inverted tooltip. */
  bg?: string
  /** Shadow class (`SURFACE_SHADOW[level]`); leave out for a flat surface. */
  shadow?: string
  /** Radius class the surface rests at (the shape context's `container`, `bg`, …). */
  radius: string
  /** Classes for the content wrapper: padding, width. */
  className?: string
  /** The overlay's content. */
  children?: ReactNode
}

interface GooFilterProps {
  id: string
  /** Blur radius; leave out when `blurRef` sets it per morph. */
  blur?: number
  blurRef?: Ref<SVGFEGaussianBlurElement>
  /** Outlines the melted shape with the surface shadow's 1px ring (`--modo-ui-shadow-color`), so a surface the color of the page still shows its neck; the ref's `flood-opacity` fades it. */
  outlineRef?: Ref<SVGFEFloodElement>
}

/** The goo filter: blur, threshold the alpha back into solid shapes, then lay the crisp original on top. */
export function GooFilter({ id, blur, blurRef, outlineRef }: GooFilterProps) {
  return (
    <svg aria-hidden className="absolute size-0">
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur ref={blurRef} in="SourceGraphic" stdDeviation={blur} result="blur" />
        <feColorMatrix in="blur" mode="matrix" values={GOO_MATRIX} result="goo" />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" result="body" />
        {outlineRef && (
          <>
            <feMorphology in="goo" operator="dilate" radius={1} result="grown" />
            <feFlood ref={outlineRef} className="[flood-color:var(--modo-ui-shadow-color)]" />
            <feComposite in2="grown" operator="in" result="outline" />
            <feMerge>
              <feMergeNode in="outline" />
              <feMergeNode in="body" />
            </feMerge>
          </>
        )}
      </filter>
    </svg>
  )
}

export function MorphSurface({ morph, bg, shadow, radius, className, children }: MorphSurfaceProps) {
  const { refs, gooId, effect } = morph

  return (
    <>
      {effect === 'goo' && <GooFilter id={gooId} blurRef={refs.blur} outlineRef={refs.outline} />}
      {(effect === 'goo' || effect === 'morph') && (
        // The filter is the effect itself, not a visual value: it melts the shapes' own token background.
        <div
          ref={refs.shapes}
          aria-hidden
          className="pointer-events-none absolute hidden"
          style={effect === 'goo' ? { filter: `url(#${gooId})` } : undefined}
        >
          {effect === 'goo' && <div ref={refs.copy} className={cn('absolute', bg)} />}
          <div ref={refs.shape} className={cn('absolute', bg)} />
        </div>
      )}
      <div ref={refs.bg} aria-hidden className={cn('pointer-events-none absolute inset-0', bg, radius)} />
      {shadow && (
        <div ref={refs.shadow} aria-hidden className={cn('pointer-events-none absolute inset-0', shadow, radius)} />
      )}
      <div ref={refs.content} className={cn('relative', className)}>
        <MorphPartInOverlay.Provider value={true}>{children}</MorphPartInOverlay.Provider>
      </div>
    </>
  )
}
