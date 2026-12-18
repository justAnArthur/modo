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

/** The full ID card, or a shorter one with the face beside the name, for a board of many. */
type BadgeSize = 'default' | 'compact'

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
  /** What the card hangs from: a punched `slot` in its header, the slot with the lanyard's `clip` in it, or `none` for a card that lies flat. Defaults to `"slot"`, and to `"none"` for a compact card. */
  lanyard?: Lanyard
  /** Called when the badge is pressed: open the agent. Without it the badge is not a button. */
  onSelect?: () => void
  /** Controls on the header's right, such as a menu: they stay their own buttons on a pressable badge. */
  actions?: ReactNode
  /** What the card ends on below the result, such as the parts it has or a deploy's progress. */
  footer?: ReactNode
  /** The agent this one runs inside: the card says so in its header and takes a dashed edge. */
  subagentOf?: string
  /** `compact` puts the face beside the name and drops the card's fixed proportions. Defaults to `"default"`. */
  size?: BadgeSize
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
  'relative flex flex-col rounded-modo-xl bg-linear-to-b from-modo-surface-4 to-modo-surface-2 text-left shadow-modo-surface-5'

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
    <span aria-hidden className={cn(CARD, 'aspect-[1.612/2.25]', className)}>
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
 * With `onSelect` the whole card presses as one button, named by the agent's
 * name and job and described by its team, status and result: it lifts on hover
 * and rings for the keyboard. `actions` (a menu on the header) and `footer`
 * (the parts it has, a deploy's progress) sit over that press as their own
 * controls, never a button inside a button.
 *
 * `subagentOf` marks an agent that runs inside another: its header names that
 * agent instead of the company, and a dashed edge in the team's ink rings it.
 * `size="compact"` sets the face beside the name, keeps the job and the result
 * to a line each and lets the card take its content's height, for a board with
 * many agents on it.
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
    lanyard,
    onSelect,
    actions,
    footer,
    subagentOf,
    size = 'default',
    className = 'w-58',
  }: AgentBadgeProps) {
    const id = useId()
    const compact = size === 'compact'
    // a compact header is too short for the slot over its text: a compact card lies flat unless told
    const hanger = lanyard ?? (compact ? 'none' : 'slot')
    // with its own controls on it, the press goes under them; the press then names the card, and
    // what it names is hidden from a screen reader once, not read again after it
    const overlay = Boolean(onSelect && (actions || footer))
    const named = overlay || undefined
    const face = avatar ?? (
      <Avatar shape="square" className={compact ? 'size-10' : 'size-16'}>
        <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
      </Avatar>
    )
    const photo = (
      <span
        aria-hidden={named}
        className={cn(
          'grid place-items-center overflow-hidden rounded-modo-xl bg-modo-tone-wash',
          compact ? 'size-12 shrink-0' : 'mx-3.5 mt-3.5 mb-2.5 size-24',
        )}
      >
        {face}
      </span>
    )
    const title = (
      <>
        <span
          id={`${id}-name`}
          aria-hidden={named}
          className={cn('text-modo-title weight-modo-bold text-modo-foreground', !compact && 'px-3.5')}
        >
          {name}
        </span>
        <span
          id={`${id}-job`}
          aria-hidden={named}
          title={compact ? job : undefined}
          className={cn('mt-0.5 text-modo-caption text-modo-muted-foreground', compact ? 'truncate' : 'px-3.5')}
        >
          {job}
        </span>
      </>
    )
    const body = (
      <>
        <Hanger lanyard={hanger} />
        <span
          className={cn(
            'flex items-end justify-between gap-2 rounded-t-modo-xl bg-modo-tone-field px-3.5 pb-2',
            compact ? 'h-10' : 'h-13',
          )}
        >
          <span
            aria-hidden={named}
            className={cn('text-modo-body weight-modo-semibold text-modo-foreground', compact && 'min-w-0 truncate')}
          >
            {subagentOf ? `Sub-agent of ${subagentOf}` : org}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {number && <span className="text-modo-caption tabular-nums text-modo-muted-foreground">{number}</span>}
            {actions && (
              <span className="pointer-events-auto relative z-modo-raised -my-1 -mr-1.5 flex items-center">
                {actions}
              </span>
            )}
          </span>
        </span>
        {compact ? (
          <span className="mx-3.5 mt-2.5 flex min-w-0 items-center gap-3">
            {photo}
            <span className="flex min-w-0 flex-col">{title}</span>
          </span>
        ) : (
          <>
            {photo}
            {title}
          </>
        )}
        <span
          id={`${id}-line`}
          aria-hidden={named}
          className={cn('flex items-center justify-between gap-2 px-3.5', compact ? 'mt-2.5' : 'mt-2')}
        >
          <span className="min-w-0 truncate text-modo-caption weight-modo-semibold text-modo-tone-ink">{team}</span>
          <StatusChip status={status} label={statusLabel} size="compact" />
        </span>
        <span
          id={`${id}-week`}
          aria-hidden={named}
          className={cn(
            'mx-2 flex rounded-modo-md bg-modo-tone-soft px-2',
            compact ? 'mt-2.5 min-w-0 items-baseline gap-1.5 py-1.5' : 'mt-auto flex-col gap-0.5 pt-2.5 pb-2.5',
            !footer && 'mb-2',
          )}
        >
          <span className="shrink-0 text-modo-caption text-modo-muted-foreground">{weekLabel}</span>
          <span className={cn('text-modo-caption text-modo-foreground', compact && 'min-w-0 truncate')}>{week}</span>
        </span>
        {footer && (
          <span
            data-controls
            className="relative z-modo-raised flex flex-col gap-2 px-3.5 pt-2 pb-2.5 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto"
          >
            {footer}
          </span>
        )}
      </>
    )
    const frame = cn(
      CARD,
      !compact && 'aspect-[1.612/2.25]',
      subagentOf && 'outline-dashed outline-[1.5px] outline-offset-2 outline-modo-tone-ink',
      TONE_CLASS[tone],
      className,
    )
    if (!onSelect)
      return (
        <article aria-labelledby={`${id}-name ${id}-job`} className={frame}>
          {body}
        </article>
      )
    if (!overlay)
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
    // the press covers the card under its own controls, so a menu in `actions` or a button in
    // `footer` is never a button inside a button; all but their own controls let a pointer
    // through to the press
    return (
      <article
        aria-labelledby={`${id}-name ${id}-job`}
        className={cn(
          frame,
          '[&>:not(button)]:pointer-events-none transition-[box-shadow] duration-modo-moderate has-[>button:hover]:shadow-modo-surface-7 has-[>button:focus-visible]:ring-1 has-[>button:focus-visible]:ring-modo-focus-ring',
        )}
      >
        <button
          type="button"
          aria-labelledby={`${id}-name ${id}-job`}
          aria-describedby={`${id}-line ${id}-week`}
          onClick={onSelect}
          className="absolute inset-0 cursor-pointer rounded-modo-xl outline-none"
        />
        {body}
      </article>
    )
  },
  { Skeleton: AgentBadgeSkeleton },
)

export default AgentBadge

export type { AgentBadgeProps, AgentBadgeSkeletonProps, BadgeSize, Lanyard }
export { AgentBadge }
