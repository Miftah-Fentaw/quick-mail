import { ChevronsUpDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

import { useLabels } from '@/hooks/useEmails';
import {
  ATTACHMENT_OPTIONS,
  buildQuery,
  CATEGORY_OPTIONS,
  DATE_OPTIONS,
  EMPTY_FILTERS,
  READ_OPTIONS,
  SIZE_OPTIONS,
  type Filters,
  type MailView,
} from '@/lib/query';
import { Sheet, SheetGroup } from './Sheet';
import { primaryButton, secondaryButton } from './StatusMessage';
import { Switch } from './Switch';

interface FilterSheetProps {
  view: MailView;
  onApply: (filters: Filters) => void;
  onClose: () => void;
}

const control =
  'h-full min-w-0 flex-1 appearance-none bg-transparent outline-none';

function Row({
  label,
  children,
}: {
  label: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex h-11 items-center gap-3 px-4 first:rounded-t-[22px] last:rounded-b-[22px] has-focus-visible:bg-card-hover has-focus-visible:shadow-[inset_0_0_0_2px_var(--accent)]">
      <label htmlFor={id} className="w-22 shrink-0">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

export function FilterSheet({ view, onApply, onClose }: FilterSheetProps) {
  const [draft, setDraft] = useState(view.filters);
  const { data: labels = [] } = useLabels();
  const query = buildQuery({ ...view, filters: draft });

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const textRow = (
    key: 'from' | 'to' | 'subject' | 'words' | 'exclude',
    label: string,
    placeholder: string,
  ) => (
    <Row label={label}>
      {(id) => (
        <input
          id={id}
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={draft[key]}
          onChange={(event) => set(key, event.target.value)}
          className={control}
        />
      )}
    </Row>
  );

  const selectRow = <
    K extends 'read' | 'date' | 'attachment' | 'minSize' | 'category' | 'label',
  >(
    key: K,
    label: string,
    options: { value: Filters[K]; label: string }[],
  ) => (
    <Row label={label}>
      {(id) => (
        <>
          <select
            id={id}
            value={draft[key]}
            onChange={(event) => set(key, event.target.value as Filters[K])}
            className={`${control} -mr-7 truncate pr-7 text-right [text-align-last:right] ${
              draft[key] === EMPTY_FILTERS[key] ? 'text-muted' : 'text-accent'
            }`}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronsUpDown
            size={14}
            aria-hidden
            className="pointer-events-none shrink-0 text-muted"
          />
        </>
      )}
    </Row>
  );

  const dateRow = (key: 'after' | 'before', label: string) => (
    <Row label={label}>
      {(id) => (
        <input
          id={id}
          type="date"
          min={key === 'before' ? draft.after || undefined : undefined}
          max={key === 'after' ? draft.before || undefined : undefined}
          value={draft[key]}
          onChange={(event) => set(key, event.target.value)}
          className={`${control} text-right [&::-webkit-date-and-time-value]:text-right`}
        />
      )}
    </Row>
  );

  return (
    <Sheet title="Filters" onClose={onClose}>
      <form
        aria-label="Filters"
        onSubmit={(event) => {
          event.preventDefault();
          onApply(draft);
        }}
        className="flex min-h-0 flex-col"
      >
        <div className="scroll-slim relative min-h-0 flex-1 space-y-4 overflow-y-auto px-3 pt-1 pb-3">
          <SheetGroup>
            {textRow('from', 'From', 'ada, billing@example.com')}
            {textRow('to', 'To', 'Name or address')}
            {textRow('subject', 'Subject', 'Words in the subject')}
            {textRow('words', 'Has words', 'Anywhere in the email')}
            {textRow('exclude', "Doesn't have", 'sale, "free delivery"')}
          </SheetGroup>

          <SheetGroup>
            {selectRow('date', 'Date', DATE_OPTIONS)}
            {draft.date === 'custom' && (
              <>
                {dateRow('after', 'From date')}
                {dateRow('before', 'To date')}
              </>
            )}
            {selectRow('attachment', 'Attachment', ATTACHMENT_OPTIONS)}
            {selectRow('minSize', 'Size', SIZE_OPTIONS)}
            {selectRow('category', 'Category', CATEGORY_OPTIONS)}
            {selectRow('label', 'Label', [
              { value: '', label: 'Any label' },
              ...labels.map(({ name }) => ({ value: name, label: name })),
            ])}
          </SheetGroup>

          <SheetGroup>
            {view.tab !== 'unread' && selectRow('read', 'Status', READ_OPTIONS)}
            {view.tab !== 'starred' && (
              <Switch
                label="Starred only"
                checked={draft.starred}
                onChange={(checked) => set('starred', checked)}
              />
            )}
            <Switch
              label="Important only"
              checked={draft.important}
              onChange={(checked) => set('important', checked)}
            />
          </SheetGroup>
        </div>

        <footer className="shrink-0 border-t-[0.5px] border-line px-4 pt-2.5 pb-4">
          <p
            title={query}
            className="mb-2 truncate text-center font-mono text-[11px] text-muted"
          >
            {query || 'All mail'}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDraft(EMPTY_FILTERS)}
              className={`${secondaryButton} h-10 px-5`}
            >
              Reset
            </button>
            <button type="submit" className={`${primaryButton} h-10 flex-1`}>
              Show results
            </button>
          </div>
        </footer>
      </form>
    </Sheet>
  );
}
