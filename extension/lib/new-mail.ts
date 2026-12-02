/** Looks for new email in the background, for the badge and notifications. */
import { storage } from 'wxt/utils/storage';

import { accountItem } from './auth';
import { showSignInNeeded, showUnread } from './badge';
import {
  getArrivals,
  getEmailSummary,
  getHistoryId,
  getUnreadCount,
} from './gmail';
import { clearNotifications, notifyAbout } from './notifications';
import { getPreferences, type Alerts } from './preferences';
import { GmailError, type EmailSummary } from './types';

/** Loading each email costs quota, and one notification can't show more. */
const MAX_LOADED = 10;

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

const isWanted = (email: EmailSummary | null, alerts: Alerts) =>
  email !== null &&
  // It may have been read or moved on another device by now.
  email.unread &&
  email.labelIds.includes('INBOX') &&
  (alerts === 'all' ||
    !OTHER_CATEGORIES.some((label) => email.labelIds.includes(label)));

async function announceArrivals(alerts: Alerts): Promise<void> {
  const lastId = await historyItem.getValue();
  const arrivals = lastId ? await getArrivals(lastId) : null;
  if (!arrivals) {
    // The first look, or so long ago that Gmail no longer has the log.
    await historyItem.setValue(await getHistoryId());
    return;
  }

  const loaded = await Promise.all(
    alerts === 'off'
      ? []
      : arrivals.ids.slice(0, MAX_LOADED).map(getEmailSummary),
  );
  // Before notifying, so that nothing is ever announced twice.
  await historyItem.setValue(arrivals.historyId);

  const emails = loaded.filter((email): email is EmailSummary =>
    isWanted(email, alerts),
  );
  const notLoaded = arrivals.ids.length - loaded.length;
  if (emails.length > 0) await notifyAbout(emails, emails.length + notLoaded);
}

async function check(): Promise<void> {
  if (!(await accountItem.getValue())) return;
  const { badge, alerts } = await getPreferences();
  if (!badge && alerts === 'off') {
    // Turning them on again shouldn't announce what came in meanwhile.
    await historyItem.setValue(null);
    await showUnread(0);
    return;
  }

  try {
    await showUnread(await getUnreadCount());
    await announceArrivals(alerts);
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
}
