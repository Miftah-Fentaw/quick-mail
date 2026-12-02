import {
  Check,
  CircleUserRound,
  Copy,
  LogOut,
  Mail,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { useAccount } from '@/hooks/useAccount';
import { useUnreadCount } from '@/hooks/useEmails';
import { useGmailLinks } from '@/hooks/useGmailLinks';
import { Avatar } from './Avatar';

const action =
  'card flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1.5 text-[11px] font-medium hover:bg-card-hover active:scale-96 motion-safe:transition-transform';

function ActionContent({
  icon: Icon,
  label,
}: {
  icon: LucideIcon;
  label: string;
}) {
  return (
    <>
      <Icon size={19} aria-hidden />
      {label}
    </>
  );
}

function CopyButton({ email }: { email: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [isCopied]);

  return (
    <button
      type="button"
      title="Copy email address"
      onClick={() =>
        void navigator.clipboard.writeText(email).then(() => setIsCopied(true))
      }
      className={`${action} text-accent`}
    >
      <ActionContent
        icon={isCopied ? Check : Copy}
        label={isCopied ? 'Copied' : 'Copy'}
      />
    </button>
  );
}

/** Who is signed in, with the things to do with that account. */
export function ProfileHeader() {
  const { account, signOut } = useAccount();
  const { data: unread } = useUnreadCount();
  const links = useGmailLinks();
  const email = account?.email ?? '';

  return (
    <section aria-label="Account" className="flex flex-col items-center pt-5">
      <div className="profile-ring">
        <Avatar person={{ name: '', email }} isLarge />
      </div>
      <p className="mt-3 max-w-full truncate px-6 text-[17px] font-semibold select-text">
        {email}
      </p>
      <p className="mt-0.5 h-5 text-muted">
        {unread === 0 && 'Your inbox is all read'}
        {!!unread && `${unread.toLocaleString()} unread in your inbox`}
      </p>
      <div className="mt-4 flex w-full gap-2">
        <a
          href={links.home}
          target="_blank"
          rel="noreferrer"
          title="Open Gmail"
          className={`${action} text-accent`}
        >
          <ActionContent icon={Mail} label="Gmail" />
        </a>
        <a
          href={links.account}
          target="_blank"
          rel="noreferrer"
          title="Manage your Google Account"
          className={`${action} text-accent`}
        >
          <ActionContent icon={CircleUserRound} label="Account" />
        </a>
        <CopyButton email={email} />
        <button
          type="button"
          onClick={() => void signOut()}
          className={`${action} text-danger`}
        >
          <ActionContent icon={LogOut} label="Sign out" />
        </button>
      </div>
    </section>
  );
}
