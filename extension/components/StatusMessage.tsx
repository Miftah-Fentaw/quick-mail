import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface StatusMessageProps {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  /** Buttons or links offering a way forward. */
  actions?: ReactNode;
}

export function StatusMessage({
  icon: Icon,
  title,
  children,
  actions,
}: StatusMessageProps) {
  return (
    <div
      role="status"
      className="flex flex-1 flex-col items-center justify-center gap-1 px-8 py-6 text-center"
    >
      <span className="card mb-3 flex size-16 items-center justify-center rounded-full">
        <Icon size={28} strokeWidth={1.5} aria-hidden className="text-muted" />
      </span>
      <p className="text-[15px] font-semibold">{title}</p>
      {children && <p className="text-pretty text-muted">{children}</p>}
      {actions && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div>
      )}
    </div>
  );
}

const button =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 font-semibold focus-visible:outline-offset-2 active:scale-97 motion-safe:transition-transform';

export const primaryButton = `${button} bg-tint text-on-tint shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] hover:brightness-108`;

export const secondaryButton = `${button} bg-line text-ink hover:brightness-95`;
