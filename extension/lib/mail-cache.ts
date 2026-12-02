import type {
  InfiniteData,
  QueryClient,
  QueryKey,
} from '@tanstack/react-query';

import type { LabelChange } from './mail-actions';
import type { Tab } from './query';
import type { EmailPage, EmailSummary } from './types';

function withLabels<T extends EmailSummary>(
  email: T,
  { add, remove }: LabelChange,
): T {
  const labelIds = [
    ...new Set([
      ...email.labelIds.filter((label) => !remove.includes(label)),
      ...add,
    ]),
  ];
  return {
    ...email,
    labelIds,
    unread: labelIds.includes('UNREAD'),
    starred: labelIds.includes('STARRED'),
  };
}

function belongsIn(tab: Tab, { labelIds }: EmailSummary): boolean {
  const has = (label: string) => labelIds.includes(label);
  const isDiscarded = has('SPAM') || has('TRASH');
  switch (tab) {
    case 'all':
      return !isDiscarded;
    case 'unread':
      return has('INBOX') && has('UNREAD');
    case 'inbox':
      return has('INBOX');
    case 'starred':
      return has('STARRED') && !isDiscarded;
    case 'sent':
      return has('SENT') && !isDiscarded;
    case 'drafts':
      return has('DRAFT') && !isDiscarded;
    case 'spam':
      return has('SPAM');
  }
}

/**
 * Shows a change right away, before Gmail has confirmed it. Returns a function
 * that puts everything back.
 */
export function changeCachedMail(
  queryClient: QueryClient,
  emails: EmailSummary[],
  change: LabelChange,
): () => void {
  const ids = new Set(emails.map(({ id }) => id));
  const before: [QueryKey, unknown][] = [];
  const replace = (key: QueryKey, data: unknown) => {
    before.push([key, queryClient.getQueryData(key)]);
    queryClient.setQueryData(key, data);
  };

  const lists = queryClient.getQueriesData<InfiniteData<EmailPage>>({
    queryKey: ['mail', 'list'],
  });
  for (const [key, list] of lists) {
    const isAffected = list?.pages.some((page) =>
      page.emails.some(({ id }) => ids.has(id)),
    );
    if (!list || !isAffected) continue;

    const tab = key[2] as Tab;
    const changeEmail = (email: EmailSummary) => {
      if (!ids.has(email.id)) return [email];
      const changed = withLabels(email, change);
      const hasLeft = belongsIn(tab, email) && !belongsIn(tab, changed);
      return hasLeft ? [] : [changed];
    };
    replace(key, {
      ...list,
      pages: list.pages.map((page) => ({
        ...page,
        emails: page.emails.flatMap(changeEmail),
      })),
    });
  }

  for (const id of ids) {
    for (const kind of ['summary', 'detail']) {
      const key = ['mail', kind, id];
      const email = queryClient.getQueryData<EmailSummary>(key);
      if (email) replace(key, withLabels(email, change));
    }
  }

  const unreadKey = ['mail', 'unread-count'];
  const unread = queryClient.getQueryData<number>(unreadKey);
  if (unread !== undefined) {
    const countUnread = (list: EmailSummary[]) =>
      list.filter((email) => belongsIn('unread', email)).length;
    const difference =
      countUnread(emails.map((email) => withLabels(email, change))) -
      countUnread(emails);
    replace(unreadKey, Math.max(0, unread + difference));
  }

  return () => {
    for (const [key, data] of before) queryClient.setQueryData(key, data);
  };
}
