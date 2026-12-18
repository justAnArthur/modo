/*!
 * Local addition: an agent's ID badge, for the agents kit's hero, team pages and the canvas.
 */

'use client'

import Avatar from '@justanarthur/modo-ui/components/data-display/avatar'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import type { ReactNode } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { AgentStatus, Tone } from '../../../lib/types'
import StatusChip from '../../status/status-chip'

interface AgentBadgeProps {
  /** The agent's face: a glow avatar, an image, anything square. Without one, its initials. */
  avatar?: ReactNode
  /** The agent's name. */
  name: string
  /** What it does, in a few words: its job title. */
  job: string
  /** The team it is on. */
  team: string
  /** The team's hue: the photo's ground, the result's field and the team's dot. */
  tone: Tone
  /** What it is doing now. */
  status: AgentStatus
  /** The status in the badge's voice, such as "On shift". Defaults to the status's own word. */
  statusLabel?: string
  /** This week's result, one line. */
  week: ReactNode
  /** The label over the result. Defaults to `"This week"`. */
  weekLabel?: string
  /** The company printed on the badge. Defaults to `"acme"`. */
  org?: string
  /** The staff number printed beside it, such as AC-0141. */
  number?: string
  /** Called when the badge is pressed: open the agent. Without it the badge is not a button. */
  onSelect?: () => void
  /** Classes for the badge, such as its width. Defaults to `'w-58'`. */
  className?: string
}

interface AgentBadgeSkeletonProps {
  /** Classes for the placeholder, such as its width. Defaults to `'w-58'`. */
  className?: string
}

const initials = (name: string) =>
  name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)

function Body({
  avatar,
  name,
  job,
  team,
  status,
  statusLabel,
  week,
  weekLabel = 'This week',
  org = 'acme',
  number,
}: AgentBadgeProps) {
  return (
    <>
      <span aria-hidden className="mx-auto h-2 w-11 rounded-full bg-modo-sunken" />
      <span className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-modo-body weight-modo-semibold text-modo-foreground">{org}</span>
        {number && <span className="text-modo-caption tabular-nums text-modo-muted-foreground">{number}</span>}
      </span>
      <span className="mt-3 grid size-24 place-items-center rounded-modo-xl bg-modo-tone-wash">
        {avatar ?? (
          <Avatar shape="square" className="size-16">
            <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
          </Avatar>
        )}
      </span>
      <span className="mt-3 text-modo-title weight-modo-semibold text-modo-foreground">{name}</span>
      <span className="text-modo-caption text-modo-muted-foreground">{job}</span>
      <span className="mt-2 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-modo-caption weight-modo-semibold text-modo-tone-ink">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-modo-tone" />
          <span className="truncate">{team}</span>
        </span>
        <StatusChip status={status} label={statusLabel} size="compact" />
      </span>
      <span className="mt-3 flex flex-col gap-0.5 rounded-modo-lg bg-modo-tone-soft px-2.5 py-2">
        <span className="text-modo-caption text-modo-muted-foreground">{weekLabel}</span>
        <span className="text-modo-caption text-modo-foreground">{week}</span>
      </span>
    </>
  )
}

/** A badge still loading: the slot, the photo and three lines. */
function AgentBadgeSkeleton({ className = 'w-58' }: AgentBadgeSkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn('flex flex-col rounded-modo-2xl bg-modo-surface-3 p-3.5 shadow-modo-surface-3', className)}
    >
      <Skeleton className="mx-auto h-2 w-11 rounded-full" />
      <Skeleton className="mt-3 h-4 w-1/3 rounded-full" />
      <Skeleton className="mt-3 size-24 rounded-modo-xl" />
      <Skeleton className="mt-3 h-5 w-3/4 rounded-full" />
      <Skeleton className="mt-2 h-4 w-1/2 rounded-full" />
      <Skeleton className="mt-3 h-14 w-full rounded-modo-lg" />
    </span>
  )
}

/**
 * An agent as an employee badge: its face as the photo, its name and job,
 * its team, what it is doing now and this week's result.
 *
 * The badge is printed paper on the page, a slot punched at the top. The
 * team's hue is the photo's ground, a dot before the team's name and the soft
 * field behind the result; there is no coloured band. The avatar comes in as a
 * slot, so the kit draws no faces of its own; without one the badge shows the
 * agent's initials.
 *
 * With `onSelect` the whole badge is one button: it lifts on hover and rings
 * for the keyboard.
 *
 * Statics:
 * - `AgentBadge.Skeleton` — a badge still loading.
 *
 * @example {@include ./examples.mdx}
 */
const AgentBadge = Object.assign(
  function AgentBadge(props: AgentBadgeProps) {
    const { name, job, tone, onSelect, className = 'w-58' } = props
    const frame = cn(
      'flex flex-col rounded-modo-2xl bg-modo-surface-3 p-3.5 text-left shadow-modo-surface-3',
      TONE_CLASS[tone],
      className,
    )
    if (!onSelect)
      return (
        <article aria-label={`${name}, ${job}`} className={frame}>
          <Body {...props} />
        </article>
      )
    return (
      <button
        type="button"
        aria-label={`${name}, ${job}`}
        onClick={onSelect}
        className={cn(
          frame,
          'cursor-pointer outline-none transition-[box-shadow] duration-modo-moderate hover:shadow-modo-surface-5 focus-visible:ring-1 focus-visible:ring-modo-focus-ring',
        )}
      >
        <Body {...props} />
      </button>
    )
  },
  { Skeleton: AgentBadgeSkeleton },
)

export default AgentBadge

export type { AgentBadgeProps, AgentBadgeSkeletonProps }
export { AgentBadge }
