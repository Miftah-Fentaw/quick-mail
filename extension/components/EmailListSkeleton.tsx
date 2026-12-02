const WIDTHS = ['w-24', 'w-32', 'w-20', 'w-28', 'w-36', 'w-24', 'w-28'];

export function EmailListSkeleton() {
  return (
    <div role="status" aria-label="Loading email" className="card mt-1">
      <div className="animate-pulse motion-reduce:animate-none">
        {WIDTHS.map((width, index) => (
          <div key={index} className="flex gap-3 py-3 pr-4 pl-5">
            <div className="size-9 shrink-0 rounded-full bg-line" />
            <div className="flex-1 space-y-2 py-0.5">
              <div className={`h-2.5 rounded-full bg-line ${width}`} />
              <div className="h-2.5 w-4/5 rounded-full bg-line" />
              <div className="h-2 w-full rounded-full bg-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
