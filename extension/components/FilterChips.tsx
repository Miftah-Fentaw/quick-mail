import { Bookmark, BookmarkX, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import type { MailViewState } from '@/hooks/useMailView';
import { activeFilters } from '@/lib/query';
import { primaryButton } from './StatusMessage';

const textButton =
  'inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-accent hover:bg-accent-soft';

/** The filters in effect, with a way to drop them or save them as a tab. */
export function FilterChips({ mailView }: { mailView: MailViewState }) {
  const { view, activeSaved } = mailView;
  const [isNaming, setIsNaming] = useState(false);
  const [name, setName] = useState('');

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    mailView.saveCurrent(name.trim());
    setIsNaming(false);
    setName('');
  };

  if (isNaming) {
    return (
      <form
        onSubmit={save}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          setIsNaming(false);
        }}
        className="flex items-center gap-2"
      >
        <input
          autoFocus
          aria-label="Tab name"
          placeholder="Name this tab"
          maxLength={40}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="card h-9 min-w-0 flex-1 rounded-full px-4 outline-none focus:shadow-[inset_0_0_0_2px_var(--accent)]"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className={`${primaryButton} disabled:opacity-50`}
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setIsNaming(false)}
          className={textButton}
        >
          Cancel
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-start gap-2 pl-1">
      <ul
        aria-label="Active filters"
        className="scroll-slim flex max-h-15 min-w-0 flex-1 flex-wrap gap-1 overflow-y-auto"
      >
        {activeFilters(view).map((filter) => (
          <li key={filter.id} className="max-w-full">
            <button
              type="button"
              title={`Remove filter: ${filter.label}`}
              onClick={() => mailView.patchFilters(filter.reset)}
              className="flex h-7 max-w-full items-center gap-1 rounded-full bg-accent-soft pr-2 pl-3 text-xs font-medium text-accent"
            >
              <span className="truncate">{filter.label}</span>
              <X size={12} aria-hidden className="shrink-0" />
            </button>
          </li>
        ))}
      </ul>
      {activeSaved ? (
        <button
          type="button"
          onClick={() => mailView.removeSaved(activeSaved.id)}
          className={textButton}
        >
          <BookmarkX size={13} aria-hidden />
          Remove tab
        </button>
      ) : (
        <span className="flex shrink-0">
          <button
            type="button"
            onClick={() => setIsNaming(true)}
            className={textButton}
          >
            <Bookmark size={13} aria-hidden />
            Save as tab
          </button>
          <button type="button" onClick={mailView.clear} className={textButton}>
            Clear
          </button>
        </span>
      )}
    </div>
  );
}
