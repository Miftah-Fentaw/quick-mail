import type { ReactNode } from 'react';

interface SwitchProps {
  icon?: ReactNode;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** A settings row with an iOS-style toggle. */
export function Switch({
  icon,
  label,
  hint,
  checked,
  onChange,
}: SwitchProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2">
      {icon}
      <span className="min-w-0 flex-1">
        {label}
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-6.5 w-13 shrink-0 rounded-full bg-line shadow-[inset_0_0_0_0.5px_var(--glass-rim)] peer-checked:bg-tint peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:h-5.5 after:w-7.5 after:rounded-full after:bg-white after:shadow-[0_1px_4px_rgb(0_0_0/0.3)] peer-checked:after:translate-x-4.5 peer-checked:after:bg-on-tint motion-safe:transition-colors motion-safe:after:transition-transform motion-safe:after:duration-250"
      />
    </label>
  );
}
