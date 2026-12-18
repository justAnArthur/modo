/*!
 * Local addition (not part of Fluid Functionalism): the stacking scale and the
 * placement every anchored overlay inside a region shares.
 */

'use client'

import { type ReactNode, type RefObject, useEffect, useMemo, useState } from 'react'
import {
  OverlayPlacementContext,
  type OverlayPlacementValue,
  type PlacementPadding,
  useOverlayPlacement,
} from '../../../lib/overlay'

interface OverlayPlacementProps extends OverlayPlacementValue {
  /** A sticky header at the top of the window (or a ref to it) the overlays keep clear of: its bottom edge in the viewport, plus `headerGap`, becomes the top padding (at least `collisionPadding`'s top), re-measured as it or the window resizes. For a header inside a scroll box, pass the box as `collisionBoundary` and its height as `collisionPadding` instead. */
  header?: HTMLElement | RefObject<HTMLElement | null> | null
  /** Space kept below `header`, in px. Defaults to `8`. */
  headerGap?: number
  /** The region: every menu, popover, select, picker and tooltip opened inside it keeps clear of what it names. */
  children: ReactNode
}

type Sides = { top: number; right: number; bottom: number; left: number }

const sides = (padding: PlacementPadding | undefined): Partial<Sides> =>
  typeof padding === 'number' ? { top: padding, right: padding, bottom: padding, left: padding } : (padding ?? {})

/** The header's bottom edge in the viewport, kept current as it or the window resizes. */
function useHeaderBottom(header: OverlayPlacementProps['header']) {
  const [bottom, setBottom] = useState<number | null>(null)
  useEffect(() => {
    const element = header && 'current' in header ? header.current : header
    if (!element) return setBottom(null)
    const measure = () => setBottom(Math.max(0, element.getBoundingClientRect().bottom))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      removeEventListener('resize', measure)
    }
  }, [header])
  return bottom
}

/**
 * Layers: one z-index per kind of thing that floats, so a menu, a dialog, a
 * toast, a tooltip and a sticky header never fight over who is on top.
 *
 * | Layer | `z-modo-*` | Value | What sits on it |
 * | --- | --- | --- | --- |
 * | raised | `z-modo-raised` | 10 | a part lifted inside its own component |
 * | sticky | `z-modo-sticky` | 20 | sticky headers, bars floating over their region |
 * | panel | `z-modo-panel` | 30 | docked panels and non-modal sheets in the app |
 * | overlay | `z-modo-overlay` | 50 | menus, popovers, selects, pickers, dialogs, sheets |
 * | toast | `z-modo-toast` | 60 | toasts |
 * | tooltip | `z-modo-tooltip` | 70 | tooltips |
 *
 * The rules:
 *
 * - **The app's root takes `isolate`.** Overlays portal to the body; isolated,
 *   nothing inside the app (a canvas library's 1000s, a stray `z-50`) can rise
 *   over them.
 * - **Inside the overlay layer, open order wins.** Base UI appends each portal
 *   as it opens, so the last one opened is on top: a select in a dialog, a
 *   dialog from a menu item. Nothing needs a number of its own.
 * - **A bar floats over its own region only.** A sticky header or a floating
 *   toolbar spans the area it belongs to, never a docked panel beside it: the
 *   panel's own header stays readable. A panel sits on `panel`, over `sticky`.
 * - **Overlays keep clear of sticky bars.** Wrap the region under a sticky
 *   header in `OverlayPlacement` with the header's height as `top`
 *   collision padding: a menu that would open under the header flips below its
 *   trigger or shifts down instead. A content's own `collisionPadding` /
 *   `collisionBoundary` wins.
 * - **Account and app menus open inward.** A trigger in a corner opens on
 *   `side="bottom"` with `align="end"` (top right) or `"start"` (top left), so
 *   the panel grows into the page, not across the neighbouring region.
 *
 * Base UI's positioners already flip and shift a panel to stay inside its
 * collision boundary (`collisionAvoidance`); `OverlayPlacement` only tells
 * them where that boundary's usable edge is.
 *
 * @example {@include ./examples.mdx}
 */
export default function OverlayPlacement({
  collisionPadding,
  collisionBoundary,
  header,
  headerGap = 8,
  children,
}: OverlayPlacementProps) {
  const outer = useOverlayPlacement()
  const headerBottom = useHeaderBottom(header)
  const value = useMemo(() => {
    const own = sides(collisionPadding)
    const merged: Partial<Sides> = { ...sides(outer.collisionPadding), ...own }
    if (headerBottom !== null) merged.top = Math.max(own.top ?? 0, headerBottom + headerGap)
    return {
      collisionPadding: Object.keys(merged).length ? merged : undefined,
      collisionBoundary: collisionBoundary ?? outer.collisionBoundary,
    }
  }, [collisionPadding, collisionBoundary, outer, headerBottom, headerGap])
  return <OverlayPlacementContext.Provider value={value}>{children}</OverlayPlacementContext.Provider>
}

export type { OverlayPlacementProps, OverlayPlacementValue }
export { OverlayPlacement, useOverlayPlacement }
