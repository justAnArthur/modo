/*!
 * Local addition: the paper an agent's work is set on, for the agents kit's output fragments.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

/** The agent that made a piece of work. */
interface OutputAgent {
  /** Its name. */
  name: string
  /** Its face, small. */
  avatar?: ReactNode
}

interface OutputPaperProps {
  /** Who made it. */
  agent: OutputAgent
  /** When, such as "Mon 07:04". */
  time?: string
  /** Its title, set in the serif, as print. */
  title?: string
  /** Something at the end of the head row, such as a Draft chip. Takes the time's place. */
  aside?: ReactNode
  /** The work. */
  children?: ReactNode
  /** A line under it, such as a summary or the place it landed. */
  footer?: ReactNode
  /** Classes for the paper. */
  className?: string
}

/**
 * The paper an agent's work is set on: who made it and when, its title in the
 * serif voice, the work, and a line under it.
 *
 * White paper lifted off whatever field it lies on, so the work reads as a
 * thing the agent handed over. Every output fragment (a sheet, an inbox, a
 * mail) is set on one.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputPaper({ agent, time, title, aside, children, footer, className }: OutputPaperProps) {
  return (
    <div className={cn('rounded-modo-2xl bg-modo-surface-3 p-5 text-modo-foreground shadow-modo-surface-5', className)}>
      <p className="m-0 flex items-center gap-2.5 text-modo-body">
        {agent.avatar}
        <span className="weight-modo-semibold">{agent.name}</span>
        <span className="ml-auto text-modo-caption tabular-nums text-modo-muted-foreground">{aside ?? time}</span>
      </p>
      {title && <p className="m-0 mt-4 font-modo-serif text-modo-display">{title}</p>}
      {children && <div className="mt-3">{children}</div>}
      {footer && <p className="m-0 mt-3 text-modo-caption text-modo-muted-foreground">{footer}</p>}
    </div>
  )
}

export type { OutputAgent, OutputPaperProps }
export { OutputPaper }
