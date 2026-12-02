import { browser } from 'wxt/browser';

import { getPreferences } from './preferences';

async function setBadge(text: string, color: string, title: string) {
  await Promise.all([
    browser.action.setBadgeText({ text }),
    browser.action.setBadgeBackgroundColor({ color }),
    browser.action.setBadgeTextColor({ color: '#ffffff' }),
    browser.action.setTitle({ title }),
  ]);
}

/** The number on the toolbar icon, unless the user turned it off. */
export async function showUnread(count: number): Promise<void> {
  const { badge } = await getPreferences();
  if (!badge || count === 0) {
    await setBadge('', '#d93025', 'Quick Mail');
    return;
  }
  await setBadge(
    count > 999 ? '999+' : String(count),
    '#d93025',
    `Quick Mail: ${count.toLocaleString()} unread`,
  );
}

/** Without this, the icon would look as if no new email had arrived. */
export const showSignInNeeded = () =>
  setBadge('!', '#b06000', 'Quick Mail: sign in again to see new email');
