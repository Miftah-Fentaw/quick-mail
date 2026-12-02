import { X } from 'lucide-react';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

import { IconButton } from './IconButton';

interface SheetProps {
  title: string;
  /** Leaves the top to the content. Screen readers still get the title. */
  isTitleHidden?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A glass panel that slides up over the app. */
export function Sheet({
  title,
  isTitleHidden = false,
  onClose,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // Hands focus back to whatever opened the sheet. Only works while the
    // dialog is still in the page, which is why this is a layout effect.
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        // Escape would otherwise close the whole popup.
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="sheet glass glass-heavy fixed inset-x-2 top-auto bottom-2 m-0 mx-auto max-h-[calc(100vh-16px)] w-auto max-w-lg overflow-clip rounded-[28px] text-ink"
    >
      <div className="flex max-h-[calc(100vh-16px)] flex-col">
        <header
          className={
            isTitleHidden
              ? 'absolute top-2.5 right-3 z-20 rounded-full backdrop-blur-md'
              : 'flex shrink-0 items-center py-2.5 pr-3 pl-5'
          }
        >
          {!isTitleHidden && (
            <h2 className="flex-1 text-[17px] font-semibold">{title}</h2>
          )}
          <IconButton
            label="Close"
            icon={X}
            onClick={onClose}
            className="bg-line"
          />
        </header>
        {children}
      </div>
    </dialog>
  );
}

/** A titled group of rows inside a sheet. */
export function SheetGroup({
  title,
  note,
  children,
}: {
  title?: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section>
      {title && (
        <h3 className="px-4 pb-1.5 text-xs font-medium text-muted">{title}</h3>
      )}
      <div className="card divide-y-[0.5px] divide-line">{children}</div>
      {note && (
        <p className="px-4 pt-1.5 text-xs text-pretty text-muted">{note}</p>
      )}
    </section>
  );
}
