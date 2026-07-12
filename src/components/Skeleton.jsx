export function SkeletonBlock({ className = "", style }) {
  return <div className={`skeleton-pulse ${className}`} style={style} />;
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 py-3">
      <SkeletonBlock className="w-10 h-10 rounded-full shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <SkeletonBlock className="h-3.5 w-3/5" />
        <SkeletonBlock className="h-2.5 w-2/5" />
      </div>
      <SkeletonBlock className="h-3.5 w-16 shrink-0" />
    </div>
  );
}

export function SkeletonList({ rows = 5 }) {
  return (
    <div className="glass-card px-4">
      {[...Array(rows)].map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div className="flex gap-3 overflow-x-auto no-scrollbar">
      {[...Array(count)].map((_, i) => (
        <SkeletonBlock key={i} className="h-20 w-36 shrink-0 rounded-2xl" />
      ))}
    </div>
  );
}
