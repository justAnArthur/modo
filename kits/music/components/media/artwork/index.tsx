/*!
 * Local addition: a track's, album's, playlist's or artist's picture for the
 * music kit.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import { Music } from 'lucide-react'

type ArtworkShape = 'square' | 'circle'

interface ArtworkProps {
  /** The picture's URL; without one, the placeholder. */
  src?: string
  /** What the picture shows, for screen readers. Defaults to `''` (decorative: the title beside it names it). */
  alt?: string
  /** `circle` for an artist's portrait. Defaults to `'square'`. */
  shape?: ArtworkShape
  /** Classes for the tile: its size (`size-12`, `w-full`) and, for a square, its radius. */
  className?: string
}

/**
 * The picture of a track, album, playlist or artist, shown as the provider
 * gave it.
 *
 * Nothing is ever drawn over it: no play button, no badge, no gradient, no
 * crop beyond its square or circle. Controls sit beside the artwork, never on
 * it, so the same tile serves a provider whose guidelines ask for unaltered
 * artwork. Without a `src` it shows a muted tile with a note, and it keeps its
 * square while the image loads. Size it with `className`; a square's radius
 * defaults to `rounded-modo-box`.
 *
 * @example {@include ./examples.mdx}
 */
export default function Artwork({ src, alt = '', shape = 'square', className }: ArtworkProps) {
  return (
    <span
      className={cn(
        'relative block aspect-square shrink-0 overflow-hidden bg-modo-muted',
        shape === 'circle' ? 'rounded-full' : 'rounded-modo-box',
        className,
      )}
    >
      {src ? (
        <img src={src} alt={alt} loading="lazy" decoding="async" className="size-full object-cover" />
      ) : (
        <span aria-hidden className="flex size-full items-center justify-center text-modo-muted-foreground">
          <Music className="size-2/5 max-h-12 max-w-12" strokeWidth={1.5} />
        </span>
      )}
    </span>
  )
}

export type { ArtworkProps, ArtworkShape }
export { Artwork }
