export default function DashboardLoading() {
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
        <div className="surface p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
          <div className="flex items-center gap-6 w-full md:w-2/3">
            <div className="w-[104px] h-[148px] rounded-[4px] bg-[var(--bg-card)] animate-pulse shrink-0" />
            <div className="space-y-3 flex-1">
              <div className="h-3 w-28 bg-[var(--bg-card)] rounded animate-pulse" />
              <div className="h-8 w-56 bg-[var(--bg-card)] rounded animate-pulse" />
              <div className="h-4 w-40 bg-[var(--bg-card)] rounded animate-pulse" />
            </div>
          </div>
          <div className="h-11 w-40 bg-[var(--bg-card)] rounded-[10px] animate-pulse" />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="h-9 w-80 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-[8px] animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-28 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-[8px] animate-pulse" />
            <div className="h-9 w-32 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-[8px] animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="surface overflow-hidden p-5 space-y-4 relative">
              <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
              <div className="h-[196px] rounded-lg bg-[var(--bg-sunken)] flex items-center justify-center">
                <div className="w-[104px] h-[144px] rounded-[4px] bg-[var(--bg-card)] animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-3/4 bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-3.5 w-1/2 bg-[var(--bg-card)] rounded animate-pulse" />
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <div className="h-3 w-16 bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-3 w-10 bg-[var(--bg-card)] rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
