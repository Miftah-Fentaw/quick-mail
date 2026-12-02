/**
 * What can be done to email. In Gmail, read, starred, archived, spam and trash
 * are all labels, so every action adds some and removes others.
 */
import { isOutgoing } from './email';
import type { EmailSummary } from './types';

export type MailAction =
  | 'read'
  | 'unread'
  | 'star'
  | 'unstar'
  | 'archive'
  | 'inbox'
  | 'spam'
  | 'trash';

export interface LabelChange {
  add: string[];
  remove: string[];
}

export interface LabelRequest extends LabelChange {
  ids: string[];
}

export const LABEL_CHANGES: Record<MailAction, LabelChange> = {
  read: { add: [], remove: ['UNREAD'] },
  unread: { add: ['UNREAD'], remove: [] },
  star: { add: ['STARRED'], remove: [] },
  unstar: { add: [], remove: ['STARRED'] },
  archive: { add: [], remove: ['INBOX'] },
  inbox: { add: ['INBOX'], remove: ['SPAM', 'TRASH'] },
  spam: { add: ['SPAM'], remove: ['INBOX', 'TRASH'] },
  // Gmail empties the trash after 30 days. Nothing here deletes for good.
  trash: { add: ['TRASH'], remove: ['INBOX', 'SPAM'] },
};

/** The ones that put email somewhere else. */
export const MOVES: MailAction[] = ['archive', 'inbox', 'spam', 'trash'];

const DONE: Record<MailAction, string> = {
  read: 'marked as read',
  unread: 'marked as unread',
  star: 'starred',
  unstar: 'unstarred',
  archive: 'archived',
  inbox: 'moved to inbox',
  spam: 'moved to spam',
  trash: 'moved to trash',
};

export function describeDone(action: MailAction, count: number): string {
  const done = DONE[action];
  return count === 1
    ? done.charAt(0).toUpperCase() + done.slice(1)
    : `${count} ${done}`;
}

/** The actions that make sense for these emails, most common first. */
export function actionsFor(emails: EmailSummary[]): MailAction[] {
  const some = (label: string) =>
    emails.some(({ labelIds }) => labelIds.includes(label));
  const every = (label: string) =>
    emails.every(({ labelIds }) => labelIds.includes(label));
  const hasReceived = emails.some((email) => !isOutgoing(email));

  const actions: MailAction[] = [
    some('UNREAD') ? 'read' : 'unread',
    every('STARRED') ? 'unstar' : 'star',
  ];
  if (some('INBOX')) actions.push('archive');
  else if (hasReceived) actions.push('inbox');
  if (hasReceived && !every('SPAM')) actions.push('spam');
  if (!every('TRASH')) actions.push('trash');
  return actions;
}

/** Puts back exactly the labels that a change took from or gave each email. */
export function undoRequests(
  emails: EmailSummary[],
  { add, remove }: LabelChange,
): LabelRequest[] {
  const idsWhere = (test: (email: EmailSummary) => boolean) =>
    emails.filter(test).map(({ id }) => id);

  return [
    ...add.map((label) => ({
      ids: idsWhere(({ labelIds }) => !labelIds.includes(label)),
      add: [],
      remove: [label],
    })),
    ...remove.map((label) => ({
      ids: idsWhere(({ labelIds }) => labelIds.includes(label)),
      add: [label],
      remove: [],
    })),
  ].filter(({ ids }) => ids.length > 0);
}
