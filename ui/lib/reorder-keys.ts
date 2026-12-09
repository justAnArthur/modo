import type { KeyboardEvent } from 'react'

const AXIS_KEYS = {
  x: ['ArrowLeft', 'ArrowRight', 'Home', 'End'],
  y: ['ArrowUp', 'ArrowDown', 'Home', 'End'],
} as const

/**
 * Marks the keys motion's own `Reorder.Item` keyboard layer would act on as
 * handled, so it never acts: for an item that reorders from the keyboard its
 * own way (with announcements, or by Alt+arrow).
 *
 * Since motion 15 a `Reorder.Item` grabs on Space and, along its group's
 * axis, moves the grabbed item or the focus with the arrow keys, Home and
 * End. It leaves a key alone that is already handled (`defaultPrevented`),
 * comes from a child, or has Alt, Ctrl or Meta; so this claims only the rest.
 * Call it last in the item's `onKeyDown`, after the keys the item handles.
 */
function claimReorderKeys(e: KeyboardEvent, axis: 'x' | 'y') {
  if (e.defaultPrevented || e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === ' ' || (AXIS_KEYS[axis] as readonly string[]).includes(e.key)) e.preventDefault()
}

export { claimReorderKeys }
