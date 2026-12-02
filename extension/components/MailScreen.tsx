import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { useAccount } from '@/hooks/useAccount';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useEmailList, useOpenEmail, useUnreadCount } from '@/hooks/useEmails';
import { useMailView } from '@/hooks/useMailView';
import { useSelection } from '@/hooks/useSelection';
import { showUnread } from '@/lib/badge';
import { neighboursOf } from '@/lib/email';
import { historyItem } from '@/lib/new-mail';
import { openEmailItem } from '@/lib/notifications';
import { activeFilters, buildQuery } from '@/lib/query';
import { ActionNotice } from './ActionNotice';
import { Avatar } from './Avatar';
import { ComposeButton } from './ComposeButton';
import { EmailList } from './EmailList';
import { EmailView } from './EmailView';
import { FilterChips } from './FilterChips';
import { FilterSheet } from './FilterSheet';
import { RefreshNotice } from './RefreshNotice';
import { SearchBox } from './SearchBox';
import { SelectionBar, SelectionHeader } from './SelectionControls';
import { SettingsSheet } from './SettingsSheet';
import { ThemeButton } from './ThemeButton';
import { ViewTabs } from './ViewTabs';

export function MailScreen() {
  const email = useAccount().account?.email ?? '';
  const mailView = useMailView();
  const { view } = mailView;
  const [openId, setOpenId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'filters' | 'settings' | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const search = useDebouncedValue(view.search);
  const query = buildQuery({ ...view, search });
  const list = useEmailList(view.tab, query);
  const emails = list.data?.pages.flatMap((page) => page.emails) ?? [];
  const unread = useUnreadCount();
  const selection = useSelection(emails, `${view.tab} ${query}`);

  const queryClient = useQueryClient();
  const isRefreshing = useIsFetching({ queryKey: ['mail'] }) > 0;

  const inList = emails.find((candidate) => candidate.id === openId);
  const opened = useOpenEmail(openId, inList, list.dataUpdatedAt);
  const openEmail = inList ?? opened.data ?? undefined;
  const { newer, older } = openEmail ? neighboursOf(openEmail, emails) : {};

  const closeEmail = (next = inList ?? older ?? newer) => {
    setOpenId(null);
    // Wait until the list accepts focus again.
    requestAnimationFrame(() =>
      listRef.current
        ?.querySelector<HTMLElement>(`[data-email-id="${next?.id}"]`)
        ?.focus({ preventScroll: true }),
    );
  };

  // It was deleted for good, or it could not be loaded.
  useEffect(() => {
    if (openId && !openEmail && !opened.isPending) setOpenId(null);
  }, [openId, openEmail, opened.isPending]);

  useEffect(() => {
    listRef.current?.scrollTo(0, 0);
  }, [view.tab, query]);

  // Changes made here show on the toolbar icon right away.
  useEffect(() => {
    if (unread.data !== undefined) void showUnread(unread.data);
  }, [unread.data]);

  // The background noticed that something changed in Gmail.
  useEffect(
    () =>
      historyItem.watch((id, previousId) => {
        if (!id || !previousId) return;
        void queryClient.invalidateQueries({ queryKey: ['mail', 'list'] });
        void queryClient.invalidateQueries({
          queryKey: ['mail', 'unread-count'],
        });
      }),
    [queryClient],
  );

  useEffect(() => {
    const open = (id: string | null) => {
      if (!id) return;
      void openEmailItem.setValue(null);
      setSheet(null);
      selection.clear();
      setOpenId(id);
    };
    void openEmailItem.getValue().then(open);
    return openEmailItem.watch(open);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isTyping = (event.target as HTMLElement).matches(
        'input, select, textarea',
      );
      if (event.key === 'Escape' && openEmail) {
        // Step back instead of closing the popup.
        event.preventDefault();
        closeEmail();
      } else if (event.key === 'Escape' && selection.isActive && !sheet) {
        event.preventDefault();
        selection.clear();
      } else if (event.key === '/' && !isTyping && !openEmail && !sheet) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="relative h-full overflow-hidden">
      <div
        ref={listRef}
        inert={!!openEmail}
        className="scroll-slim flex h-full flex-col overflow-y-auto"
      >
        <h1 className="sr-only">Quick Mail</h1>
        <header className="scroll-edge sticky top-0 z-20 shrink-0 space-y-2 p-3 pb-2">
          <div className="flex items-center gap-2">
            <SearchBox
              ref={searchRef}
              value={view.search}
              onChange={mailView.setSearch}
              filterCount={activeFilters(view).length}
              onOpenFilters={() => setSheet('filters')}
            />
            <ThemeButton />
            <button
              type="button"
              aria-label="Account and settings"
              title="Account and settings"
              onClick={() => setSheet('settings')}
              className="glass relative shrink-0 rounded-full p-0.5 focus-visible:outline-offset-2 active:scale-94 motion-safe:transition-transform"
            >
              <Avatar person={{ name: '', email }} />
            </button>
          </div>
          {selection.isActive ? (
            <SelectionHeader selection={selection} />
          ) : (
            <ViewTabs
              mailView={mailView}
              unreadCount={unread.data}
              isRefreshing={isRefreshing}
              onRefresh={() =>
                void queryClient.invalidateQueries({ queryKey: ['mail'] })
              }
              onSelect={
                selection.selectable.length > 0 ? selection.start : undefined
              }
            />
          )}
          {mailView.isFiltered && <FilterChips mailView={mailView} />}
          {list.isRefetchError && <RefreshNotice error={list.error} />}
        </header>

        {/* Room at the end keeps the last email clear of the compose button. */}
        <main className="flex flex-1 flex-col px-3 pb-20">
          <EmailList
            list={list}
            emails={emails}
            query={query}
            mailView={mailView}
            selection={selection}
            onOpen={setOpenId}
          />
        </main>
      </div>

      {openEmail && (
        <EmailView
          email={openEmail}
          onBack={() => closeEmail()}
          onMoved={() => closeEmail(older ?? newer)}
          onNewer={newer && (() => setOpenId(newer.id))}
          onOlder={older && (() => setOpenId(older.id))}
          onShowSender={(sender) => {
            setOpenId(null);
            mailView.showSender(sender);
          }}
        />
      )}

      {selection.isActive ? (
        <SelectionBar selection={selection} />
      ) : (
        <ComposeButton />
      )}
      <ActionNotice />

      {sheet === 'filters' && (
        <FilterSheet
          view={view}
          onApply={(filters) => {
            mailView.setFilters(filters);
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'settings' && (
        <SettingsSheet mailView={mailView} onClose={() => setSheet(null)} />
      )}
    </div>
  );
}
