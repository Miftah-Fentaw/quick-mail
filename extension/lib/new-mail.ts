/** Looks for new email in the background, for the badge and notifications. */
import { storage } from 'wxt/utils/storage';

import { accountItem } from './auth';
import { showSignInNeeded, showUnread } from './badge';
import { closeCodeWindow, openCodeWindow } from './code-window';
import {
  getArrivals,
  getEmail,
  getEmailSummary,
  getHistoryId,
  getUnreadCount,
} from './gmail';
import { clearNotifications, notifyAbout } from './notifications';
import { findOneTimeCode } from './one-time-code';
import { getPreferences, type Preferences } from './preferences';
import { GmailError, type EmailDetail, type EmailSummary } from './types';

/** Loading each email costs quota, and one notification can't show more. */
const MAX_LOADED = 10;

/** Older codes have often expired, for example after the computer slept. */
const CODE_LIFETIME = 10 * 60_000;

const OTHER_CATEGORIES = [
  'CATEGORY_PROMOTIONS',
  'CATEGORY_SOCIAL',
  'CATEGORY_UPDATES',
  'CATEGORY_FORUMS',
];

/**
 * How far into Gmail's log of changes we have looked. It moves on whenever
 * anything in the mailbox changes. Forgotten when Chrome closes, so starting
 * Chrome doesn't announce everything that came in overnight.
 */
export const historyItem = storage.defineItem<string | null>(
  'session:historyId',
  { fallback: null },
);

type Wishes = Pick<Preferences, 'alerts' | 'codes'>;

/** It may have been read or moved on another device by now. */
const isStillNew = (email: EmailSummary) =>
  email.unread && email.labelIds.includes('INBOX');

const isWanted = (email: EmailSummary, { alerts }: Wishes) =>
  alerts === 'all' ||
  (alerts === 'primary' &&
    !OTHER_CATEGORIES.some((label) => email.labelIds.includes(label)));

/** Null when the email was deleted in the meantime. */
async function getWithText(id: string): Promise<EmailDetail | null> {
  try {
    return await getEmail(id);
  } catch (error) {
    if (error instanceof GmailError && error.detail === 'notFound') return null;
    throw error;
  }
}

/** Opens a window for the newest code. Returns the email it is from, if any. */
async function showCode(emails: EmailDetail[]): Promise<string | null> {
  const recent = emails
    .filter(({ date }) => Date.now() - date < CODE_LIFETIME)
    .sort((a, b) => b.date - a.date);
  for (const email of recent) {
    const code = findOneTimeCode(email);
    if (!code) continue;
    const isShown = await openCodeWindow({ code, sender: email.from.name });
    return isShown ? email.id : null;
  }
  return null;
}

async function announceArrivals(wishes: Wishes): Promise<void> {
  const { alerts, codes } = wishes;
  const lastId = await historyItem.getValue();
  const arrivals = lastId ? await getArrivals(lastId) : null;
  if (!arrivals) {
    // The first look, or so long ago that Gmail no longer has the log.
    await historyItem.setValue(await getHistoryId());
    return;
  }

  const ids =
    alerts === 'off' && !codes ? [] : arrivals.ids.slice(0, MAX_LOADED);
  // The text takes no more quota than the summary alone.
  const withText = await Promise.all(codes ? ids.map(getWithText) : []);
  const loaded = codes
    ? withText
    : await Promise.all(ids.map(getEmailSummary));
  // Before notifying, so that nothing is ever announced twice.
  await historyItem.setValue(arrivals.historyId);

  const shownId = await showCode(
    withText.filter((email) => email !== null).filter(isStillNew),
  );
  const emails = loaded
    .filter((email) => email !== null)
    .filter(
      (email) =>
        // A notification could cover the window, and says the same.
        email.id !== shownId && isStillNew(email) && isWanted(email, wishes),
    );
  const notLoaded = arrivals.ids.length - loaded.length;
  if (emails.length > 0) await notifyAbout(emails, emails.length + notLoaded);
}

async function check(): Promise<void> {
  if (!(await accountItem.getValue())) return;
  const { badge, alerts, codes } = await getPreferences();
  if (!badge && alerts === 'off' && !codes) {
    // Turning them on again shouldn't announce what came in meanwhile.
    await historyItem.setValue(null);
    await showUnread(0);
    return;
  }

  try {
    await showUnread(await getUnreadCount());
    await announceArrivals({ alerts, codes });
  } catch (error) {
    if (error instanceof GmailError && error.kind === 'auth') {
      await showSignInNeeded();
    }
    // Anything else, such as being offline, is tried again in a minute.
  }
}

let running: Promise<void> | null = null;

export function checkMail(): Promise<void> {
  running ??= check().finally(() => {
    running = null;
  });
  return running;
}

/** After signing out, or before looking at another account. */
export async function forgetMail(): Promise<void> {
  await running;
  await historyItem.setValue(null);
  await showUnread(0);
  await clearNotifications();
  await closeCodeWindow();
}
