import { CloudAlert, Hourglass, KeyRound, WifiOff } from 'lucide-react';

import { useAccount } from '@/hooks/useAccount';
import { GmailError } from '@/lib/types';
import { primaryButton, StatusMessage } from './StatusMessage';

interface ErrorMessageProps {
  error: Error;
  onRetry: () => void;
}

export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  const { signIn, isSigningIn, signInError } = useAccount();
  const { kind, detail } =
    error instanceof GmailError ? error : new GmailError('unknown');

  const retry = (
    <button type="button" onClick={onRetry} className={primaryButton}>
      Try again
    </button>
  );

  switch (kind) {
    case 'offline':
      return (
        <StatusMessage icon={WifiOff} title="You're offline" actions={retry}>
          Connect to the internet to load your email.
        </StatusMessage>
      );
    case 'auth':
      return (
        <StatusMessage
          icon={KeyRound}
          title="Google needs you to sign in again"
          actions={
            <button
              type="button"
              onClick={() => void signIn()}
              disabled={isSigningIn}
              className={`${primaryButton} disabled:opacity-60`}
            >
              {isSigningIn ? 'Waiting for Google…' : 'Sign in again'}
            </button>
          }
        >
          {signInError ??
            'This happens when the last sign-in runs out, or when an update needs a new permission.'}
        </StatusMessage>
      );
    case 'busy':
      return (
        <StatusMessage
          icon={Hourglass}
          title="Gmail needs a moment"
          actions={retry}
        >
          Too many requests in a short time. Try again in a minute.
        </StatusMessage>
      );
    case 'unknown':
      return (
        <StatusMessage
          icon={CloudAlert}
          title="Gmail didn't respond as expected"
          actions={retry}
        >
          This is usually temporary.
          {detail && <span className="block text-xs">Code: {detail}</span>}
        </StatusMessage>
      );
  }
}
