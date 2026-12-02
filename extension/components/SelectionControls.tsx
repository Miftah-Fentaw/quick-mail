import { X } from 'lucide-react';

import { useMailActions } from '@/hooks/useMailActions';
import type { Selection } from '@/hooks/useSelection';
import { actionsFor } from '@/lib/mail-actions';
import { actionLook } from './EmailActions';
import { GlassGroup, IconButton } from './IconButton';
import { Lens } from './Lens';

/** Takes the place of the tabs while picking emails. */
export function SelectionHeader({ selection }: { selection: Selection }) {
  const { selected, isAllSelected } = selection;
  return (
    <div className="flex items-center gap-2">
      <GlassGroup>
        <IconButton
          autoFocus
          label="Stop selecting"
          icon={X}
          onClick={selection.clear}
        />
      </GlassGroup>
      <p role="status" className="flex-1 px-1 text-[15px] font-semibold">
        {selected.length > 0 ? `${selected.length} selected` : 'Select emails'}
      </p>
      <GlassGroup>
        <button
          type="button"
          onClick={selection.toggleAll}
          className="h-8 rounded-full px-3 font-medium text-accent hover:bg-line"
        >
          {isAllSelected ? 'Select none' : 'Select all'}
        </button>
      </GlassGroup>
    </div>
  );
}

/** What to do with the picked emails. Takes the place of compose. */
export function SelectionBar({ selection }: { selection: Selection }) {
  const { act } = useMailActions();
  const { selected, selectable } = selection;
  const isEmpty = selected.length === 0;
  const emails = isEmpty ? selectable : selected;

  return (
    <div
      role="toolbar"
      aria-label="Actions for the selected emails"
      className="glass rise-in absolute inset-x-4 bottom-4 z-50 mx-auto flex h-16 max-w-md rounded-full p-1.5"
    >
      <Lens bezel={24} strength={17} />
      {actionsFor(emails).map((action, index) => {
        const { icon: Icon, label, shortLabel } = actionLook(action, emails);
        return (
          <button
            key={index}
            type="button"
            title={label}
            disabled={isEmpty}
            onClick={() => {
              act(action, selected);
              selection.clear();
            }}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full text-[11px] font-medium whitespace-nowrap hover:bg-line disabled:pointer-events-none disabled:opacity-35 ${
              action === 'trash' ? 'text-danger' : 'text-ink'
            }`}
          >
            <Icon size={19} aria-hidden />
            {shortLabel}
          </button>
        );
      })}
    </div>
  );
}
