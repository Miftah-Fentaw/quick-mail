import { useAccount } from '@/hooks/useAccount';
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
          Quick Mail uses this to show your email here, and to mark, star,
          archive or delete it when you do. Your email goes straight from Google
          to this browser and nowhere else.
        </p>
        <p>
          Google will also mention sending email, because that comes with
          permission to mark email as read. Quick Mail never sends anything.
        </p>
      </div>
    </main>
  );
}
