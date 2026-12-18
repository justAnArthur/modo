/*!
 * Local addition: a catalogue listing, a team or a single agent, for the agents kit's catalogue.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import { Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { Tone } from '../../../lib/types'

interface ListingCardBase {
  /** The listing's name. */
  name: string
  /** What it ships, one sentence. */
  result: string
  /** The trade it is made for, such as "Sales, any business". */
  trade: string
  /** The faces: one avatar, or the team's in a row. */
  faces: ReactNode
  /** The tools it uses, as small marks. */
  tools?: ReactNode
  /** Its kind of work's hue: the card's tint, the dot before its kind. */
  tone: Tone
  /** Twice as wide and a wash of its hue: a lead team. Defaults to `false`. */
  featured?: boolean
  /** Where the card goes: the card becomes a link. */
  href?: string
  /** Called when the card is pressed, when it is not a link. */
  onSelect?: () => void
  /** The words for its kind. Defaults to "Team of 3: …" and "Single agent". */
  labels?: Partial<ListingCardLabels>
  /** Classes for the card. */
  className?: string
}

/** A team, with its members, or one agent. */
type ListingKind =
  | {
      /** A ready team. */
      kind: 'team'
      /** Its members' names, after "Team of N". */
      members: string[]
    }
  | {
      /** A single agent. */
      kind: 'agent'
      members?: never
    }

type ListingCardProps = ListingCardBase & ListingKind

/** The words a listing writes for its kind. */
interface ListingCardLabels {
  /** A team's line, from its members. */
  team: (members: string[]) => string
  /** A single agent's line. */
  agent: string
}

const LABELS: ListingCardLabels = {
  team: members => `Team of ${members.length}: ${members.join(', ')}`,
  agent: 'Single agent',
}

interface ListingCardCreateProps {
  /** The card's title. Defaults to `"Build your own"`. */
  title?: string
  /** One sentence under it. */
  description: string
  /** Where it goes. */
  href: string
  /** Classes for the card. */
  className?: string
}

interface ListingCardGridProps {
  /** The cards. */
  children?: ReactNode
  /** Classes for the grid. */
  className?: string
}

const PRESS =
  'cursor-pointer outline-none transition-[box-shadow] duration-modo-moderate hover:shadow-modo-surface-4 focus-visible:ring-1 focus-visible:ring-modo-focus-ring'

/** A card still loading: the face, the name and two lines. */
function ListingCardSkeleton({ className }: { className?: string }) {
  return (
    <li aria-hidden className={cn('flex flex-col gap-2 rounded-modo-3xl bg-modo-surface-3 p-5', className)}>
      <Skeleton className="size-14 rounded-modo-xl" />
      <Skeleton className="mt-2 h-5 w-2/3 rounded-full" />
      <Skeleton className="h-4 w-1/3 rounded-full" />
      <Skeleton className="h-4 w-full rounded-full" />
    </li>
  )
}

/** The card that starts a listing of your own, on the forest. */
function ListingCardCreate({ title = 'Build your own', description, href, className }: ListingCardCreateProps) {
  return (
    <li className={cn('dark rounded-modo-3xl bg-modo-surface-4 text-modo-foreground', className)}>
      <a
        href={href}
        className={cn(
          'flex h-full min-h-56 flex-col justify-center gap-2 rounded-modo-3xl p-5 no-underline text-inherit',
          PRESS,
        )}
      >
        <span aria-hidden className="grid size-11 place-items-center rounded-full bg-modo-brand text-modo-background">
          <Plus size={22} strokeWidth={2} />
        </span>
        <span className="mt-2 text-modo-title weight-modo-semibold">{title}</span>
        <span className="text-modo-body text-modo-muted-foreground">{description}</span>
      </a>
    </li>
  )
}

/** The catalogue's grid: columns of at least 250px, a featured card across two, one column on a phone. */
function ListingCardGrid({ children, className }: ListingCardGridProps) {
  return (
    <ul
      className={cn(
        'm-0 grid list-none grid-flow-dense grid-cols-1 gap-3 p-0 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] sm:gap-4',
        className,
      )}
    >
      {children}
    </ul>
  )
}

/**
 * One catalogue listing: a ready team or a single agent, with its faces, what
 * it ships, the trade it is for and the tools it uses.
 *
 * A team's card takes a soft tint of its kind of work's hue, a featured team
 * spans two columns on a wash of it, and a single agent sits on white paper.
 * The hue shows in the tint and in the dot before "Team of 3", never as a
 * stripe along the top. With `href` the card is a link, with `onSelect` a
 * button; either way it lifts on hover and rings for the keyboard.
 *
 * Statics:
 * - `ListingCard.Grid` — the catalogue's grid (a `ul`).
 * - `ListingCard.Create` — the card that starts a listing of your own.
 * - `ListingCard.Skeleton` — a card still loading.
 *
 * @example {@include ./examples.mdx}
 */
const ListingCard = Object.assign(
  function ListingCard({
    name,
    result,
    trade,
    faces,
    tools,
    tone,
    featured = false,
    href,
    onSelect,
    labels,
    className,
    ...listing
  }: ListingCardProps) {
    const words = { ...LABELS, ...labels }
    const team = listing.kind === 'team'
    const label = listing.kind === 'team' ? words.team(listing.members) : words.agent
    const body = (
      <>
        <span className="mb-2 flex items-end">{faces}</span>
        <span
          className={cn(
            'weight-modo-semibold text-modo-foreground',
            featured ? 'text-modo-display' : 'text-modo-title',
          )}
        >
          {name}
        </span>
        <span className="flex items-center gap-1.5 text-modo-caption text-modo-tone-ink">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-modo-tone" />
          {label}
        </span>
        <span className="text-modo-body text-modo-foreground">{result}</span>
        <span className="mt-auto flex flex-col gap-2 pt-2 text-modo-caption text-modo-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>{trade}</span>
          {tools && <span className="flex gap-2 text-modo-foreground">{tools}</span>}
        </span>
      </>
    )
    const inner = 'flex h-full flex-col gap-1.5 rounded-modo-3xl p-5 text-left no-underline text-inherit'
    return (
      <li
        className={cn(
          'rounded-modo-3xl',
          TONE_CLASS[tone],
          featured ? 'col-span-full bg-modo-tone-wash sm:col-span-2' : team ? 'bg-modo-tone-soft' : 'bg-modo-surface-3',
          className,
        )}
      >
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
  { Grid: ListingCardGrid, Create: ListingCardCreate, Skeleton: ListingCardSkeleton },
)

export default ListingCard

export type { ListingCardCreateProps, ListingCardGridProps, ListingCardLabels, ListingCardProps }
export { ListingCard }
