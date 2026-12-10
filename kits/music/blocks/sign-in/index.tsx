/*!
 * Local addition: the music app's signed-out screen.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import EmptyState from '@justanarthur/modo-ui/components/feedback/empty-state'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { LogIn, Music } from 'lucide-react'

interface SignInProps {
  /** The music service, as the user knows it. Defaults to `'YouTube Music'`. */
  provider?: string
  /** Called when Sign in is pressed: open the provider's sign-in. */
  onSignIn?: () => void
  /** Sign-in is under way (the provider's page is open): the button spins. Defaults to `false`. */
  pending?: boolean
  /** Why the last sign-in failed, shown under the button. */
  error?: string
  /** Classes for the screen. */
  className?: string
}

/**
 * Signed out: what the app needs, and the one button that signs in.
 *
 * The app plays through the user's own account with the provider, so it has
 * nothing to show until they sign in. Sign in opens the provider's own page
 * (`onSignIn`); while it is open the button spins (`pending`), and a failure
 * comes back as `error` under it. An EmptyState at the page step, centred in
 * the space it gets.
 *
 * @example {@include ./examples.mdx}
 */
export default function SignIn({
  provider = 'YouTube Music',
  onSignIn,
  pending = false,
  error,
  className,
}: SignInProps) {
  return (
    <div className={cn('flex min-h-80 flex-1 flex-col items-center justify-center gap-3 p-6', className)}>
      <EmptyState
        icon={Music}
        title={`Sign in to ${provider}`}
        description={`Your library, playlists and mixes come from your ${provider} account. Nothing plays until you sign in.`}
        actions={
          <Button leadingIcon={LogIn} loading={pending} onClick={onSignIn}>
            Sign in
          </Button>
        }
      />
      {error && (
        <p role="alert" className="text-modo-caption text-modo-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export type { SignInProps }
export { SignIn }
