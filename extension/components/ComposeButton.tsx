import { Plus } from 'lucide-react';

import { useGmailLinks } from '@/hooks/useGmailLinks';
import { Lens } from './Lens';

/** Floats over everything in the bottom right. Writing happens in Gmail. */
export function ComposeButton() {
  return (
    <a
      href={useGmailLinks().compose}
      target="_blank"
      rel="noreferrer"
      aria-label="Compose in Gmail"
      title="Compose in Gmail"
      className="glass absolute right-4 bottom-4 z-50 flex size-14 items-center justify-center rounded-full bg-compose/80 text-on-compose hover:scale-106 focus-visible:outline-offset-3 active:scale-94 in-data-[glass=off]:bg-compose motion-safe:transition-transform"
    >
      <Lens bezel={24} strength={17} />
      <Plus size={26} strokeWidth={2.25} aria-hidden />
    </a>
  );
}
