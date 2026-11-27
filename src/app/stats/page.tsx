'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Highlighter,
  Bookmark,
  Smile,
} from 'lucide-react';

interface StatsData {
  totalBooks: number;
  completedBooks: number;
  totalPagesRead: number;
  totalAnnotations: number;
  totalBookmarks: number;
  totalStickers: number;
  streakDays: number;
  totalMinutesRead: number;
  recentSessions: Array<{
    id: string;
    sessionDate: string;
    durationSeconds: number;
    pagesRead: number;
  }>;
}

export default function StatisticsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => (res.ok ? res.json() : { stats: null }))
      .then((data) => setStats(data.stats))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 w-full space-y-10">
        {/* Header */}
        <header className="border-b border-[var(--border-main)] pb-8">
          <div className="eyebrow mb-2.5">Reading Log</div>
          <h1 className="font-serif-editorial text-[40px] sm:text-[52px] leading-[1.02] tracking-[-0.025em]">
            Reading Statistics
          </h1>
          <p className="text-[14.5px] text-[var(--text-muted)] mt-2">
            An overview of your reading habits, pages completed, and thoughts recorded.
          </p>
        </header>

        {loading ? (
          <div className="space-y-8 animate-fadeIn">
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
          </div>
        ) : !stats ? (
          <div className="py-20 text-center text-[14px] text-[var(--text-muted)] font-reading italic">
            Could not load statistics.
          </div>
        ) : (
          <div className="space-y-8">
            {/* Editorial Key Metrics Strip */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-main)] border border-[var(--border-main)] rounded-[14px] overflow-hidden shadow-[var(--shadow-subtle)]">
              <div className="p-6 sm:p-7 bg-[var(--bg-surface)] space-y-3">
                <dt className="flex items-center justify-between text-[var(--text-subtle)]">
                  <span className="eyebrow">Total Books</span>
                  <BookOpen className="w-4 h-4 text-[var(--text-subtle)]" strokeWidth={1.6} />
                </dt>
                <dd className="font-serif-editorial text-[52px] leading-none tracking-[-0.03em] tabular text-[var(--text-main)]">
                  {stats.totalBooks}
                </dd>
                <dd className="text-[12.5px] text-[var(--text-muted)]">
                  {stats.completedBooks} books finished
                </dd>
              </div>

              <div className="p-6 sm:p-7 bg-[var(--bg-surface)] space-y-3">
                <dt className="flex items-center justify-between text-[var(--text-subtle)]">
                  <span className="eyebrow">Pages Completed</span>
                  <CheckCircle2 className="w-4 h-4 text-[var(--text-subtle)]" strokeWidth={1.6} />
                </dt>
                <dd className="font-serif-editorial text-[52px] leading-none tracking-[-0.03em] tabular text-[var(--text-main)]">
                  {stats.totalPagesRead}
                </dd>
                <dd className="text-[12.5px] text-[var(--text-muted)]">rendered &amp; read</dd>
              </div>

              <div className="p-6 sm:p-7 bg-[var(--bg-surface)] space-y-3">
                <dt className="flex items-center justify-between text-[var(--text-subtle)]">
                  <span className="eyebrow">Reading Streak</span>
                  <Flame className="w-4 h-4 text-[var(--accent-main)]" strokeWidth={1.6} />
                </dt>
                <dd className="font-serif-editorial text-[52px] leading-none tracking-[-0.03em] tabular text-[var(--accent-main)]">
                  {stats.streakDays}{' '}
                  <span className="text-[20px] text-[var(--text-muted)] italic">days</span>
                </dd>
                <dd className="text-[12.5px] text-[var(--text-muted)]">Active daily reading streak</dd>
              </div>

              <div className="p-6 sm:p-7 bg-[var(--bg-surface)] space-y-3">
                <dt className="flex items-center justify-between text-[var(--text-subtle)]">
                  <span className="eyebrow">Reading Time</span>
                  <Clock className="w-4 h-4 text-[var(--text-subtle)]" strokeWidth={1.6} />
                </dt>
                <dd className="font-serif-editorial text-[52px] leading-none tracking-[-0.03em] tabular text-[var(--text-main)]">
                  {stats.totalMinutesRead}{' '}
                  <span className="text-[20px] text-[var(--text-muted)] italic">mins</span>
                </dd>
                <dd className="text-[12.5px] text-[var(--text-muted)]">Total focus time</dd>
              </div>
            </dl>

            {/* Middle Section: Marginalia Breakdown & Recent Sessions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Marginalia Breakdown */}
              <section className="surface p-7 sm:p-8 space-y-6">
                <div>
                  <div className="eyebrow mb-1.5">Annotations</div>
                  <h2 className="font-serif-editorial text-[28px] leading-tight">Marginalia Breakdown</h2>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-8 h-8 rounded-md bg-[var(--bg-sunken)] border border-[var(--border-main)] text-[var(--text-main)] flex items-center justify-center">
                        <Highlighter className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <span className="text-[14px] font-medium">Highlights &amp; Notes</span>
                    </div>
                    <span className="font-serif-editorial text-[28px] leading-none tabular">
                      {stats.totalAnnotations}
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-8 h-8 rounded-md bg-[var(--bg-sunken)] border border-[var(--border-main)] text-[var(--text-main)] flex items-center justify-center">
                        <Bookmark className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <span className="text-[14px] font-medium">Bookmarks Saved</span>
                    </div>
                    <span className="font-serif-editorial text-[28px] leading-none tabular">
                      {stats.totalBookmarks}
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-8 h-8 rounded-md bg-[var(--bg-sunken)] border border-[var(--border-main)] text-[var(--text-main)] flex items-center justify-center">
                        <Smile className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <span className="text-[14px] font-medium">Page Stickers Placed</span>
                    </div>
                    <span className="font-serif-editorial text-[28px] leading-none tabular">
                      {stats.totalStickers}
                    </span>
                  </div>
                </div>
              </section>

              {/* Recent Sessions */}
              <section className="surface p-7 sm:p-8 space-y-6">
                <div>
                  <div className="eyebrow mb-1.5">History</div>
                  <h2 className="font-serif-editorial text-[28px] leading-tight">Recent Reading Sessions</h2>
                </div>

                {stats.recentSessions.length === 0 ? (
                  <p className="text-[14px] text-[var(--text-muted)] font-reading italic pt-2">
                    No recent reading sessions recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                    {stats.recentSessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between py-3.5 text-[13.5px]"
                      >
                        <span className="tabular text-[var(--text-muted)]">{session.sessionDate}</span>
                        <div className="flex items-center gap-4 tabular">
                          <span className="font-medium text-[var(--text-main)]">
                            {session.pagesRead} pages
                          </span>
                          <span className="badge">
                            {Math.round(session.durationSeconds / 60)} mins
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
