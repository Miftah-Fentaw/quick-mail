import {
  ExternalLink,
  FilePen,
  Inbox,
  LoaderCircle,
  MailCheck,
  SearchX,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useEffect, useRef } from 'react';

import type { useEmailList } from '@/hooks/useEmails';
import { useGmailLinks } from '@/hooks/useGmailLinks';
import type { MailViewState } from '@/hooks/useMailView';
import { usePreferences } from '@/hooks/usePreferences';
import type { Selection } from '@/hooks/useSelection';
import { dateGroup } from '@/lib/format';
import type { Tab } from '@/lib/query';
import type { EmailSummary } from '@/lib/types';
import { EmailListSkeleton } from './EmailListSkeleton';
import { EmailRow } from './EmailRow';
import { ErrorMessage } from './ErrorMessage';
import { primaryButton, secondaryButton, StatusMessage } from './StatusMessage';

interface EmailListProps {
  list: ReturnType<typeof useEmailList>;
  emails: EmailSummary[];
  query: string;
  mailView: MailViewState;
  selection: Selection;
  onOpen: (id: string) => void;
}

const EMPTY: Record<Tab, { icon: typeof Inbox; title: string; text: string }> = {
  unread: {
    icon: MailCheck,
    title: "You're all caught up",
    text: 'No unread email in your inbox.',
  },
  inbox: {
    icon: Inbox,
    title: 'Your inbox is empty',
    text: 'New email will show up here.',
  },
  starred: {
    icon: Star,
    title: 'Nothing starred',
    text: 'Email you star will show up here.',
  },
  all: {
    icon: Inbox,
    title: 'No email yet',
    text: 'Everything in your mailbox will show up here.',
  },
  sent: {
    icon: Send,
    title: 'Nothing sent yet',
    text: 'Email you send from Gmail will show up here.',
  },
  drafts: {
    icon: FilePen,
    title: 'No drafts',
    text: 'Email you start writing in Gmail will show up here.',
  },
  spam: {
    icon: ShieldCheck,
    title: 'No spam',
    text: 'Gmail deletes spam after 30 days.',
  },
};

function groupByDate(emails: EmailSummary[]): [string, EmailSummary[]][] {
  const groups = new Map<string, EmailSummary[]>();
  for (const email of emails) {
    const name = dateGroup(email.date);
    const group = groups.get(name);
    if (group) group.push(email);
    else groups.set(name, [email]);
  }
  return [...groups];
}

/** Loads the next page when it scrolls into view. */
function LoadMore({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) onVisible();
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [onVisible]);

  return (
    <div ref={ref} className="flex justify-center py-3 text-muted">
      <LoaderCircle
        size={16}
        aria-label="Loading more"
        className="animate-spin motion-reduce:animate-none"
      />
    </div>
  );
}

export function EmailList({
  list,
  emails,
  query,
  mailView,
  selection,
  onOpen,
}: EmailListProps) {
  const links = useGmailLinks();
  const { dateGroups } = usePreferences().preferences;
  const { view, isFiltered } = mailView;

  if (list.isPending) return <EmailListSkeleton />;

  if (!list.data) {
    return (
      <ErrorMessage
        error={list.error!}
        onRetry={() => void list.refetch()}
      />
    );
  }

  const gmailLink = (className: string) => (
    <a
      href={links.search(query)}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      <ExternalLink size={13} aria-hidden />
      Open in Gmail
    </a>
  );

  // A new key makes it look again whether it is in view.
  const loadMore = (
    <LoadMore key={list.dataUpdatedAt} onVisible={list.fetchNextPage} />
  );

  // Everything on the loaded pages was just archived or deleted.
  if (emails.length === 0 && list.hasNextPage) return loadMore;

  if (emails.length === 0 && isFiltered) {
    return (
      <StatusMessage
        icon={SearchX}
        title="No matches"
        actions={
          <>
            {view.tab !== 'all' && (
              <button
                type="button"
                onClick={() => mailView.selectTab('all')}
                className={primaryButton}
              >
                Look in all mail
              </button>
            )}
            <button
              type="button"
              onClick={mailView.clear}
              className={secondaryButton}
            >
              Clear filters
            </button>
            {gmailLink(secondaryButton)}
          </>
        }
      >
        Nothing here fits your search and filters.
      </StatusMessage>
    );
  }

  if (emails.length === 0) {
    const { icon, title, text } = EMPTY[view.tab];
    return (
      <StatusMessage icon={icon} title={title}>
        {text}
      </StatusMessage>
    );
  }

  return (
    <div className={list.isPlaceholderData ? 'opacity-50' : ''}>
      {(dateGroups
        ? groupByDate(emails)
        : ([['Email', emails]] as const)
      ).map(([name, group]) => (
        <section key={name} aria-label={name} className="pt-1 pb-3">
          {dateGroups && (
            <h2 className="px-5 pb-1.5 text-xs font-semibold text-muted">
              {name}
            </h2>
          )}
          <ul className="card">
            {group.map((email) => (
              <EmailRow
                key={email.id}
                email={email}
                selection={selection}
                onOpen={onOpen}
              />
            ))}
          </ul>
        </section>
      ))}

      {list.isFetchNextPageError ? (
        <div className="flex items-center justify-center gap-2 py-3 text-muted">
          Couldn't load more.
          <button
            type="button"
            onClick={() => void list.fetchNextPage()}
            className="font-medium text-accent hover:underline"
          >
            Try again
          </button>
        </div>
      ) : list.hasNextPage ? (
        loadMore
      ) : (
        <div className="flex justify-center pb-3 text-xs">
          {gmailLink(
            'inline-flex items-center gap-1.5 text-muted hover:text-ink',
          )}
        </div>
      )}
    </div>
  );
}
