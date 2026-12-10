/*
 * Local addition (not part of Fluid Functionalism): whether the page has
 * hydrated.
 */

'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * `false` in server HTML and while hydrating it, then `true`; `true` at once
 * on a client-only render. For markup the server can't write the way the
 * client does, rendered as its server form until hydration has matched it.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
