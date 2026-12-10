/*!
 * Local addition: a track's or an album's artists, each a link to their page,
 * for the music kit.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ArtistRef } from '../../../lib/types'

interface CreditsProps {
  /** The credited artists, in order. */
  artists: ArtistRef[]
  /** Called when an artist with a page is pressed; without it, the names are plain text. */
  onOpenArtist?: (artist: ArtistRef) => void
  /** Classes for the run of names, such as its color. */
  className?: string
}

/**
 * Credited artists inline, joined as the format does (`Ada, Bo & Cy`), each
 * one with a page a link to it.
 *
 * It is text that sits in a line: it takes the line's type and color, and a
 * link underlines on hover and rings for the keyboard. An artist the
 * provider gives no page for (no `id`) stays plain text.
 *
 * @example {@include ./examples.mdx}
 */
export default function Credits({ artists, onOpenArtist, className }: CreditsProps) {
  return (
    <span className={className}>
      {artists.map((artist, i) => (
        <span key={artist.id ?? artist.name}>
          {i > 0 && (i === artists.length - 1 ? ' & ' : ', ')}
          {artist.id && onOpenArtist ? (
            <button
              type="button"
              onClick={() => onOpenArtist(artist)}
              className={cn(
                'rounded-modo-glyph underline decoration-transparent underline-offset-4 outline-none',
                'transition-[text-decoration-color] duration-modo-fast hover:decoration-current',
                'focus-visible:ring-1 focus-visible:ring-modo-focus-ring',
              )}
            >
              {artist.name}
            </button>
          ) : (
            artist.name
          )}
        </span>
      ))}
    </span>
  )
}

export type { CreditsProps }
export { Credits }
