import { Check, Copy, KeyRound } from 'lucide-react';
import { useState } from 'react';

export function OneTimeCodeCard({ code }: { code: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <section
      aria-label="One-time code"
      className="card mx-4 mt-4 flex items-center gap-3 border border-accent/20 bg-accent-soft/40 p-3"
    >
      <KeyRound size={17} aria-hidden className="shrink-0 text-accent" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-muted">ONE-TIME CODE</p>
        <p className="font-mono text-lg font-bold tracking-[0.18em]">{code}</p>
      </div>
      <button
        type="button"
        onClick={() => void copy()}
        className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-tint px-3 text-xs font-semibold text-on-tint hover:brightness-108 focus-visible:outline-offset-2"
        aria-label={status === 'copied' ? 'Code copied' : 'Copy one-time code'}
      >
        {status === 'copied' ? (
          <Check size={14} aria-hidden />
        ) : (
          <Copy size={14} aria-hidden />
        )}
        {status === 'copied' ? 'Copied' : 'Copy code'}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === 'copied'
          ? 'Code copied to clipboard.'
          : status === 'failed'
            ? 'Could not copy the code.'
            : ''}
      </span>
    </section>
  );
}
