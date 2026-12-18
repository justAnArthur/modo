/*!
 * Local addition: a piece of work's history as the tracker and the repo recorded it, for the agents kit.
 */

'use client'

import Diff from '@justanarthur/modo-ui/components/data-display/diff'
import StatusDot from '@justanarthur/modo-ui/components/feedback/status-dot'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

interface LogEvent {
  /** A stable id. */
  id: string
  /** When. */
  time: string
  /** Who did it: an agent's or a person's name. */
  actor: string
  /** Their face, small. */
  avatar?: ReactNode
  /** What they did. */
  text: string
  /** A check that passed (`true`, in the success hue) or failed (`false`, in the error hue). */
  ok?: boolean
}

interface OutputLogProps {
  /** The events, oldest first. */
  events: LogEvent[]
  /** The change it ended in, as a unified diff. */
  patch?: string
  /** The changed file's path. */
  path?: string
  /** The words beside a check's glyph. Defaults to "Passed" and "Failed". */
  labels?: Partial<{ passed: string; failed: string }>
  /** Classes for the log. */
  className?: string
}

/**
 * One piece of work's week, as the tracker and the repo recorded it: who did
 * what and when, the checks it passed, and the change it ended in.
 *
 * Set on the dark side wherever it shows, as a terminal would be, with the
 * change in modo-ui's Diff. A check carries a glyph and a word, Passed in the
 * success hue or Failed in the error hue, so it never rests on colour alone.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputLog({ events, patch, path, labels, className }: OutputLogProps) {
  const words = { passed: 'Passed', failed: 'Failed', ...labels }
  return (
    <div
      className={cn(
        'dark grid gap-6 rounded-modo-3xl bg-modo-sunken p-5 text-modo-foreground shadow-modo-surface-5 md:p-7',
        className,
      )}
    >
      <ol className="m-0 grid list-none gap-3.5 p-0 text-modo-body">
        {events.map(event => (
          <li key={event.id} className="grid grid-cols-[5.5rem_auto_minmax(0,1fr)] items-center gap-3">
            <span className="text-modo-caption tabular-nums text-modo-muted-foreground">{event.time}</span>
            {event.avatar ?? <span />}
            <span className="min-w-0">
              <span className="weight-modo-semibold">{event.actor}</span>{' '}
              {event.ok !== undefined && (
                <span
                  className={cn(
                    'mr-1.5 inline-flex items-center gap-1 align-middle text-modo-caption weight-modo-semibold',
                    event.ok ? 'text-modo-status-success' : 'text-modo-status-error',
                  )}
                >
                  <StatusDot status={event.ok ? 'success' : 'error'} />
                  {event.ok ? words.passed : words.failed}
                </span>
              )}
              <span className="text-modo-muted-foreground">{event.text}</span>
            </span>
          </li>
        ))}
      </ol>
      {patch && <Diff patch={patch} path={path} lineNumbers={false} wrap />}
    </div>
  )
}

export type { LogEvent, OutputLogProps }
export { OutputLog }
