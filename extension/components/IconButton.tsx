import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { Lens } from './Lens';

const base =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink/80 hover:bg-line hover:text-ink active:scale-92 disabled:pointer-events-none disabled:opacity-30 motion-safe:transition-transform';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: LucideIcon;
  iconClassName?: string;
}

export function IconButton({
  label,
  icon: Icon,
  iconClassName = '',
  className = '',
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${base} ${className}`}
      {...props}
    >
      <Icon size={17} aria-hidden className={iconClassName} />
    </button>
  );
}

interface IconLinkProps {
  label: string;
  icon: LucideIcon;
  href: string;
  iconClassName?: string;
}

/** An icon that opens Gmail in a new tab. */
export function IconLink({
  label,
  icon: Icon,
  href,
  iconClassName = '',
}: IconLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className={base}
    >
      <Icon size={17} aria-hidden className={iconClassName} />
    </a>
  );
}

/** A floating glass capsule around one or more icon buttons. */
export function GlassGroup({ children }: { children: ReactNode }) {
  return (
    <div className="glass relative flex shrink-0 items-center rounded-full p-1">
      <Lens />
      {children}
    </div>
  );
}
