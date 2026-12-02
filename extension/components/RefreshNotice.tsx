import { useAccount } from '@/hooks/useAccount';
import { GmailError, type GmailErrorKind } from '@/lib/types';

const REASONS: Record<GmailErrorKind, string> = {
  offline: "You're offline.",
  auth: 'Google needs you to sign in again.',
  busy: 'Gmail needs a moment.',
  unknown: "Couldn't refresh.",
};

/** Shown above saved email when loading the latest failed. */
export function RefreshNotice({ error }: { error: Error }) {
  const { signIn, isSigningIn, signInError } = useAccount();
  const kind = error instanceof GmailError ? error.kind : 'unknown';

  return (
    <div
      role="status"
      className="card flex items-center gap-2 rounded-2xl px-4 py-2 text-xs"
    >
      {kind === 'auth' && signInError
        ? signInError
        : `${REASONS[kind]} Showing the last email loaded.`}
      {kind === 'auth' && (
        <button
          type="button"
          onClick={() => void signIn()}
          disabled={isSigningIn}
          className="ml-auto shrink-0 font-semibold text-accent hover:underline disabled:opacity-60"
        >
          Sign in again
        </button>
      )}
    </div>
  );
}
