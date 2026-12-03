import {
  AlignLeft,
  Bell,
  CalendarDays,
  CircleUserRound,
  Hash,
  House,
  Image,
  KeyRound,
  PanelRight,
  Sparkles,
  SunMoon,
} from 'lucide-react';
import { browser } from 'wxt/browser';

import type { MailViewState } from '@/hooks/useMailView';
import { usePreferences } from '@/hooks/usePreferences';
import { switchOpenMode } from '@/lib/open-mode';
import type { Alerts, Theme } from '@/lib/preferences';
import { TABS } from '@/lib/query';
import { PRIVACY_URL } from '@/lib/website';
import { IconTile } from './IconTile';
import { ProfileHeader } from './ProfileHeader';
import { SelectRow } from './SelectRow';
import { Sheet, SheetGroup } from './Sheet';
import { Switch } from './Switch';
import { TabOrder } from './TabOrder';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Auto' },
];

const ALERTS: { value: Alerts; label: string }[] = [
  { value: 'all', label: 'All email' },
  { value: 'primary', label: 'Primary only' },
  { value: 'off', label: 'Off' },
];

interface SettingsSheetProps {
  mailView: MailViewState;
  onClose: () => void;
}

export function SettingsSheet({ mailView, onClose }: SettingsSheetProps) {
  const { preferences, setPreferences } = usePreferences();

  return (
    <Sheet title="Account and settings" isTitleHidden onClose={onClose}>
      <div className="scroll-slim relative min-h-0 space-y-5 overflow-y-auto px-3 pb-4">
        <ProfileHeader />

        <SheetGroup
          title="Tabs"
          note="Drag to reorder, here or in the tab bar itself."
        >
          <TabOrder mailView={mailView} />
        </SheetGroup>

        <SheetGroup
          title="New email"
          note="No notifications? Allow Google Chrome in your computer's notification settings."
        >
          <SelectRow
            icon={<IconTile icon={Bell} color="red" />}
            label="Notifications"
            value={preferences.alerts}
            options={ALERTS}
            onChange={(alerts) => void setPreferences({ alerts })}
          />
          <Switch
            icon={<IconTile icon={KeyRound} color="amber" />}
            label="Pop-up for one-time codes"
            hint="Opens at the bottom right for 20 seconds."
            checked={preferences.codes}
            onChange={(codes) => void setPreferences({ codes })}
          />
          <Switch
            icon={<IconTile icon={Hash} color="purple" />}
            label="Unread number on the icon"
            checked={preferences.badge}
            onChange={(badge) => void setPreferences({ badge })}
          />
        </SheetGroup>

        <SheetGroup title="Inbox">
          <SelectRow
            icon={<IconTile icon={House} color="blue" />}
            label="Opens on"
            value={preferences.startTab}
            options={TABS.map(({ id, label }) => ({ value: id, label }))}
            onChange={(startTab) => void setPreferences({ startTab })}
          />
          <Switch
            icon={<IconTile icon={CircleUserRound} color="green" />}
            label="Sender icons"
            checked={preferences.avatars}
            onChange={(avatars) => void setPreferences({ avatars })}
          />
          <Switch
            icon={<IconTile icon={AlignLeft} color="amber" />}
            label="Message previews"
            checked={preferences.previews}
            onChange={(previews) => void setPreferences({ previews })}
          />
          <Switch
            icon={<IconTile icon={CalendarDays} color="red" />}
            label="Group by date"
            checked={preferences.dateGroups}
            onChange={(dateGroups) => void setPreferences({ dateGroups })}
          />
        </SheetGroup>

        <SheetGroup
          title="Reading"
          note="Loading pictures can tell the sender that you opened their email. When this is off, you can still show them one email at a time."
        >
          <Switch
            icon={<IconTile icon={Image} color="pink" />}
            label="Always show pictures"
            checked={preferences.pictures}
            onChange={(pictures) => void setPreferences({ pictures })}
          />
        </SheetGroup>

        <SheetGroup title="Appearance">
          <fieldset className="flex min-h-11 items-center gap-3 px-4 py-2">
            <legend className="float-left flex flex-1 items-center gap-3">
              <IconTile icon={SunMoon} color="purple" />
              Theme
            </legend>
            <div className="flex rounded-full bg-line p-0.5">
              {THEMES.map(({ value, label }) => (
                <label
                  key={value}
                  className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium has-checked:bg-white has-checked:text-black has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name="theme"
                    checked={preferences.theme === value}
                    onChange={() => void setPreferences({ theme: value })}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <Switch
            icon={<IconTile icon={Sparkles} color="teal" />}
            label="Glass effect"
            checked={preferences.glass}
            onChange={(glass) => void setPreferences({ glass })}
          />
        </SheetGroup>

        <SheetGroup
          title="Window"
          note="Off opens a small popup under the icon instead."
        >
          <Switch
            icon={<IconTile icon={PanelRight} color="grey" />}
            label="Fill the right side"
            checked={preferences.sidePanel}
            onChange={(sidePanel) => {
              void setPreferences({ sidePanel });
              void switchOpenMode(sidePanel);
            }}
          />
        </SheetGroup>

        <p className="text-center text-xs text-muted">
          Quick Mail {browser.runtime.getManifest().version}, made by{' '}
          <a
            href="https://github.com/Miftah-Fentaw"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-accent hover:underline"
          >
            Miftah Fentaw
          </a>
          <br />
          <a
            href={PRIVACY_URL}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-accent hover:underline"
          >
            Privacy policy
          </a>
          <br />
          Not made or endorsed by Google
        </p>
      </div>
    </Sheet>
  );
}
