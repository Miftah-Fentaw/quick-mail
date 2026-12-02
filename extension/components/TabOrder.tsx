import {
  Bookmark,
  FilePen,
  GripVertical,
  Inbox,
  MailOpen,
  Mails,
  Pin,
  Send,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

import type { MailTab, MailViewState } from '@/hooks/useMailView';
import { useReorder } from '@/hooks/useReorder';
import type { Tab } from '@/lib/query';
import { IconTile, type IconTileProps } from './IconTile';

const LOOKS: Record<Tab, IconTileProps> = {
  all: { icon: Mails, color: 'blue' },
  unread: { icon: MailOpen, color: 'red' },
  inbox: { icon: Inbox, color: 'green' },
  starred: { icon: Star, color: 'amber' },
  sent: { icon: Send, color: 'teal' },
  drafts: { icon: FilePen, color: 'purple' },
  spam: { icon: ShieldAlert, color: 'grey' },
};
const SAVED_LOOK: IconTileProps = { icon: Bookmark, color: 'pink' };

const row = 'flex h-11 items-center gap-3 px-4';

function TabName({ tab }: { tab: MailTab }) {
  return (
    <>
      <IconTile {...(LOOKS[tab.id as Tab] ?? SAVED_LOOK)} />
      <span className="min-w-0 flex-1 truncate">{tab.label}</span>
    </>
  );
}

/** The tabs as a list to drag into order, below the pinned ones. */
export function TabOrder({ mailView }: { mailView: MailViewState }) {
  const pinned = mailView.tabs.filter((tab) => tab.isPinned);
  const movable = mailView.tabs.filter((tab) => !tab.isPinned);
  const [announcement, setAnnouncement] = useState('');
  const reorder = useReorder({
    ids: movable.map((tab) => tab.id),
    axis: 'y',
    onReorder: mailView.reorderTabs,
  });

  const onKeyDown = (event: KeyboardEvent, tab: MailTab) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const index = reorder.moveBy(tab.id, event.key === 'ArrowUp' ? -1 : 1);
    setAnnouncement(
      `${tab.label}, position ${pinned.length + index + 1} of ${mailView.tabs.length}`,
    );
  };

  return (
    <>
      <ol className="relative divide-y-[0.5px] divide-line [overflow-anchor:none]">
        {pinned.map((tab) => (
          <li key={tab.id} className={row}>
            <TabName tab={tab} />
            <span className="text-xs text-muted">Pinned</span>
            <Pin size={15} aria-hidden className="mx-1 text-muted" />
          </li>
        ))}
        {movable.map((tab) => (
          <li
            key={tab.id}
            className={`${row} relative cursor-grab pr-3 select-none hover:bg-card-hover data-moving:z-10 data-moving:cursor-grabbing data-moving:rounded-2xl data-moving:border-transparent data-moving:bg-lifted data-moving:shadow-[0_6px_20px_var(--glass-shadow)]`}
            {...reorder.itemProps(tab.id)}
          >
            <TabName tab={tab} />
            <button
              type="button"
              aria-label={`Move ${tab.label}`}
              title="Drag, or use the up and down arrow keys"
              onKeyDown={(event) => onKeyDown(event, tab)}
              className="flex size-8 cursor-[inherit] touch-none items-center justify-center rounded-full text-muted"
            >
              <GripVertical size={17} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
