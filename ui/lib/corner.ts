// ---------------------------------------------------------------------------
// A corner class's radius in pixels, for the shapes drawn in JS (the merge-
// split selection, the accordion's morph) that pair with a class-drawn corner.
// The corners follow `--modo-ui-radius` (tokens/radius.css), so the pixels are
// read where the shape sits instead of being written down.
// ---------------------------------------------------------------------------

'use client'

import { type RefObject, useState } from 'react'
import { useIsoLayoutEffect } from './use-iso-layout-effect'

/**
 * The radius `className` gives an element inside `anchor` (the body by
 * default, where the popups portal), or `null` without a DOM. A hidden probe,
 * added and removed in one go, so nothing paints.
 */
function cornerPx(className: string, anchor: Element | null): number | null {
  if (!anchor) return null
  const probe = document.createElement('span')
  probe.className = className
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:0'
  anchor.appendChild(probe)
  const px = Number.parseFloat(getComputedStyle(probe).borderTopLeftRadius)
  probe.remove()
  return Number.isFinite(px) ? px : null
}

/** `cornerPx` as state: `fallback` (the default token's pixels) on the server and until the first layout. */
function useCornerPx(className: string, fallback: number, anchor?: RefObject<Element | null>): number {
  const [px, setPx] = useState(fallback)
  useIsoLayoutEffect(() => {
    setPx(cornerPx(className, anchor ? anchor.current : document.body) ?? fallback)
  }, [className, fallback, anchor])
  return px
}

export { cornerPx, useCornerPx }
