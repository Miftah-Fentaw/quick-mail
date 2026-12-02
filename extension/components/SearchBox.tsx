import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState, type KeyboardEvent, type Ref } from 'react';

import { completeOperator, suggestOperators } from '@/lib/search-operators';
import { IconButton } from './IconButton';
import { Lens } from './Lens';

interface SearchBoxProps {
  ref: Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
  filterCount: number;
  onOpenFilters: () => void;
}

export function SearchBox({
  ref,
  value,
  onChange,
  filterCount,
  onOpenFilters,
}: SearchBoxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const suggestions = isOpen ? suggestOperators(value) : [];

  const change = (next: string) => {
    onChange(next);
    setIsOpen(true);
    setHighlighted(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const count = suggestions.length;
    if (event.key === 'Escape' && (count > 0 || value)) {
      // Escape would otherwise close the whole popup.
      event.preventDefault();
      event.stopPropagation();
      if (count > 0) setIsOpen(false);
      else onChange('');
    } else if (event.key === 'ArrowDown' && count > 0) {
      event.preventDefault();
      setHighlighted((highlighted + 1) % count);
    } else if (event.key === 'ArrowUp' && count > 0) {
      event.preventDefault();
      setHighlighted(highlighted <= 0 ? count - 1 : highlighted - 1);
    } else if (event.key === 'Enter') {
      const choice = suggestions[highlighted];
      if (choice) change(completeOperator(value, choice.token));
      else setIsOpen(false);
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <div className="glass relative flex h-10 items-center rounded-full pr-1 pl-3.5 has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-2 has-[input:focus]:outline-accent">
        <Lens />
        <Search size={16} aria-hidden className="shrink-0 text-muted" />
        <input
          ref={ref}
          type="text"
          role="combobox"
          aria-label="Search mail"
          aria-autocomplete="list"
          aria-expanded={suggestions.length > 0}
          aria-controls="search-suggestions"
          aria-activedescendant={
            suggestions[highlighted] ? `suggestion-${highlighted}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          placeholder="Search mail"
          value={value}
          onChange={(event) => change(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => setIsOpen(false)}
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 outline-none"
        />
        {value && (
          <IconButton label="Clear search" icon={X} onClick={() => onChange('')} />
        )}
        <span className="relative">
          <IconButton
            label={filterCount ? `Filters, ${filterCount} on` : 'Filters'}
            icon={SlidersHorizontal}
            onClick={onOpenFilters}
            className={filterCount ? 'bg-accent-soft text-accent' : ''}
          />
          {filterCount > 0 && (
            <span
              aria-hidden
              className="pointer-events-none absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-tint px-1 text-[10px] font-bold text-on-tint"
            >
              {filterCount}
            </span>
          )}
        </span>
      </div>

      {suggestions.length > 0 && (
        <ul
          id="search-suggestions"
          role="listbox"
          aria-label="Search operators"
          className="glass glass-heavy absolute inset-x-0 top-full z-30 mt-2 rounded-[20px] p-1.5"
        >
          {suggestions.map(({ token, hint }, index) => (
            <li
              key={token}
              id={`suggestion-${index}`}
              role="option"
              aria-selected={index === highlighted}
              // Keeps focus in the input.
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setHighlighted(index)}
              onClick={() => change(completeOperator(value, token))}
              className="flex cursor-pointer items-baseline gap-3 rounded-[14px] px-3 py-1.5 aria-selected:bg-line"
            >
              <span className="font-medium">{token}</span>
              <span className="ml-auto truncate text-xs text-muted">{hint}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
