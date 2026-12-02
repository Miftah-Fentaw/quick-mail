import { browser } from 'wxt/browser';
import { storage } from 'wxt/utils/storage';

import { changeLabels } from './gmail';
import { LABEL_CHANGES, type MailAction } from './mail-actions';
import { openApp } from './open-mode';
import { getPreferences } from './preferences';
import type { EmailSummary } from './types';

/** The email to show, set by clicking a notification and read by the app. */
export const openEmailItem = storage.defineItem<string | null>(
  'session:openEmail',
  { fallback: null },
);

const BUTTONS: { title: string; action: MailAction }[] = [
  { title: 'Mark as read', action: 'read' },
  { title: 'Archive', action: 'archive' },
];

/**
 * What a click needs to know. It travels in the notification's ID, because
 * Chrome only opens the side panel if we ask before looking anything up.
 */
interface Target {
  /** Undefined when the notification is about several emails. */
  emailId?: string;
  windowId?: number;
  sidePanel: boolean;
}

function readTarget(notificationId: string): Target | null {
  try {
    return JSON.parse(notificationId);
  } catch {
    return null;
  }
}

async function show(
  emailId: string | undefined,
  title: string,
  message: string,
  extra: { eventTime?: number; buttons?: { title: string }[] } = {},
): Promise<void> {
  const { sidePanel } = await getPreferences();
  const lastWindow = await browser.windows
    .getLastFocused({ windowTypes: ['normal'] })
    .catch(() => null);
  const target: Target = { emailId, windowId: lastWindow?.id, sidePanel };
  await browser.notifications.create(JSON.stringify(target), {
    type: 'basic',
    iconUrl: browser.runtime.getURL('/icon/128.png'),
    title,
    message,
    ...extra,
  });
}

/** One notification, however many emails came in. Count can exceed the list. */
export async function notifyAbout(
  emails: EmailSummary[],
  count: number,
): Promise<void> {
  const [email] = emails;
  if (email && count === 1) {
    await show(email.id, email.from.name, `${email.subject}\n${email.snippet}`, {
      eventTime: email.date,
      buttons: BUTTONS.map(({ title }) => ({ title })),
    });
    return;
  }
  const senders = [...new Set(emails.map(({ from }) => from.name))];
  await show(undefined, `${count} new emails`, senders.join(', '));
}

/** Takes away the ones still on screen. They show parts of email. */
export async function clearNotifications(): Promise<void> {
  const shown = await browser.notifications.getAll();
  await Promise.all(
    Object.keys(shown).map((id) => browser.notifications.clear(id)),
  );
  await openEmailItem.setValue(null);
}

/** Has to open the app before anything else. See Target. */
export function openFromNotification(notificationId: string): void {
  const target = readTarget(notificationId);
  if (!target) return;
  void openApp(target.sidePanel, target.windowId);
  void openEmailItem.setValue(target.emailId ?? null);
  void browser.notifications.clear(notificationId);
}

export async function actFromNotification(
  notificationId: string,
  buttonIndex: number,
): Promise<void> {
  const emailId = readTarget(notificationId)?.emailId;
  const button = BUTTONS[buttonIndex];
  if (!emailId || !button) return;
  await browser.notifications.clear(notificationId);
  try {
    await changeLabels([{ ids: [emailId], ...LABEL_CHANGES[button.action] }]);
  } catch {
    await show(emailId, "That didn't work", 'Open the email to try again.');
  }
}
