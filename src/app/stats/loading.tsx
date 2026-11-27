export default function StatsLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans">
      <header className="h-16 border-b border-[var(--border-main)] bg-[var(--bg-main)] px-5 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-md bg-[var(--bg-card)] animate-pulse" />
          <div className="h-5 w-20 rounded bg-[var(--bg-card)] animate-pulse" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-24 rounded-md bg-[var(--bg-card)] animate-pulse" />
          <div className="w-7 h-7 rounded-full bg-[var(--bg-card)] animate-pulse" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 w-full space-y-10">
        <div className="border-b border-[var(--border-main)] pb-8 space-y-3">
          <div className="h-3 w-24 bg-[var(--bg-card)] rounded animate-pulse" />
          <div className="h-10 w-64 bg-[var(--bg-card)] rounded animate-pulse" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-main)] border border-[var(--border-main)] rounded-[14px] overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-7 bg-[var(--bg-surface)] space-y-3 relative overflow-hidden">
              <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
              <div className="h-3 w-24 bg-[var(--bg-card)] rounded animate-pulse" />
              <div className="h-12 w-20 bg-[var(--bg-card)] rounded animate-pulse" />
              <div className="h-3 w-28 bg-[var(--bg-card)] rounded animate-pulse" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1].map((i) => (
            <div key={i} className="surface p-8 space-y-4 relative overflow-hidden h-64">
              <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
              <div className="h-6 w-48 bg-[var(--bg-card)] rounded animate-pulse" />
              <div className="space-y-3 pt-4">
                <div className="h-4 w-full bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-4 w-5/6 bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-4 w-4/5 bg-[var(--bg-card)] rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
