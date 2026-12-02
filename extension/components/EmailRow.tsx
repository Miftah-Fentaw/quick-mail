import { Check, Paperclip, Star } from 'lucide-react';

import { usePreferences } from '@/hooks/usePreferences';
import type { Selection } from '@/hooks/useSelection';
import { isDraft, isOutgoing } from '@/lib/email';
import { formatListTime } from '@/lib/format';
import type { EmailSummary } from '@/lib/types';
import { Avatar } from './Avatar';
import { EmailActions } from './EmailActions';

interface EmailRowProps {
  email: EmailSummary;
  selection: Selection;
  onOpen: (id: string) => void;
}

export function EmailRow({ email, selection, onOpen }: EmailRowProps) {
  const { avatars, previews, dateGroups } = usePreferences().preferences;
  const weight = email.unread ? 'font-semibold' : '';
  const recipients = email.to.map((person) => person.name).join(', ');
  const isSelecting = selection.isActive;
  const isSelected = selection.selected.includes(email);
  const person = (isOutgoing(email) && email.to[0]) || email.from;

  // Shortens the text instead of letting the actions cover it.
  const roomForActions = isSelecting
    ? ''
    : 'group-hover:pr-33 group-has-focus-visible:pr-33';
  const hiddenByActions = isSelecting
    ? ''
    : 'group-hover:hidden group-has-focus-visible:hidden';

  return (
    <li className="group relative">
      <button
        type="button"
        data-email-id={email.id}
        aria-pressed={isSelecting ? isSelected : undefined}
        disabled={isSelecting && isDraft(email)}
        onClick={(event) =>
          isSelecting
            ? selection.toggle(email.id, event.shiftKey)
            : onOpen(email.id)
        }
        className={`flex w-full gap-3 pl-5 text-left disabled:cursor-default disabled:opacity-45 ${
          isSelected ? 'bg-accent-soft' : 'group-hover:bg-card-hover'
        }`}
      >
        {email.unread && (
          <span className="absolute top-6 left-1.75 size-2 rounded-full bg-tint">
            <span className="sr-only">Unread</span>
          </span>
        )}
        {(avatars || isSelecting) && (
          <span className="relative pt-2.5">
            {isSelected ? (
              <span className="pop-in flex size-9 items-center justify-center rounded-full bg-tint text-on-tint">
                <Check size={19} strokeWidth={2.5} aria-hidden />
              </span>
            ) : avatars ? (
              <Avatar person={person} />
            ) : (
              <span className="block size-9 rounded-full border-2 border-muted/40" />
            )}
            {isSelecting && !isSelected && avatars && !isDraft(email) && (
              <span className="absolute top-8 -right-1 size-4.5 rounded-full border-2 border-muted/60 bg-lifted" />
            )}
          </span>
        )}
        <span className="min-w-0 flex-1 border-line py-2.5 pr-4 group-not-first:border-t-[0.5px]">
          <span className={`flex items-baseline gap-2 ${roomForActions}`}>
            <span className={`truncate text-[13.5px] ${weight}`}>
              {isDraft(email) && <span className="text-danger">Draft </span>}
              {!isOutgoing(email)
                ? email.from.name
                : recipients && `To ${recipients}`}
            </span>
            <time
              dateTime={new Date(email.date).toISOString()}
              className={`ml-auto shrink-0 text-[11.5px] tabular-nums ${hiddenByActions} ${email.unread ? 'font-semibold' : 'text-muted'}`}
            >
              {formatListTime(email.date, dateGroups)}
            </time>
          </span>
          <span className={`flex items-center gap-1.5 ${roomForActions}`}>
            <span className={`truncate ${weight}`}>{email.subject}</span>
            <span
              className={`ml-auto flex shrink-0 items-center gap-1 text-muted ${hiddenByActions}`}
            >
              {email.hasAttachment && (
                <Paperclip size={12} aria-label="Has attachment" />
              )}
              {email.starred && (
                <Star
                  size={12}
                  aria-label="Starred"
                  className="fill-star text-star"
                />
              )}
            </span>
          </span>
          {previews && (
            <span className="block truncate text-xs text-muted">
              {email.snippet}
            </span>
          )}
        </span>
      </button>
      {avatars && !isSelecting && !isDraft(email) && (
        <button
          type="button"
          aria-label={`Select ${person.name}, ${email.subject}`}
          title="Select"
          onClick={() => selection.toggle(email.id)}
          className="absolute top-2.5 left-5 flex size-9 items-center justify-center rounded-full bg-tint text-on-tint opacity-0 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-offset-2 motion-safe:transition-opacity"
        >
          <Check size={19} strokeWidth={2.5} aria-hidden />
        </button>
      )}
      {!isSelecting && (
        <div className="glass glass-heavy pointer-events-none absolute top-1.5 right-2 flex rounded-full p-0.5 opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-has-focus-visible:pointer-events-auto group-has-focus-visible:opacity-100">
          <EmailActions email={email} />
        </div>
      )}
    </li>
  );
}
