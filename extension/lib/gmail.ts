/** Gmail API client. Talks to gmail.googleapis.com and nothing else. */
import { discardToken, getToken } from './auth';
import { toDetail, toSummary, type GmailMessage } from './gmail-parse';
import type { LabelRequest } from './mail-actions';
import {
  GmailError,
  type Account,
  type EmailDetail,
  type EmailSummary,
  type InlineImage,
  type Label,
} from './types';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';
const PAGE_SIZE = 15;
const MAX_RETRIES = 2;
const TIMEOUT = 20_000;

const RATE_LIMITS = ['rateLimitExceeded', 'userRateLimitExceeded'];

type Params = Record<string, string | string[] | undefined>;

function buildUrl(path: string, params: Params): string {
  const url = new URL(`${API}/${path}`);
  for (const [name, value] of Object.entries(params)) {
    for (const item of [value ?? []].flat()) url.searchParams.append(name, item);
  }
  return url.href;
}

async function send(
  url: string,
  token: string,
  signal?: AbortSignal,
  body?: unknown,
): Promise<Response> {
  const timeout = AbortSignal.timeout(TIMEOUT);
  try {
    return await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'omit',
      // Keeps email out of the browser's disk cache.
      cache: 'no-store',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timeout.aborted) throw new GmailError('unknown', 'timeout');
    throw new GmailError('offline');
  }
}

async function toError(response: Response): Promise<GmailError> {
  const body = await response.json().catch(() => null);
  const reason: string =
    body?.error?.errors?.[0]?.reason ??
    body?.error?.status ??
    `HTTP ${response.status}`;

  if (response.status === 429 || RATE_LIMITS.includes(reason)) {
    return new GmailError('busy', reason);
  }
  if (response.status === 401 || reason === 'insufficientPermissions') {
    return new GmailError('auth', reason);
  }
  return new GmailError('unknown', reason);
}

async function request<T>(
  path: string,
  params: Params = {},
  signal?: AbortSignal,
  body?: unknown,
  oneTimeToken?: string,
): Promise<T> {
  const url = buildUrl(path, params);
  let triedNewToken = false;

  for (let attempt = 0; ; attempt++) {
    const token = oneTimeToken ?? (await getToken());
    const response = await send(url, token, signal, body);
    if (response.status === 204) return undefined as T;
    if (response.ok) return response.json();

    if (response.status === 401 && !oneTimeToken && !triedNewToken) {
      triedNewToken = true;
      await discardToken(token);
      continue;
    }

    const error = await toError(response);
    const canRetry = error.kind === 'busy' || response.status >= 500;
    if (!canRetry || attempt >= MAX_RETRIES) throw error;
    await new Promise((resolve) =>
      setTimeout(resolve, 500 * 2 ** attempt + Math.random() * 250),
    );
    signal?.throwIfAborted();
  }
}

export async function getAccount(): Promise<Account> {
  const profile = await request<{ emailAddress: string }>('profile');
  return { email: profile.emailAddress };
}

/** Checks a temporary OAuth token without putting it in Chrome's auth cache. */
export async function getAccountWithToken(token: string): Promise<Account> {
  const profile = await request<{ emailAddress: string }>(
    'profile',
    {},
    undefined,
    undefined,
    token,
  );
  return { email: profile.emailAddress };
}

/** Finds emails, newest first. Gmail only returns IDs here, not the emails. */
export async function searchEmails(
  query: string,
  pageToken?: string,
  signal?: AbortSignal,
): Promise<{ ids: string[]; nextPageToken?: string }> {
  const result = await request<{
    messages?: { id: string }[];
    nextPageToken?: string;
  }>(
    'messages',
    {
      q: query || undefined,
      maxResults: String(PAGE_SIZE),
      pageToken,
      // Gmail leaves these out unless asked, even for "in:trash".
      includeSpamTrash: /\bin:(spam|trash|anywhere)\b/i.test(query)
        ? 'true'
        : undefined,
    },
    signal,
  );
  return {
    ids: result.messages?.map((message) => message.id) ?? [],
    nextPageToken: result.nextPageToken,
  };
}

/** Null when the email was deleted after the search found it. */
export async function getEmailSummary(
  id: string,
): Promise<EmailSummary | null> {
  try {
    const message = await request<GmailMessage>(`messages/${id}`, {
      format: 'metadata',
      metadataHeaders: ['From', 'To', 'Subject', 'Content-Type'],
      fields: 'id,threadId,labelIds,snippet,internalDate,payload/headers',
    });
    return toSummary(message);
  } catch (error) {
    if (error instanceof GmailError && error.detail === 'notFound') return null;
    throw error;
  }
}

export async function getEmail(
  id: string,
  signal?: AbortSignal,
): Promise<EmailDetail> {
  return toDetail(
    await request<GmailMessage>(`messages/${id}`, { format: 'full' }, signal),
  );
}

/** As a data URL, so showing it takes no further request. */
export async function getInlineImage(
  emailId: string,
  { attachmentId, mimeType }: InlineImage,
  signal?: AbortSignal,
): Promise<string> {
  const { data } = await request<{ data: string }>(
    `messages/${emailId}/attachments/${attachmentId}`,
    {},
    signal,
  );
  const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
  return `data:${mimeType};base64,${base64}`;
}

export async function getUnreadCount(): Promise<number> {
  const inbox = await request<{ messagesUnread?: number }>('labels/INBOX');
  return inbox.messagesUnread ?? 0;
}

/** Where Gmail's log of changes is now. */
export async function getHistoryId(): Promise<string> {
  const { historyId } = await request<{ historyId: string }>('profile');
  return historyId;
}

/** Unread email that reached the inbox since then. Null if that is too old. */
export async function getArrivals(
  startHistoryId: string,
): Promise<{ ids: string[]; historyId: string } | null> {
  try {
    const { history = [], historyId } = await request<{
      historyId: string;
      history?: {
        messagesAdded?: { message: { id: string; labelIds?: string[] } }[];
      }[];
    }>('history', {
      startHistoryId,
      historyTypes: 'messageAdded',
      labelId: 'INBOX',
    });
    const ids = history
      .flatMap(({ messagesAdded = [] }) => messagesAdded)
      .filter(({ message }) =>
        ['INBOX', 'UNREAD'].every((label) => message.labelIds?.includes(label)),
      )
      .map(({ message }) => message.id);
    return { ids: [...new Set(ids)], historyId };
  } catch (error) {
    if (error instanceof GmailError && error.detail === 'notFound') return null;
    throw error;
  }
}

/** The user's own labels, without Gmail's built-in ones. */
export async function listLabels(): Promise<Label[]> {
  const { labels = [] } = await request<{
    labels?: (Label & { type: string })[];
  }>('labels');
  return labels
    .filter((label) => label.type === 'user')
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Takes up to 1,000 emails per request. */
export async function changeLabels(requests: LabelRequest[]): Promise<void> {
  for (const { ids, add, remove } of requests) {
    await request('messages/batchModify', {}, undefined, {
      ids,
      addLabelIds: add,
      removeLabelIds: remove,
    });
  }
}
