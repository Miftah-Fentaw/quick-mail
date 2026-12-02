import { useRef, useState } from 'react';

import { isDraft } from '@/lib/email';
import type { EmailSummary } from '@/lib/types';

/**
 * The emails picked to act on together. Starts over when viewKey changes.
 * Drafts are left out, because those are handled in Gmail.
 */
export function useSelection(emails: EmailSummary[], viewKey: string) {
  const [state, setState] = useState<{ viewKey: string; ids: string[] } | null>(
    null,
  );
  const lastId = useRef('');

  const isActive = state?.viewKey === viewKey;
  const ids = isActive ? state.ids : [];
  const selectable = emails.filter((email) => !isDraft(email));
  const selected = selectable.filter(({ id }) => ids.includes(id));
  const isAllSelected =
    selectable.length > 0 && selected.length === selectable.length;

  const select = (next: string[]) => setState({ viewKey, ids: next });

  return {
    isActive,
    selectable,
    selected,
    isAllSelected,

    start: () => select([]),
    clear: () => setState(null),
    toggleAll: () =>
      select(isAllSelected ? [] : selectable.map(({ id }) => id)),

    /** With isRange, also picks everything since the last one clicked. */
    toggle: (id: string, isRange = false) => {
      const order = selectable.map((email) => email.id);
      const to = order.indexOf(id);
      const from = isRange && ids.length ? order.indexOf(lastId.current) : -1;
      lastId.current = id;

      if (from !== -1) {
        const range = order.slice(Math.min(from, to), Math.max(from, to) + 1);
        select([...new Set([...ids, ...range])]);
        return;
      }
      const next = ids.includes(id)
        ? ids.filter((other) => other !== id)
        : [...ids, id];
      if (next.length > 0) select(next);
      else setState(null);
    },
  };
}

export type Selection = ReturnType<typeof useSelection>;
