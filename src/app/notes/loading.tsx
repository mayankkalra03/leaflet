export default function NotesLoading() {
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

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-12 w-full space-y-10">
        <div className="flex items-end justify-between border-b border-[var(--border-main)] pb-8">
          <div className="space-y-3">
            <div className="h-3 w-28 bg-[var(--bg-card)] rounded animate-pulse" />
            <div className="h-10 w-60 bg-[var(--bg-card)] rounded animate-pulse" />
          </div>
          <div className="flex gap-2.5">
            <div className="h-9 w-36 bg-[var(--bg-card)] rounded-[8px] animate-pulse" />
            <div className="h-9 w-28 bg-[var(--bg-card)] rounded-[8px] animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="surface p-6 space-y-4 relative overflow-hidden">
              <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
              <div className="flex items-center justify-between">
                <div className="h-5 w-36 bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-4 w-14 bg-[var(--bg-card)] rounded animate-pulse" />
              </div>
              <div className="space-y-2 pl-3 border-l-2 border-[var(--border-main)]">
                <div className="h-4 w-full bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-4 w-4/5 bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="h-4 w-2/3 bg-[var(--bg-card)] rounded animate-pulse" />
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <div className="h-3.5 w-24 bg-[var(--bg-card)] rounded animate-pulse" />
                <div className="w-5 h-5 bg-[var(--bg-card)] rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
