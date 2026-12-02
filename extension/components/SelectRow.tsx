import { ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';

interface SelectRowProps<T extends string> {
  icon: ReactNode;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A settings row with a few choices. */
export function SelectRow<T extends string>({
  icon,
  label,
  value,
  options,
  onChange,
}: SelectRowProps<T>) {
  return (
    <label className="flex min-h-11 items-center gap-3 px-4 has-focus-visible:bg-card-hover">
      {icon}
      <span className="flex-1">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="-mr-7 h-11 appearance-none bg-transparent pr-7 text-right text-muted outline-none [text-align-last:right]"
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
    </label>
  );
}
