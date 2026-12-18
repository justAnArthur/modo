/*!
 * Local addition: a client's chat thread with an agent, for the agents kit's output fragments.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

interface ChatMessage {
  /** A stable id. */
  id: string
  /** A person (left, on paper) or the agent (right, in the team's ink). */
  from: 'person' | 'agent'
  /** Who said it, such as "Kim, operations at acme". */
  author: string
  /** When. */
  time: string
  /** What they said. */
  text: ReactNode
  /** Their face, small. */
  avatar?: ReactNode
}

interface OutputChatProps {
  /** The thread, oldest first. */
  messages: ChatMessage[]
  /** Where a reply would go, shown as the last line: "Reply in #acme-support". */
  replyHint?: string
  /** Classes for the thread. */
  className?: string
}

/**
 * A thread as it reads in the client's own chat: their messages on paper at
 * the left, the agent's answers in the team's ink at the right, each with
 * who and when.
 *
 * Inside a tone scope the agent's bubbles take that team's ink. An empty
 * thread shows its reply line alone.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputChat({ messages, replyHint, className }: OutputChatProps) {
  return (
    <ol className={cn('m-0 grid list-none gap-4 p-0', className)}>
      {messages.map(message => {
        const agent = message.from === 'agent'
        return (
          <li key={message.id} className={cn('flex max-w-136 items-end gap-3', agent && 'ml-auto flex-row-reverse')}>
            {message.avatar}
            <div
              className={cn(
                'rounded-modo-3xl px-5 py-3.5',
                agent
                  ? 'rounded-br-modo-sm bg-modo-tone-ink text-modo-background'
                  : 'rounded-bl-modo-sm bg-modo-surface-3 text-modo-foreground',
              )}
            >
              <p className={cn('m-0 text-modo-caption', agent ? 'opacity-80' : 'text-modo-muted-foreground')}>
                {message.author}, {message.time}
              </p>
              <p className="m-0 mt-0.5 text-modo-body">{message.text}</p>
            </div>
          </li>
        )
      })}
      {replyHint && (
        <li className="rounded-modo-3xl bg-modo-surface-3 px-5 py-4 text-modo-body text-modo-muted-foreground">
          {replyHint}
        </li>
      )}
    </ol>
  )
}

export type { ChatMessage, OutputChatProps }
export { OutputChat }
