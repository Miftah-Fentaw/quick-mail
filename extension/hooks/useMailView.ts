import { useState } from 'react';

import {
  activeFilters,
  buildQuery,
  EMPTY_FILTERS,
  PINNED_TABS,
  TABS,
  type Filters,
  type MailView,
  type Tab,
} from '@/lib/query';
import { usePreferences } from './usePreferences';
import { useSavedViews } from './useSavedViews';

export interface MailTab {
  /** A built-in tab, or the ID of a saved one. */
  id: string;
  label: string;
  isCurrent: boolean;
  /** Stays in front and can't be moved. */
  isPinned: boolean;
}

const START: MailView = { tab: 'inbox', search: '', filters: EMPTY_FILTERS };

const isSameView = (a: MailView, b: MailView) =>
  a.tab === b.tab && buildQuery(a) === buildQuery(b);

/** Pinned tabs go first, and tabs the user has not placed yet go last. */
function sortTabs(tabs: MailTab[], order: string[]): MailTab[] {
  const placeOf = ({ id, isPinned }: MailTab) => {
    if (isPinned) return -1;
    const index = order.indexOf(id);
    return index === -1 ? order.length : index;
  };
  return tabs.toSorted((a, b) => placeOf(a) - placeOf(b));
}

/** What the list is showing: tab, search text and filters. */
export function useMailView() {
  const { preferences, setPreferences } = usePreferences();
  const [view, setView] = useState<MailView>({
    ...START,
    tab: preferences.startTab,
  });
  const { savedViews, saveView, removeView } = useSavedViews();
  const activeSaved = savedViews.find((saved) => isSameView(saved.view, view));

  const tabs = sortTabs(
    [
      ...TABS.map(({ id, label }) => ({
        id,
        label,
        isCurrent: !activeSaved && view.tab === id,
        isPinned: PINNED_TABS.includes(id),
      })),
      ...savedViews.map((saved) => ({
        id: saved.id,
        label: saved.name,
        isCurrent: saved === activeSaved,
        isPinned: false,
      })),
    ],
    preferences.tabOrder,
  );

  return {
    view,
    tabs,
    activeSaved,
    isFiltered: view.search.trim() !== '' || activeFilters(view).length > 0,

    selectTab: (id: string) => {
      const saved = savedViews.find((candidate) => candidate.id === id);
      if (saved) {
        setView(saved.view);
        return;
      }
      const tab = id as Tab;
      // Keeps filters when switching tabs, except when leaving a saved one.
      setView(activeSaved ? { ...START, tab } : { ...view, tab });
    },
    reorderTabs: (tabOrder: string[]) => void setPreferences({ tabOrder }),

    setSearch: (search: string) => setView({ ...view, search }),
    setFilters: (filters: Filters) => setView({ ...view, filters }),
    patchFilters: (patch: Partial<Filters>) =>
      setView({ ...view, filters: { ...view.filters, ...patch } }),
    showSender: (email: string) =>
      setView({
        tab: 'all',
        search: '',
        filters: { ...EMPTY_FILTERS, from: email },
      }),
    clear: () => setView({ ...START, tab: view.tab }),

    saveCurrent: (name: string) => saveView(name, view),
    removeSaved: (id: string) => {
      removeView(id);
      setView({ ...START, tab: view.tab });
    },
  };
}

export type MailViewState = ReturnType<typeof useMailView>;
