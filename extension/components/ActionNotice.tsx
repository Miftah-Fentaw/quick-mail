import { X } from 'lucide-react';

import { useAccount } from '@/hooks/useAccount';
import { useMailActions } from '@/hooks/useMailActions';
import { IconButton } from './IconButton';

/** Says what just happened to an email, with a way back. */
export function ActionNotice() {
  const { notice, dismissNotice } = useMailActions();
  const { signIn } = useAccount();

  const way = notice?.needsSignIn
    ? { label: 'Sign in', onClick: () => void signIn().then(dismissNotice) }
    : notice?.undo && { label: 'Undo', onClick: notice.undo };

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-4 bottom-22 z-50 flex justify-center"
    >
      {notice && (
        <div className="glass glass-heavy rise-in pointer-events-auto relative flex min-h-11 items-center gap-1 rounded-full py-1 pr-1.5 pl-5">
          <span className="pr-2">{notice.text}</span>
          {way && (
            <button
              type="button"
              onClick={way.onClick}
              className="h-8 shrink-0 rounded-full px-3 font-semibold text-accent hover:bg-line"
            >
              {way.label}
            </button>
          )}
          <IconButton label="Dismiss" icon={X} onClick={dismissNotice} />
        </div>
      )}
    </div>
  );
}
