import { useAccount } from '@/hooks/useAccount';
import { PRIVACY_URL } from '@/lib/website';
import { primaryButton } from './StatusMessage';

export function SignInView() {
  const { signIn, isSigningIn, signInError } = useAccount();

  return (
    <main className="mx-auto flex h-full max-w-md flex-col items-center justify-center px-10 text-center">
      <img src="/logo.png" alt="" className="mb-5 w-24" />
      <h1 className="text-2xl font-bold tracking-tight">Quick Mail</h1>
      <p className="mt-1.5 mb-6 text-sm text-pretty text-muted">
        Read, search and filter your Gmail without leaving the page you're on.
      </p>
      <button
        type="button"
        onClick={() => void signIn()}
        disabled={isSigningIn}
        className={`${primaryButton} h-12 w-full text-[15px] disabled:opacity-60`}
      >
        {isSigningIn ? 'Waiting for Google…' : 'Sign in with Google'}
      </button>
      {signInError && !isSigningIn && (
        <p
          role="alert"
          className="mt-3 text-xs text-pretty wrap-anywhere text-danger"
        >
          {signInError}
        </p>
      )}
      <div className="mt-4 space-y-2 text-xs text-pretty text-muted">
        <p>
          Quick Mail uses this to show your email here, to find one-time codes
          in it, and to mark, star, archive or delete it when you do. Opening an
          email marks it as read. Your email goes straight from Google to this
          browser and nowhere else.
        </p>
        <p>
          If Google shows boxes to tick, tick them all. None of them lets Quick
          Mail send email or delete it for good.
        </p>
        <p>
          <a
            href={PRIVACY_URL}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-accent hover:underline"
          >
            Privacy policy
          </a>
        </p>
      </div>
    </main>
  );
}
