import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ExternalLink,
  Forward,
  ListFilter,
  Paperclip,
  Pencil,
  Reply,
  ReplyAll,
} from 'lucide-react';
import { useEffect, useRef } from 'react';

import { useEmail, useLabels } from '@/hooks/useEmails';
import { useGmailLinks } from '@/hooks/useGmailLinks';
import { useMailActions } from '@/hooks/useMailActions';
import { isDraft } from '@/lib/email';
import { formatFullDate, formatSize } from '@/lib/format';
import type { EmailSummary } from '@/lib/types';
import { Avatar } from './Avatar';
import { EmailActions } from './EmailActions';
import { EmailBody } from './EmailBody';
import { ErrorMessage } from './ErrorMessage';
import { GlassGroup, IconButton, IconLink } from './IconButton';
import { Lens } from './Lens';

interface EmailViewProps {
  email: EmailSummary;
  onBack: () => void;
  /** Called after archiving or deleting it, for example. */
  onMoved: () => void;
  /** Undefined at either end of the list. */
  onNewer?: () => void;
  onOlder?: () => void;
  onShowSender: (email: string) => void;
}

export function EmailView({
  email,
  onBack,
  onMoved,
  onNewer,
  onOlder,
  onShowSender,
}: EmailViewProps) {
  const detail = useEmail(email.id);
  const { data: allLabels = [] } = useLabels();
  const labels = allLabels.filter(({ id }) => email.labelIds.includes(id));
  const href = useGmailLinks().thread(email);

  // Once for each time it is opened, so that "Mark as unread" sticks.
  const { markRead } = useMailActions();
  const readId = useRef('');
  useEffect(() => {
    if (!detail.data || readId.current === email.id) return;
    readId.current = email.id;
    if (email.unread) markRead(email);
  }, [detail.data, email, markRead]);

  const respond = isDraft(email)
    ? [{ label: 'Continue writing', icon: Pencil }]
    : [
        { label: 'Reply', icon: Reply },
        ...(email.to.length > 1
          ? [{ label: 'Reply all', icon: ReplyAll }]
          : []),
        { label: 'Forward', icon: Forward },
      ];

  return (
    <article className="wallpaper slide-in absolute inset-0 z-40">
      <div
        key={email.id}
        // Always a scrollbar, because an email is laid out again when one comes
        // or goes, which could bring it back, over and over.
        className="scroll-slim flex h-full flex-col overflow-y-scroll"
      >
        <header className="scroll-edge sticky top-0 z-10 flex shrink-0 items-center gap-2 p-3">
          <GlassGroup>
            <IconButton
              autoFocus
              label="Back"
              icon={ChevronLeft}
              onClick={onBack}
            />
          </GlassGroup>
          <GlassGroup>
            <IconButton
              label="Newer"
              icon={ChevronUp}
              disabled={!onNewer}
              onClick={onNewer}
            />
            <IconButton
              label="Older"
              icon={ChevronDown}
              disabled={!onOlder}
              onClick={onOlder}
            />
          </GlassGroup>
          <span className="flex-1" />
          <GlassGroup>
            <EmailActions email={email} onMoved={onMoved} />
            <IconLink label="Open in Gmail" icon={ExternalLink} href={href} />
          </GlassGroup>
        </header>

        <div className="flex flex-1 flex-col px-3 pb-24">
          <h1 className="px-2 pt-1 text-xl leading-snug font-bold tracking-tight text-balance wrap-anywhere">
            {email.subject}
          </h1>
          {labels.length > 0 && (
            <ul aria-label="Labels" className="mt-2 flex flex-wrap gap-1 px-2">
              {labels.map(({ id, name }) => (
                <li
                  key={id}
                  className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}

          <div className="card mt-3">
            <div className="flex items-center gap-3 border-b-[0.5px] border-line px-4 py-3">
              <Avatar person={email.from} />
              <div className="min-w-0 flex-1">
                <p className="truncate">
                  <span className="font-semibold">{email.from.name}</span>{' '}
                  {email.from.name !== email.from.email && (
                    <span className="text-xs text-muted">
                      {email.from.email}
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-muted">
                  {email.to.length > 0
                    ? `To ${email.to.map((person) => person.name).join(', ')}`
                    : 'No recipients'}
                </p>
                <p className="text-xs text-muted">
                  {formatFullDate(email.date)}
                </p>
              </div>
              <IconButton
                label={`Show all email from ${email.from.name}`}
                icon={ListFilter}
                onClick={() => onShowSender(email.from.email)}
                className="bg-line"
              />
            </div>

            {detail.isPending && (
              <div
                role="status"
                aria-label="Loading email"
                className="animate-pulse space-y-3 p-4 motion-reduce:animate-none"
              >
                <div className="h-2.5 w-1/3 rounded-full bg-line" />
                <div className="h-2.5 w-full rounded-full bg-line" />
                <div className="h-2.5 w-11/12 rounded-full bg-line" />
                <div className="h-2.5 w-2/3 rounded-full bg-line" />
              </div>
            )}
            {detail.isError && !detail.data && (
              <ErrorMessage
                error={detail.error}
                onRetry={() => void detail.refetch()}
              />
            )}
            {detail.data && <EmailBody email={detail.data} />}
          </div>

          {!!detail.data?.attachments.length && (
            <ul
              aria-label="Attachments"
              className="card mt-3 shrink-0 divide-y-[0.5px] divide-line"
            >
              {detail.data.attachments.map((file) => (
                <li key={file.id}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in Gmail"
                    className="flex min-h-11 items-center gap-3 px-4 py-2 hover:bg-card-hover"
                  >
                    <Paperclip
                      size={15}
                      aria-hidden
                      className="shrink-0 text-muted"
                    />
                    <span className="truncate">{file.filename}</span>
                    <span className="ml-auto shrink-0 text-xs text-muted">
                      {formatSize(file.size)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Leaves room for the compose button on the right. */}
      <div className="glass absolute right-21 bottom-4 left-4 z-20 flex h-14 rounded-full p-1.5">
        <Lens bezel={24} strength={17} />
        {respond.map(({ label, icon: Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            title={`${label} in Gmail`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap hover:bg-line"
          >
            <Icon size={17} aria-hidden />
            {label}
          </a>
        ))}
      </div>
    </article>
  );
}
