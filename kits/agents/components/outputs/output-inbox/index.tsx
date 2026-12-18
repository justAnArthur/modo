/*!
 * Local addition: an email tool's drafts folder and one open draft, for the agents kit's output fragments.
 */

import Button from '@justanarthur/modo-ui/components/actions/button'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

interface InboxItem {
  /** A stable id. */
  id: string
  /** Who it goes to. */
  to: string
  /** The subject. */
  subject: string
  /** The first words. */
  preview: string
  /** When it was drafted. */
  time: string
}

interface InboxDraft {
  /** Its recipient line. */
  to: string
  /** The subject. */
  subject: string
  /** The body. */
  body: string
}

interface OutputInboxProps {
  /** The folder's name. Defaults to `"Drafts"`. */
  folder?: string
  /** The drafts, newest first. */
  items: InboxItem[]
  /** The agent's face beside each draft. */
  avatar?: ReactNode
  /** The agent's name on the open draft. */
  agent: string
  /** The draft opened beside the folder. */
  open?: InboxDraft
  /** The chip on the open draft, such as an ApprovalChip. */
  status?: ReactNode
  /** Called by Send on the open draft; without it there is no Send. */
  onSend?: () => void
  /** Called by Edit on the open draft; without it there is no Edit. */
  onEdit?: () => void
  /** The words it writes. Defaults to English: "5 waiting to send", "Empty", "To:", Send and Edit. */
  labels?: Partial<OutputInboxLabels>
  /** Classes for the whole. */
  className?: string
}

/** The words an inbox writes. */
interface OutputInboxLabels {
  waiting: (count: number) => string
  empty: string
  to: string
  send: string
  edit: string
}

const LABELS: OutputInboxLabels = {
  waiting: count => `${count} waiting to send`,
  empty: 'Empty',
  to: 'To:',
  send: 'Send',
  edit: 'Edit',
}

/**
 * The drafts an agent filled overnight, in the email tool's folder, and one of
 * them open beside it with Send and Edit: nothing leaves until a person sends
 * it.
 *
 * The first draft takes the team's soft tint. On a wide screen the open draft
 * overlaps the folder's corner; on a phone it follows it. An empty folder says
 * so.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputInbox({
  folder = 'Drafts',
  items,
  avatar,
  agent,
  open,
  status,
  onSend,
  onEdit,
  labels,
  className,
}: OutputInboxProps) {
  const words = { ...LABELS, ...labels }
  return (
    <div className={cn('relative', open && 'md:pb-16', className)}>
      <div
        className={cn('overflow-hidden rounded-modo-2xl bg-modo-surface-3 shadow-modo-surface-5', open && 'md:w-[78%]')}
      >
        <p className="m-0 flex gap-2 bg-modo-sunken px-5 py-3 text-modo-body">
          <span className="weight-modo-semibold">{folder}</span>
          <span className="text-modo-muted-foreground">{items.length ? words.waiting(items.length) : words.empty}</span>
        </p>
        <ul className="m-0 list-none p-0">
          {items.map((item, index) => (
            <li key={item.id} className={cn('flex items-center gap-3 px-5 py-3', index === 0 && 'bg-modo-tone-soft')}>
              {avatar}
              <span className="grid min-w-0 flex-1">
                <span className="flex gap-2 text-modo-body">
                  <span className="truncate weight-modo-semibold">{item.to}</span>
                  <span className="ml-auto shrink-0 whitespace-nowrap text-modo-caption tabular-nums text-modo-muted-foreground">
                    {item.time}
                  </span>
                </span>
                <span className="truncate text-modo-body">
                  {item.subject} <span className="text-modo-muted-foreground">{item.preview}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {open && (
        <div className="mt-4 grid gap-3 rounded-modo-2xl bg-modo-surface-4 p-5 text-modo-body shadow-modo-surface-6 md:absolute md:right-0 md:bottom-0 md:mt-0 md:w-[54%]">
          <p className="m-0 flex items-center gap-2.5">
            <span className="weight-modo-semibold text-modo-tone-ink">{agent}</span>
            {status && <span className="ml-auto">{status}</span>}
          </p>
          <p className="m-0 text-modo-muted-foreground">
            {words.to} {open.to}
          </p>
          <p className="m-0 weight-modo-semibold">{open.subject}</p>
          <p className="m-0">{open.body}</p>
          {(onSend || onEdit) && (
            <p className="m-0 flex gap-2">
              {onSend && (
                <Button size="compact" onClick={onSend}>
                  {words.send}
                </Button>
              )}
              {onEdit && (
                <Button size="compact" variant="secondary" onClick={onEdit}>
                  {words.edit}
                </Button>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export type { InboxDraft, InboxItem, OutputInboxLabels, OutputInboxProps }
export { OutputInbox }
