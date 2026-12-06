/*!
 * Local addition: the just-music signed-out screen on mock data.
 */

'use client'

import { useState } from 'react'
import SignIn from '../../blocks/sign-in'
import { AppWindow } from '../../mock/app-window'

/**
 * Signed out: the window with nothing to play, the sidebar without
 * playlists, and the sign-in screen in the middle. Sign in spins for a
 * moment here, as it would while the provider's page is open.
 *
 * @example {@include ./examples.mdx}
 */
export default function SignInScreen() {
  const [pending, setPending] = useState(false)
  return (
    <AppWindow
      current="home"
      player={{ track: null, playing: false, position: 0, duration: 0, volume: 0.7, shuffle: false, repeat: 'off' }}
      queue={{ current: null, upNext: [] }}
      signedOut
    >
      <SignIn
        pending={pending}
        onSignIn={() => {
          setPending(true)
          setTimeout(() => setPending(false), 2000)
        }}
      />
    </AppWindow>
  )
}
