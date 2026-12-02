import type { LucideIcon } from 'lucide-react';

const COLORS = {
  blue: 'bg-[#1a73e8]',
  red: 'bg-[#d93025]',
  amber: 'bg-[#e37400]',
  green: 'bg-[#188038]',
  purple: 'bg-[#9334e6]',
  teal: 'bg-[#12858f]',
  pink: 'bg-[#c2185b]',
  grey: 'bg-[#5f6368]',
};

export interface IconTileProps {
  icon: LucideIcon;
  color: keyof typeof COLORS;
}

/** The small coloured square in front of a settings row. */
export function IconTile({ icon: Icon, color }: IconTileProps) {
  return (
    <span
      aria-hidden
      className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.4)] ${COLORS[color]}`}
    >
      <Icon size={16} />
    </span>
  );
}
