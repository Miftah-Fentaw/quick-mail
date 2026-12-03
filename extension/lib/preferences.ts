import { storage } from 'wxt/utils/storage';

import type { Tab } from './query';

export type Theme = 'system' | 'light' | 'dark';
/** Which new email gets a notification. */
export type Alerts = 'all' | 'primary' | 'off';

export interface Preferences {
  /** Docked on the right of the window, instead of a small popup. */
  sidePanel: boolean;
  theme: Theme;
  glass: boolean;
  avatars: boolean;
  previews: boolean;
  dateGroups: boolean;
  /** Pictures from the web tell the sender that their email was opened. */
  pictures: boolean;
  /** The unread number on the toolbar icon. */
  badge: boolean;
  alerts: Alerts;
  /** The small window that opens when a one-time code comes in. */
  codes: boolean;
  startTab: Tab;
  /** Tab IDs, without the pinned ones, which always come first. */
  tabOrder: string[];
}

const DEFAULTS: Preferences = {
  sidePanel: true,
  theme: 'light',
  glass: true,
  avatars: true,
  previews: true,
  dateGroups: true,
  pictures: false,
  badge: true,
  alerts: 'all',
  codes: true,
  startTab: 'inbox',
  tabOrder: [],
};

/** Only what the user changed, so new preferences pick up their defaults. */
const changesItem = storage.defineItem<Partial<Preferences>>(
  'local:preferences',
  { fallback: {} },
);

export async function getPreferences(): Promise<Preferences> {
  return { ...DEFAULTS, ...(await changesItem.getValue()) };
}

export async function savePreferences(
  patch: Partial<Preferences>,
): Promise<void> {
  await changesItem.setValue({ ...(await changesItem.getValue()), ...patch });
}

export const watchPreferences = (
  onChange: (preferences: Preferences) => void,
) => changesItem.watch((changes) => onChange({ ...DEFAULTS, ...changes }));
