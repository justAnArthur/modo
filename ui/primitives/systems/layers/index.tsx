/*!
 * Local addition (not part of Fluid Functionalism): the stacking scale and the
 * placement every anchored overlay inside a region shares.
 */

'use client'

import { type ReactNode, useMemo } from 'react'
import { OverlayPlacementContext, type OverlayPlacementValue, useOverlayPlacement } from '../../../lib/overlay'

interface OverlayPlacementProps extends OverlayPlacementValue {
  /** The region: every menu, popover, select, picker and tooltip opened inside it keeps clear of what it names. */
  children: ReactNode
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
export default function OverlayPlacement({ collisionPadding, collisionBoundary, children }: OverlayPlacementProps) {
  const outer = useOverlayPlacement()
  const value = useMemo(
    () => ({
      collisionPadding: collisionPadding ?? outer.collisionPadding,
      collisionBoundary: collisionBoundary ?? outer.collisionBoundary,
    }),
    [collisionPadding, collisionBoundary, outer],
  )
  return <OverlayPlacementContext.Provider value={value}>{children}</OverlayPlacementContext.Provider>
}

export type { OverlayPlacementProps, OverlayPlacementValue }
export { OverlayPlacement, useOverlayPlacement }
