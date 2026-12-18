/*!
 * Local addition: a part an agent is assembled from, a channel, a connection, a tool, a memory or a schedule, for the
 * agents kit's catalogue.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import type { ReactNode } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { Tone } from '../../../lib/types'

/** Where a part comes from: the framework itself, a registry, or an extension package. */
type PartOrigin = 'built-in' | 'registry' | 'extension'

interface PartCardBaseProps {
  /** The part's name, as the catalogue shows it. */
  name: string
  /** What the agent gains from it, one sentence. */
  what: string
  /** Where it lives: a module's folder, a registry item's name or an extension's package. Set in mono. */
  path: string
  /** Where it comes from. */
  origin: PartOrigin
  /** Its mark, small, drawn in `currentColor`: a brand's logo or a glyph. */
  mark?: ReactNode
  /** Its kind of work's hue: the dot before its origin. Defaults to `"gray"`. */
  tone?: Tone
  /** The words for each origin. Defaults to "Built in", "In the registry" and "Extension". */
  labels?: Partial<Record<PartOrigin, string>>
  /** Classes for the card. */
  className?: string
}

/** How the card is pressed: a link with `href`, a button with `onSelect`, or neither, never both. */
type PartCardPress =
  | { /** Where the card goes: the card becomes a link. */ href: string; onSelect?: never }
  | { href?: never /** Called when the card is pressed: the card becomes a button. */; onSelect: () => void }
  | { href?: never; onSelect?: never }

type PartCardProps = PartCardBaseProps & PartCardPress

interface PartCardGridProps {
  /** The cards. */
  children?: ReactNode
  /** Classes for the grid. */
  className?: string
}

const LABELS: Record<PartOrigin, string> = {
  'built-in': 'Built in',
  registry: 'In the registry',
  extension: 'Extension',
}

const PRESS =
  'cursor-pointer outline-none transition-[background-color] duration-modo-moderate hover:bg-modo-surface-5 focus-visible:ring-1 focus-visible:ring-modo-focus-ring'

/** The parts' grid: columns of at least 280px, close together, one column on a phone. */
function PartCardGrid({ children, className }: PartCardGridProps) {
  return (
    <ul
      className={cn(
        'm-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]',
        className,
      )}
    >
      {children}
    </ul>
  )
}

/** A part still loading: its name, its line and its path. */
function PartCardSkeleton({ className }: { className?: string }) {
  return (
    <li aria-hidden className={cn('grid gap-2 rounded-modo-2xl bg-modo-surface-3 px-4 py-3.5', className)}>
      <Skeleton className="h-5 w-1/2 rounded-full" />
      <Skeleton className="h-4 w-full rounded-full" />
      <Skeleton className="h-4 w-1/3 rounded-full" />
    </li>
  )
}

/**
 * One part of the catalogue an agent is assembled from: its mark and name, where it comes from, what the agent
 * gains, and where it lives in the repo or the registry.
 *
 * A part is not an agent, so it has no face: its mark sits small beside its name, in the text's ink, and the card
 * reads as a row of facts rather than a tile with an icon on top. Its origin is a word with a dot in its kind of
 * work's hue, its path is set in mono and wraps rather than being cut. With `href` the card is a link, with `onSelect` a button (never both); either way it
 * lightens on hover and rings for the keyboard. Lay several out with `PartCard.Grid`.
 *
 * Statics:
 * - `PartCard.Grid`: the parts' grid (a `ul`).
 * - `PartCard.Skeleton`: a part still loading.
 *
 * @example {@include ./examples.mdx}
 */
const PartCard = Object.assign(
  function PartCard({
    name,
    what,
    path,
    origin,
    mark,
    tone = 'gray',
    href,
    onSelect,
    labels,
    className,
  }: PartCardProps) {
    const words = { ...LABELS, ...labels }
    const body = (
      <>
        <span className="flex min-w-0 items-start gap-2.5">
          {mark && <span className="inline-flex h-6 shrink-0 items-center text-modo-foreground">{mark}</span>}
          <span className="min-w-0 text-modo-subtitle weight-modo-semibold text-modo-foreground">{name}</span>
          <span className="ml-auto flex h-6 shrink-0 items-center gap-1.5 text-modo-caption text-modo-tone-ink">
            <span aria-hidden className="size-2 rounded-full bg-modo-tone" />
            {words[origin]}
          </span>
        </span>
        <span className="text-modo-body text-modo-foreground">{what}</span>
        <span className="font-modo-mono text-modo-caption text-modo-muted-foreground [overflow-wrap:anywhere]">
          {path}
        </span>
      </>
    )
    const inner = 'grid h-full gap-1 rounded-modo-2xl px-4 py-3.5 text-left no-underline text-inherit'
    return (
      <li className={cn('rounded-modo-2xl bg-modo-surface-3', TONE_CLASS[tone], className)}>
        {href ? (
          <a href={href} className={cn(inner, PRESS)}>
            {body}
          </a>
        ) : onSelect ? (
          <button type="button" onClick={onSelect} className={cn(inner, 'w-full', PRESS)}>
            {body}
          </button>
        ) : (
          <div className={inner}>{body}</div>
        )}
      </li>
    )
  },
  { Grid: PartCardGrid, Skeleton: PartCardSkeleton },
)

export default PartCard

export type { PartCardGridProps, PartCardProps, PartOrigin }
export { PartCard }
