/*!
 * Local addition: an agent's ID badge, the card the landing page hangs from lanyards and the canvas shows.
 */

'use client'

import Avatar from '@justanarthur/modo-ui/components/data-display/avatar'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import Skeleton from '@justanarthur/modo-ui/primitives/content/skeleton'
import { type ReactNode, useId } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { AgentStatus, Tone } from '../../../lib/types'
import StatusChip from '../../status/status-chip'

type Lanyard = 'clip' | 'slot' | 'none'

interface AgentBadgeProps {
  /** The agent's face: just-ai-avatar's glow avatar, or any square picture. Without one, its initials. */
  avatar?: ReactNode
  /** The agent's name. */
  name: string
  /** What it does: its job title. */
  job: string
  /** The team it is on, in the team's ink. */
  team: string
  /** The team's hue: the card's header, the photo's ground, the result's panel and the team's name. */
  tone: Tone
  /** What it is doing now. */
  status: AgentStatus
  /** The status in the badge's voice, such as "On shift". Defaults to the status's own word. */
  statusLabel?: string
  /** This week's result, one line. */
  week: ReactNode
  /** The label over the result. Defaults to `"This week"`. */
  weekLabel?: string
  /** The company printed in the header. */
  org: string
  /** The staff number printed beside it, such as AC-0140. */
  number?: string
  /** What the card hangs from: a punched `slot` in its header, the slot with the lanyard's `clip` in it, or `none` for a card that lies flat. Defaults to `"slot"`. */
  lanyard?: Lanyard
  /** Called when the badge is pressed: open the agent. Without it the badge is not a button. */
  onSelect?: () => void
  /** Classes for the card, such as its width. Defaults to `'w-58'`. */
  className?: string
}

interface AgentBadgeSkeletonProps {
  /** What the card hangs from. Defaults to `"slot"`. */
  lanyard?: Lanyard
  /** Classes for the placeholder, such as its width. Defaults to `'w-58'`. */
  className?: string
}

const initials = (name: string) =>
  name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)

const CARD =
  'relative flex aspect-[1.612/2.25] flex-col rounded-modo-xl bg-linear-to-b from-modo-surface-4 to-modo-surface-2 text-left shadow-modo-surface-5'

/** The lanyard's clip above the card and the slot punched through its header. */
function Hanger({ lanyard }: { lanyard: Lanyard }) {
  return (
    <>
      {lanyard === 'clip' && (
        <span
          aria-hidden
          className="absolute -top-3.5 left-1/2 z-modo-raised h-5.5 w-7.5 -translate-x-1/2 rounded-modo-sm border-3 border-modo-control bg-modo-accent"
        />
      )}
      {lanyard !== 'none' && (
        <span
          aria-hidden
          className="absolute top-2.5 left-1/2 h-2.5 w-11 -translate-x-1/2 rounded-full bg-modo-background"
        />
      )}
    </>
  )
}

/** A badge still loading: the same card, its header, photo and lines as placeholders. */
function AgentBadgeSkeleton({ lanyard = 'slot', className = 'w-58' }: AgentBadgeSkeletonProps) {
  return (
    <span aria-hidden className={cn(CARD, className)}>
      <span className="relative h-13 rounded-t-modo-xl bg-modo-muted">
        <Hanger lanyard={lanyard} />
      </span>
      <Skeleton className="mx-3.5 mt-3.5 size-24 rounded-modo-xl" />
      <Skeleton className="mx-3.5 mt-3 h-5 w-3/4 rounded-full" />
      <Skeleton className="mx-3.5 mt-2 h-4 w-1/2 rounded-full" />
      <Skeleton className="mx-2 mt-auto mb-2 h-14 rounded-modo-md" />
    </span>
  )
}

/**
 * An agent as an employee ID card, cut to the proportions of a card on a
 * lanyard: the company and the staff number in a header of the team's colour,
 * the face in a photo tile, the name, the job, the team beside its status,
 * and this week's result in an inset panel at the foot.
 *
 * The card is paper with a faint gradient and a soft drop, as it would hang
 * off the page. The header is the card's one band of colour: it is the printed
 * part of an ID card, not an accent stripe. `lanyard` punches the slot the
 * strap goes through (`slot`), adds the clip in it (`clip`), or leaves a card
 * that lies flat (`none`). The avatar comes in as a slot; just-ai-avatar's
 * glow avatars are what it is drawn for. Without one the photo shows initials.
 *
 * With `onSelect` the whole card is one button, named by the agent's name and
 * job and described by its team, status and result: it lifts on hover and
 * rings for the keyboard.
 *
 * Statics:
 * - `AgentBadge.Skeleton` — a badge still loading.
 *
 * @example {@include ./examples.mdx}
 */
const AgentBadge = Object.assign(
  function AgentBadge({
    avatar,
    name,
    job,
    team,
    tone,
    status,
    statusLabel,
    week,
    weekLabel = 'This week',
    org,
    number,
    lanyard = 'slot',
    onSelect,
    className = 'w-58',
  }: AgentBadgeProps) {
    const id = useId()
    const body = (
      <>
        <Hanger lanyard={lanyard} />
        <span className="flex h-13 items-end justify-between gap-2 rounded-t-modo-xl bg-modo-tone-field px-3.5 pb-2">
          <span className="text-modo-body weight-modo-semibold text-modo-foreground">{org}</span>
          {number && <span className="text-modo-caption tabular-nums text-modo-muted-foreground">{number}</span>}
        </span>
        <span className="mx-3.5 mt-3.5 mb-2.5 grid size-24 place-items-center overflow-hidden rounded-modo-xl bg-modo-tone-wash">
          {avatar ?? (
            <Avatar shape="square" className="size-16">
              <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
            </Avatar>
          )}
        </span>
        <span id={`${id}-name`} className="px-3.5 text-modo-title weight-modo-bold text-modo-foreground">
          {name}
        </span>
        <span id={`${id}-job`} className="mt-0.5 px-3.5 text-modo-caption text-modo-muted-foreground">
          {job}
        </span>
        <span id={`${id}-line`} className="mt-2 flex items-center justify-between gap-2 px-3.5">
          <span className="min-w-0 truncate text-modo-caption weight-modo-semibold text-modo-tone-ink">{team}</span>
          <StatusChip status={status} label={statusLabel} size="compact" />
        </span>
        <span
          id={`${id}-week`}
          className="mx-2 mt-auto mb-2 flex flex-col gap-0.5 rounded-modo-md bg-modo-tone-soft px-2 pt-2.5 pb-2.5"
        >
          <span className="text-modo-caption text-modo-muted-foreground">{weekLabel}</span>
          <span className="text-modo-caption text-modo-foreground">{week}</span>
        </span>
      </>
    )
    const frame = cn(CARD, TONE_CLASS[tone], className)
    if (!onSelect)
      return (
        <article aria-labelledby={`${id}-name ${id}-job`} className={frame}>
          {body}
        </article>
      )
    return (
      <button
        type="button"
        aria-labelledby={`${id}-name ${id}-job`}
        aria-describedby={`${id}-line ${id}-week`}
        onClick={onSelect}
        className={cn(
          frame,
          'cursor-pointer outline-none transition-[box-shadow] duration-modo-moderate hover:shadow-modo-surface-7 focus-visible:ring-1 focus-visible:ring-modo-focus-ring',
        )}
      >
        {body}
      </button>
    )
  },
  { Skeleton: AgentBadgeSkeleton },
)

export default AgentBadge

export type { AgentBadgeProps, AgentBadgeSkeletonProps, Lanyard }
export { AgentBadge }
