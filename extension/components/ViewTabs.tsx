import { ListChecks, RotateCw } from 'lucide-react';
import { useEffect, useRef } from 'react';

import type { MailViewState } from '@/hooks/useMailView';
import { useReorder } from '@/hooks/useReorder';
import { GlassGroup, IconButton } from './IconButton';
import { Lens } from './Lens';

interface ViewTabsProps {
  mailView: MailViewState;
  unreadCount: number | undefined;
  isRefreshing: boolean;
  onRefresh: () => void;
  /** Undefined when there is nothing to select. */
  onSelect?: () => void;
}

export function ViewTabs({
  mailView,
  unreadCount,
  isRefreshing,
  onRefresh,
  onSelect,
}: ViewTabsProps) {
  const { tabs } = mailView;
  const currentId = tabs.find((tab) => tab.isCurrent)?.id;
  const navRef = useRef<HTMLElement>(null);
  const reorder = useReorder({
    ids: tabs.filter((tab) => !tab.isPinned).map((tab) => tab.id),
    axis: 'x',
    onReorder: mailView.reorderTabs,
  });

  // Tabs can sit past the edge.
  useEffect(() => {
    const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    navRef.current?.querySelector('[aria-current]')?.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: isReduced ? 'auto' : 'smooth',
    });
  }, [currentId]);

  // A mouse wheel only turns up and down, so use that to reach them.
  useEffect(() => {
    const nav = navRef.current!;
    const onWheel = (event: WheelEvent) => {
      if (nav.scrollWidth <= nav.clientWidth) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      nav.scrollLeft += event.deltaY;
    };
    nav.addEventListener('wheel', onWheel, { passive: false });
    return () => nav.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <div className="glass relative min-w-0 rounded-full p-1">
        <Lens />
        <nav
          ref={navRef}
          aria-label="Mail views"
          data-reordering={reorder.isReordering || undefined}
          className="fade-edges relative flex scroll-px-9 overflow-x-auto rounded-full [scrollbar-width:none]"
        >
          <span aria-hidden className="tab-highlight" />
          {tabs.map(({ id, label, isCurrent, isPinned }) => (
            <button
              key={id}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => mailView.selectTab(id)}
              className={`tab relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 font-medium whitespace-nowrap data-moving:z-10 data-moving:cursor-grabbing ${
                isCurrent ? 'text-accent' : 'text-muted hover:text-ink'
              }`}
              {...(!isPinned && reorder.itemProps(id))}
            >
              <span className="max-w-32 truncate">{label}</span>
              {id === 'unread' && !!unreadCount && (
                <span className="rounded-full bg-tint px-1.5 text-[11px] font-semibold text-on-tint tabular-nums">
                  {unreadCount > 999 ? '999+' : unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
      <span className="flex-1" />
      <GlassGroup>
        <IconButton
          label="Select emails"
          icon={ListChecks}
          disabled={!onSelect}
          onClick={onSelect}
        />
        <IconButton
          label="Refresh"
          icon={RotateCw}
          onClick={onRefresh}
          iconClassName={
            isRefreshing ? 'animate-spin motion-reduce:animate-none' : ''
          }
        />
      </GlassGroup>
    </div>
  );
}
