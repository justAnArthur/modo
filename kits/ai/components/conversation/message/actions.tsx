'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import Tooltip from '@justanarthur/modo-ui/components/overlays/tooltip'
import type { ReactNode } from 'react'
import { type IconName, useIcon } from '../../../lib/icons'

interface ActionsProps {
  /** The message's `Message.Action`s. */
  children: ReactNode
}

/** A user message's actions: a row under the bubble that shows while the message is hovered or holds focus, and always on a touch screen. */
function MessageActions({ children }: ActionsProps) {
  return (
    <div
      role="toolbar"
      aria-label="Message actions"
      className="flex items-center justify-end gap-0.5 opacity-0 transition-opacity duration-modo-fast group-hover/message:opacity-100 group-focus-within/message:opacity-100 pointer-coarse:opacity-100"
    >
      {children}
    </div>
  )
}

interface MessageActionProps {
  /** Its glyph. */
  icon: IconName
  /** What it does, as its tooltip and accessible name: `Edit`, `Fork from here`. */
  label: string
  /** Why it can't be used now, as its tooltip instead of the label: `Stop the reply first`. Disables it. */
  disabledReason?: string
  /** Called when it is pressed. */
  onClick?: () => void
}

/** One action under a user message: a ghost icon button with its label as a tooltip. */
function MessageAction({ icon, label, disabledReason, onClick }: MessageActionProps) {
  const Icon = useIcon(icon)
  return (
    <Tooltip content={disabledReason ?? label} side="bottom">
      <Button
        variant="ghost"
        size="icon-compact"
        aria-label={label}
        // Disabled through aria, not the attribute: the tooltip still says why, and focus still reaches it.
        aria-disabled={disabledReason ? true : undefined}
        className={disabledReason ? 'text-modo-muted-foreground' : undefined}
        onClick={disabledReason ? undefined : onClick}
      >
        <Icon />
      </Button>
    </Tooltip>
  )
}

export type { ActionsProps, MessageActionProps }
export { MessageAction, MessageActions }
