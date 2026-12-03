import { useEffect, useState } from 'react';

import type { ArrivedCode } from '@/lib/code-window';
import { OneTimeCodeCard } from './OneTimeCodeCard';

/** Long enough to look up and click. */
const SHOWN_FOR = 20_000;

/** Long enough to see that it worked. */
const SHOWN_AFTER_COPY = 900;

/** Closes itself, but not while the pointer is on it. */
export function CodeWindow({ code, sender }: ArrivedCode) {
  const [isHeld, setIsHeld] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const isCounting = !isHeld && !isCopied;

  // Not when the bar below is done, because that stops behind other windows.
  useEffect(() => {
    if (isHeld && !isCopied) return;
    const timer = setTimeout(
      () => window.close(),
      isCopied ? SHOWN_AFTER_COPY : SHOWN_FOR,
    );
    return () => clearTimeout(timer);
  }, [isHeld, isCopied]);

  return (
    <main
      onPointerEnter={() => setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
      onKeyDown={(event) => event.key === 'Escape' && window.close()}
      className="relative flex h-full flex-col justify-center pb-4"
    >
      <h1 className="truncate px-5 font-semibold">{sender}</h1>
      <OneTimeCodeCard
        code={code}
        autoFocus
        onCopied={() => setIsCopied(true)}
      />
      {isCounting && (
        <div
          aria-hidden
          className="time-left absolute inset-x-0 bottom-0 h-1 bg-tint"
          style={{ animationDuration: `${SHOWN_FOR}ms` }}
        />
      )}
    </main>
  );
}
