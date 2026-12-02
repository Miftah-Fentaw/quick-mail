import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import * as gmail from '@/lib/gmail';
import { mapLimit } from '@/lib/map-limit';
import type { Tab } from '@/lib/query';
import type { EmailDetail, EmailPage, EmailSummary } from '@/lib/types';

/**
 * Loading one email's summary costs four times as much quota as a search, so
 * summaries are reused when the same email shows up in another tab or search.
 */
const SUMMARY_STALE_TIME = 30_000;
const MAX_PARALLEL = 8;

/** The side panel can stay open all day, so keep it up to date. */
const REFRESH_INTERVAL = 60_000;

async function fetchPage(
  queryClient: QueryClient,
  query: string,
  pageToken: string | undefined,
  signal: AbortSignal,
): Promise<EmailPage> {
  const { ids, nextPageToken } = await gmail.searchEmails(
    query,
    pageToken,
    signal,
  );
  const emails = await mapLimit(
    ids,
    MAX_PARALLEL,
    (id) =>
      queryClient.fetchQuery({
        queryKey: ['mail', 'summary', id],
        queryFn: () => gmail.getEmailSummary(id),
        staleTime: SUMMARY_STALE_TIME,
      }),
    signal,
  );
  return {
    emails: emails.filter((email): email is EmailSummary => email !== null),
    nextPageToken,
  };
}

export function useEmailList(tab: Tab, query: string) {
  const queryClient = useQueryClient();
  return useInfiniteQuery({
    queryKey: ['mail', 'list', tab, query],
    queryFn: ({ pageParam, signal }) =>
      fetchPage(queryClient, query, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextPageToken,
    refetchInterval: REFRESH_INTERVAL,
    // Keep results on screen while refining a search, but not across tabs.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === tab ? previous : undefined,
  });
}

/**
 * The open email, which can leave the list while it is open, or never have been
 * in it when it was opened from a notification. Null when it was deleted.
 */
export function useOpenEmail(
  id: string | null,
  fromList: EmailSummary | undefined,
  listUpdatedAt: number,
) {
  return useQuery({
    queryKey: ['mail', 'summary', id],
    queryFn: () => gmail.getEmailSummary(id!),
    enabled: id !== null,
    initialData: fromList,
    initialDataUpdatedAt: listUpdatedAt,
    // Refreshing the list and changing the email both update this.
    staleTime: Infinity,
  });
}

export function useEmail(id: string) {
  return useQuery({
    queryKey: ['mail', 'detail', id],
    queryFn: ({ signal }) => gmail.getEmail(id, signal),
    // The content of an email never changes.
    staleTime: Infinity,
  });
}

/** Pictures that came with the email, by the name its HTML uses for them. */
export function useInlineImages({ id, inlineImages }: EmailDetail) {
  return useQuery({
    queryKey: ['mail', 'inline-images', id],
    queryFn: async ({ signal }) => {
      const urls = await mapLimit(
        inlineImages,
        MAX_PARALLEL,
        (image) => gmail.getInlineImage(id, image, signal),
        signal,
      );
      return Object.fromEntries(
        inlineImages.map(({ contentId }, index) => [contentId, urls[index]!]),
      );
    },
    enabled: inlineImages.length > 0,
    staleTime: Infinity,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ['mail', 'unread-count'],
    queryFn: gmail.getUnreadCount,
    refetchInterval: REFRESH_INTERVAL,
  });
}

export function useLabels() {
  return useQuery({
    queryKey: ['mail', 'labels'],
    queryFn: gmail.listLabels,
    staleTime: 5 * 60_000,
  });
}
