import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import {
  QueryClient,
  type InfiniteData,
  type Query,
} from '@tanstack/react-query';
import type { PersistedClient } from '@tanstack/react-query-persist-client';
import { browser } from 'wxt/browser';

import { accountItem } from './auth';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Run even when offline, so the user sees a message instead of a skeleton.
      networkMode: 'always',
      // lib/gmail.ts already retries the requests where that can help.
      retry: false,
    },
  },
});

const PERSISTED = ['list', 'labels', 'unread-count', 'photo'];

/** Also when the last refresh failed, so there is still something to show. */
export const shouldPersist = (query: Query) =>
  query.state.data !== undefined &&
  PERSISTED.includes(query.queryKey[1] as string);

/**
 * Keeps the first page of each list, so reopening only has to refresh that.
 * Errors are left out, because reopening tries again anyway.
 */
function tidy(client: PersistedClient): PersistedClient {
  const queries = client.clientState.queries.map((saved) => {
    const query = {
      ...saved,
      state: { ...saved.state, status: 'success' as const, error: null },
    };
    if (query.queryKey[1] !== 'list') return query;
    const data = query.state.data as InfiniteData<unknown> | undefined;
    if (!data) return query;
    return {
      ...query,
      state: {
        ...query.state,
        data: {
          pages: data.pages.slice(0, 1),
          pageParams: data.pageParams.slice(0, 1),
        },
      },
    };
  });
  return { ...client, clientState: { ...client.clientState, queries } };
}

/**
 * Remembers lists between openings of the popup. Session storage lives in
 * memory, so email is never written to disk and is gone when Chrome closes.
 */
export const persister = createAsyncStoragePersister({
  key: 'mailCache',
  // The popup can close at any moment, so do not wait long before saving.
  throttleTime: 200,
  storage: {
    getItem: async (key) => {
      const stored = await browser.storage.session.get(key);
      return (stored[key] as string | undefined) ?? null;
    },
    setItem: async (key, value) => {
      // Saving runs a moment late, which can be after signing out.
      if (!(await accountItem.getValue())) return;
      await browser.storage.session.set({ [key]: value });
    },
    removeItem: (key) => browser.storage.session.remove(key),
  },
  serialize: (client) => JSON.stringify(tidy(client)),
});
