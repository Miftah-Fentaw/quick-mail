import { useEffect, useState } from 'react';
import { storage } from 'wxt/utils/storage';

import type { MailView } from '@/lib/query';

export interface SavedView {
  id: string;
  name: string;
  view: MailView;
}

const savedViewsItem = storage.defineItem<SavedView[]>('local:savedViews', {
  fallback: [],
});

/** Filters the user pinned as tabs, kept in chrome.storage. */
export function useSavedViews() {
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);

  useEffect(() => {
    void savedViewsItem.getValue().then(setSavedViews);
    return savedViewsItem.watch(setSavedViews);
  }, []);

  const update = (next: SavedView[]) => {
    setSavedViews(next);
    void savedViewsItem.setValue(next);
  };

  return {
    savedViews,
    saveView: (name: string, view: MailView) =>
      update([...savedViews, { id: crypto.randomUUID(), name, view }]),
    removeView: (id: string) =>
      update(savedViews.filter((saved) => saved.id !== id)),
  };
}
