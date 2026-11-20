/*
 * Where playback is now, run on from the last position the player reported,
 * for a display that moves between reports (the title bar's progress line).
 */

'use client'

import { SECOND, useEdgeClock } from '@justanarthur/modo-ui-notch/lib/clock'
import { useEffect, useState } from 'react'

/** The position in seconds, a second at a time while `playing`, from the last `position`; never past `duration`. */
export function useLivePosition(position: number, duration: number, playing: boolean) {
  const [since, setSince] = useState(Date.now)

  useEffect(() => setSince(Date.now()), [position])

  const now = useEdgeClock(since, playing)
  return Math.min(duration, position + (playing ? Math.max(0, now - since) / SECOND : 0))
}
