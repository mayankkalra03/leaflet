'use client';

import dynamic from 'next/dynamic';

const PdfReader = dynamic(
  () => import('./PdfReader').then((mod) => mod.PdfReader),
  {
    ssr: false,
    loading: () => (
      <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--reader-canvas)] font-sans">
        {/* Header Skeleton */}
        <header className="h-12 shrink-0 border-b border-[var(--reader-border)] bg-[var(--reader-bg)] px-3 flex items-center justify-between z-30">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[var(--bg-card)] animate-pulse" />
            <div className="h-4 w-44 rounded bg-[var(--bg-card)] animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-24 rounded-md bg-[var(--bg-card)] animate-pulse" />
            <div className="h-7 w-20 rounded-md bg-[var(--bg-card)] animate-pulse hidden sm:block" />
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-7 w-24 rounded-md bg-[var(--bg-card)] animate-pulse hidden sm:block" />
            <div className="w-7 h-7 rounded-md bg-[var(--bg-card)] animate-pulse" />
          </div>
        </header>

        {/* Reader Body Skeleton */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Sidebar Skeleton */}
          <aside className="w-[300px] shrink-0 h-full border-r border-[var(--reader-border)] bg-[var(--reader-bg)] hidden md:flex flex-col">
            <div className="h-10 border-b border-[var(--reader-border)] px-3 flex items-center gap-3">
              <div className="h-3.5 flex-1 rounded bg-[var(--bg-card)] animate-pulse" />
              <div className="h-3.5 flex-1 rounded bg-[var(--bg-card)] animate-pulse" />
              <div className="h-3.5 flex-1 rounded bg-[var(--bg-card)] animate-pulse" />
            </div>
            <div className="p-4 space-y-2.5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-8 rounded-md bg-[var(--bg-card)]/70 animate-pulse"
                  style={{ width: `${94 - i * 6}%` }}
                />
              ))}
            </div>
          </aside>

          {/* Viewport & Book Canvas Skeleton */}
          <main className="flex-1 h-full overflow-hidden p-6 sm:p-10 flex flex-col items-center justify-center bg-[var(--reader-canvas)]">
            <div className="relative w-full max-w-2xl aspect-[3/4] max-h-[80vh] bg-white border border-black/5 rounded-[2px] shadow-[var(--shadow-page)] px-[8%] py-[9%] flex flex-col justify-between overflow-hidden">
              <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
              <div className="space-y-4">
                <div className="h-px w-full bg-[#ece6dd]" />
                <div className="h-2.5 w-20 bg-[#efe9e0] rounded-full animate-pulse" />
                <div className="h-6 w-2/3 bg-[#ebe4da] rounded animate-pulse" />
                <div className="pt-4 space-y-2.5">
                  <div className="h-2.5 w-full bg-[#f1ece4] rounded-full animate-pulse" />
                  <div className="h-2.5 w-11/12 bg-[#f1ece4] rounded-full animate-pulse" />
                  <div className="h-2.5 w-full bg-[#f1ece4] rounded-full animate-pulse" />
                  <div className="h-2.5 w-3/4 bg-[#f1ece4] rounded-full animate-pulse" />
                </div>
              </div>
              <div className="flex items-center justify-center gap-2.5">
                <div className="w-3.5 h-3.5 border-[1.5px] border-[var(--accent-main)] border-t-transparent rounded-full animate-spin shrink-0" />
                <span className="font-reading italic text-[14px] text-[#6B665D]">
                  Opening Leaflet Book Reader...
                </span>
              </div>
            </div>
          </main>
        </div>
      </div>
    ),
  }
);

interface ClientPdfReaderProps {
  book: any;
}

export function ClientPdfReader({ book }: ClientPdfReaderProps) {
  return <PdfReader book={book} />;
}
