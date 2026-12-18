/*!
 * Local addition: a customer's mail, the agent's reply and what came of it, for the agents kit.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

interface MailMessage {
  /** A stable id. */
  id: string
  /** A person writing in (left) or the agent replying (right, lifted). */
  from: 'person' | 'agent'
  /** The sender's name. */
  sender: string
  /** Their face, small. */
  avatar?: ReactNode
  /** When. */
  time: string
  /** The subject. */
  subject: string
  /** The body. */
  body: string
  /** A line under it: who helped, what was attached. */
  note?: ReactNode
}

interface OutputMailProps {
  /** The mails, oldest first. */
  messages: MailMessage[]
  /** What came of it, such as a booking with its status chip. */
  outcome?: ReactNode
  /** Classes for the thread. */
  className?: string
}

/**
 * A mail thread and its outcome: the customer's question, the agent's
 * answer lifted a little above it, and what happened once they replied.
 *
 * The agent's name reads in its team's ink. On a phone the two mails stack
 * full width.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputMail({ messages, outcome, className }: OutputMailProps) {
  return (
    <div className={cn('grid gap-3', className)}>
      {messages.map(message => {
        const agent = message.from === 'agent'
        return (
          <div
            key={message.id}
            className={cn(
              'grid gap-1.5 rounded-modo-2xl p-5 text-modo-body text-modo-foreground',
              agent ? 'bg-modo-surface-4 shadow-modo-surface-5 md:ml-[18%]' : 'bg-modo-surface-3 md:mr-[18%]',
            )}
          >
            <p className="m-0 flex items-center gap-2.5">
              {message.avatar}
              <span className={cn('weight-modo-semibold', agent && 'text-modo-tone-ink')}>{message.sender}</span>
              <span className="ml-auto text-modo-caption tabular-nums text-modo-muted-foreground">{message.time}</span>
            </p>
            <p className="m-0 weight-modo-semibold">{message.subject}</p>
            <p className="m-0">{message.body}</p>
            {message.note && <p className="m-0 mt-1 text-modo-caption text-modo-muted-foreground">{message.note}</p>}
          </div>
        )
      })}
      {outcome && <div className="mt-2 flex flex-wrap items-center gap-3 text-modo-body">{outcome}</div>}
    </div>
  )
}

export type { MailMessage, OutputMailProps }
export { OutputMail }
