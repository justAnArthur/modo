/*
 * Local addition: the docs' scroll region under a sticky header. A real app's header sits at the top of the
 * viewport, which is already the overlays' boundary; a demo frame is a region of its own, so it hands its box
 * to OverlayPlacement as the boundary.
 */

'use client'

import { type ReactNode, useState } from 'react'
import OverlayPlacement from './index'

export function StickyRegion({ title, children }: { title: string; children: ReactNode }) {
  const [region, setRegion] = useState<HTMLDivElement | null>(null)
  return (
    <div
      ref={setRegion}
      className="relative isolate h-72 w-full max-w-md overflow-auto rounded-modo-container bg-modo-sunken"
    >
      <header className="sticky top-0 z-modo-sticky flex h-12 items-center bg-modo-surface-3 px-4 shadow-modo-surface-2">
        <span className="text-modo-subtitle weight-modo-semibold text-modo-foreground">{title}</span>
      </header>
      <OverlayPlacement collisionPadding={{ top: 56 }} collisionBoundary={region ?? undefined}>
        {children}
      </OverlayPlacement>
    </div>
  )
}
