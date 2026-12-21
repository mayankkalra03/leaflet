'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Wordmark } from '@/components/Brand';
import { ReaderPreview } from '@/components/landing/ReaderPreview';
import { useAuthUser } from '@/lib/useAuthUser';
import { ArrowRight, ArrowUpRight, Search, BookOpen } from 'lucide-react';

export default function LandingPage() {
  const { user, loading: authLoading } = useAuthUser();
  const [isLaunchingDemo, setIsLaunchingDemo] = useState(false);

  const handleLaunchDemo = async () => {
    try {
      setIsLaunchingDemo(true);
      const res = await fetch('/api/seed-demo');
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
      setIsLaunchingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans">
      <Navbar />

      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b border-[var(--border-main)]">
        {/* Editorial sunlit desk photography backdrop */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <img
            src="/images/hero-library-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-95"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(246,243,236,0.58) 0%, rgba(246,243,236,0.22) 48%, rgba(246,243,236,0.62) 100%)',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-14 sm:pb-20">
          {/* Editorial 12-Column Masthead — fills viewport width with intentional hierarchy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end pb-8 sm:pb-10 border-b border-[var(--border-main)]">
            <div className="lg:col-span-7 space-y-4">
              <div className="animate-rise inline-flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-main)]" />
                <span className="eyebrow !text-[var(--text-muted)]">Digital Reading Workspace</span>
                <span className="h-px w-8 bg-[var(--border-strong)]" />
                <span className="text-[11.5px] font-reading italic text-[var(--text-subtle)]">
                  Read. Mark. Remember.
                </span>
              </div>

              <h1 className="animate-rise delay-1 font-serif-editorial text-[54px] leading-[0.95] sm:text-[74px] lg:text-[88px] tracking-[-0.03em] text-[var(--text-main)]">
                Read your best{' '}
                <span className="italic text-[var(--accent-main)]">books</span>
              </h1>
            </div>

            <div className="lg:col-span-5 lg:pb-1.5 space-y-5 animate-rise delay-2">
              <p className="text-[15.5px] sm:text-[16.5px] leading-[1.6] text-[#35312B] font-bold">
                A quieter space for the books and ideas worth keeping.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {user ? (
                  <>
                    <Link href="/dashboard" className="btn btn-primary btn-lg group">
                      <span>Open Your Library</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                      />
                    </Link>
                    <Link href="/notes" className="btn btn-secondary btn-lg">
                      <BookOpen className="w-4 h-4 text-[var(--accent-main)]" strokeWidth={1.75} />
                      <span>Notes Workspace</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/register" className="btn btn-primary btn-lg group">
                      <span>Start Reading Free</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                      />
                    </Link>
                    <button
                      onClick={handleLaunchDemo}
                      disabled={isLaunchingDemo || authLoading}
                      className="btn btn-secondary btn-lg"
                    >
                      <BookOpen className="w-4 h-4 text-[var(--accent-main)]" strokeWidth={1.75} />
                      <span>{isLaunchingDemo ? 'Opening Demo...' : 'Explore Demo Reader'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Product Centerpiece — immediately prominent above the fold */}
          <div className="animate-rise delay-3 mt-7 sm:mt-9">
            <ReaderPreview />
          </div>

          {/* Subtle caption strip under the reader frame */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#35312B]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span>Try the Light, Sepia, and Dark themes above</span>
              <span className="hidden sm:inline text-[var(--border-strong)]">·</span>
              <span className="hidden sm:inline">Switch between Outline and Notes</span>
            </div>
            {user ? (
              <Link
                href="/dashboard"
                className="font-medium text-[var(--accent-main)] hover:underline inline-flex items-center gap-1"
              >
                <span>Go to your library</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            ) : (
              <button
                onClick={handleLaunchDemo}
                disabled={isLaunchingDemo}
                className="font-medium text-[var(--accent-main)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{isLaunchingDemo ? 'Opening interactive reader...' : 'Open full interactive demo'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ============================ STATISTICS ============================ */}
      <section className="relative border-b border-[var(--border-main)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <dl className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-main)]">
            {[
              { value: '100k+', label: 'Crisp, effortless pages read across desktop and mobile' },
              { value: '100%', label: 'Private library — your books and notes stay yours' },
              { value: '0', label: 'Distractions, social clutter, or ad trackers' },
            ].map((s, i) => (
              <div
                key={s.value}
                className="py-10 md:py-14 md:px-10 first:md:pl-0 last:md:pr-0 flex md:block items-baseline gap-6"
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-serif-editorial text-[60px] md:text-[78px] leading-none tracking-[-0.03em] text-[var(--text-main)] tabular shrink-0">
                  {s.value}
                </dd>
                <dd className="md:mt-4 flex items-start gap-3 text-[14px] leading-relaxed text-[var(--text-muted)] max-w-[17rem]">
                  <span className="hidden md:inline text-[11px] text-[var(--accent-main)] font-medium tabular pt-[3px]">
                    0{i + 1}
                  </span>
                  <span>{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================ CAPABILITIES ============================ */}
      <section className="bg-[var(--bg-inverse)] text-[var(--text-inverse)] relative overflow-hidden">
        {/* Moody private study backdrop */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <img
            src="/images/dark-study-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(21,19,17,0.86) 0%, rgba(21,19,17,0.68) 55%, rgba(21,19,17,0.82) 100%)',
            }}
          />
        </div>
        <div className="absolute inset-0 paper-grain opacity-[0.4] mix-blend-overlay pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-5">
            <div className="eyebrow !text-[#9B9387] mb-5">The reading ritual</div>
            <h2 className="font-serif-editorial text-[42px] sm:text-[54px] leading-[1.02] tracking-[-0.025em]">
              What can you do <span className="italic text-[#D9926F]">with Leaflet?</span>
            </h2>

            {/* Pull quote */}
            <figure className="mt-12 border-l-2 border-[#B4552E] pl-6">
              <blockquote className="font-reading italic text-[20px] leading-[1.55] text-[#ECE7DE]">
                &ldquo;Books are a uniquely portable magic. Leaflet gives that magic a quiet home.&rdquo;
              </blockquote>
              <figcaption className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[#9B9387]">
                <span>Auto-saved Reading Progress</span>
                <span className="w-1 h-1 rounded-full bg-[#5a544b]" />
                <span>Sepia / Dark / Light Themes</span>
                <span className="w-1 h-1 rounded-full bg-[#5a544b]" />
                <span className="text-[#D9926F]">Resume Anywhere</span>
              </figcaption>
            </figure>
          </div>

          <ol className="lg:col-span-7 lg:pl-8 border-t border-[#2f2c28]">
            {[
              { t: 'Highlight & Annotate', d: 'Select any passage to highlight in vibrant colors and attach sticky notes.' },
              { t: 'Interactive Page Stickers', d: 'Place ⭐ ❤️ 💡 🔥 📌 stickers anywhere on pages to flag key insights.' },
              { t: 'Instant Search & TOC', d: 'Search through entire PDF text with highlighted snippets and TOC outline navigation.' },
              { t: 'Notes Workspace & Export', d: 'Centralize thoughts across all your books and export as Markdown or JSON.' },
            ].map((item, i) => (
              <li
                key={item.t}
                className="group grid grid-cols-[3rem_1fr] sm:grid-cols-[4rem_1fr_auto] items-baseline gap-x-4 py-6 border-b border-[#2f2c28]"
              >
                <span className="font-serif-editorial text-[22px] text-[#7D756A] tabular">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-[16.5px] font-medium tracking-[-0.01em] text-[#F4F1EA]">{item.t}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#A8A298] max-w-lg">{item.d}</p>
                </div>
                <ArrowUpRight
                  className="hidden sm:block w-4 h-4 text-[#635D54] transition-colors duration-300 group-hover:text-[#D9926F]"
                  strokeWidth={1.5}
                />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================== FEATURES ============================== */}
      <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-20 md:py-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end mb-12 md:mb-16">
          <h2 className="md:col-span-7 font-serif-editorial text-[42px] sm:text-[58px] leading-[1.0] tracking-[-0.03em]">
            Everything you need to <span className="italic">read deeply</span>
          </h2>
          <p className="md:col-span-4 md:col-start-9 text-[15.5px] leading-relaxed text-[var(--text-muted)]">
            Built for readers, researchers, and thinkers who demand quiet quality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-px bg-[var(--border-main)] border border-[var(--border-main)] rounded-[16px] overflow-hidden shadow-[var(--shadow-subtle)]">
          {/* Contextual Highlighting — wide */}
          <article className="md:col-span-4 bg-[var(--bg-surface)] p-8 sm:p-10 flex flex-col">
            <FeatureHead index="01" title="Contextual Highlighting">
              Highlight text in five distinct colors. Attach detailed notes to passages and jump back to exact offsets whenever you return.
            </FeatureHead>
            <div className="mt-8 p-5 rounded-[10px] bg-[var(--bg-main)] border border-[var(--border-subtle)] grid sm:grid-cols-[1fr_200px] gap-6 items-start">
              <p className="font-reading text-[16.5px] leading-[1.75] text-[#2c2825]">
                For centuries, great thinkers did not merely read books — they conversed with them.{' '}
                <mark className="bg-[#fef08a] mix-blend-multiply text-inherit px-0.5 rounded-[2px]">
                  Marginalia turns passive consumption into active dialogue.
                </mark>{' '}
                When you underline a sentence, you are{' '}
                <mark className="bg-[#bbf7d0] mix-blend-multiply text-inherit px-0.5 rounded-[2px]">
                  codifying your own intellectual evolution.
                </mark>
              </p>
              <div className="relative sm:pl-5 sm:border-l border-[var(--border-main)]">
                <div className="eyebrow mb-2">Note · p. 2</div>
                <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">
                  Montaigne&apos;s margins as a model — write back to the author.
                </p>
                <div className="mt-4 flex gap-1.5">
                  {['#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa'].map((c) => (
                    <span key={c} className="w-4 h-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
          </article>

          {/* Interactive Stickers — tall */}
          <article className="md:col-span-2 md:row-span-2 bg-[#ECE6DA] p-8 sm:p-10 flex flex-col">
            <FeatureHead index="02" title="Interactive Stickers">
              Place, move, scale, and rotate emoji stickers directly on PDF canvas pages to visibly mark your emotional reactions and key ideas.
            </FeatureHead>
            <div className="mt-8 flex-1 flex items-end justify-center">
              <div className="relative w-full max-w-[240px] aspect-[3/4] bg-white rounded-[3px] shadow-[var(--shadow-page)] p-6">
                <div className="h-px bg-[#dfd7cb]" />
                <div className="mt-3 h-2 w-16 bg-[#e6dfd5] rounded-full" />
                <div className="mt-3 h-3 w-36 bg-[#d6cdc0] rounded-full" />
                <div className="mt-5 space-y-2">
                  {[100, 92, 96, 70, 0, 98, 88, 94, 60].map((w, i) =>
                    w === 0 ? (
                      <div key={i} className="h-2" />
                    ) : (
                      <div key={i} className="h-[5px] bg-[#ebe5dc] rounded-full" style={{ width: `${w}%` }} />
                    )
                  )}
                </div>
                <span className="absolute left-[62%] top-[36%] text-[26px] drop-shadow-md -rotate-6">💡</span>
                <span className="absolute left-[18%] top-[70%] text-[22px] drop-shadow-md rotate-3">📌</span>
                <span className="absolute left-[46%] top-[20%] -translate-x-1/2 -translate-y-full popover-dark text-[10.5px] px-2.5 py-1 whitespace-nowrap">
                  Insight: revisit in ch. III
                </span>
              </div>
            </div>
          </article>

          {/* Notes Workspace */}
          <article className="md:col-span-2 bg-[var(--bg-surface)] p-8 sm:p-10 flex flex-col">
            <FeatureHead index="03" title="Notes Workspace">
              A dedicated central workspace bringing together all extracted quotes, notes, and highlights from every book in your collection.
            </FeatureHead>
            <div className="mt-7 space-y-0 border-t border-[var(--border-main)]">
              {[
                ['The Art of Deep Reading', 'p. 1'],
                ['Meditations', 'p. 48'],
                ['The Shallows', 'p. 112'],
              ].map(([b, p]) => (
                <div
                  key={b}
                  className="flex items-center justify-between py-2.5 border-b border-[var(--border-subtle)] text-[13px]"
                >
                  <span className="font-reading italic text-[var(--text-main)]">{b}</span>
                  <span className="text-[var(--text-subtle)] tabular text-[12px]">{p}</span>
                </div>
              ))}
            </div>
          </article>

          {/* Instant Search */}
          <article className="md:col-span-2 bg-[var(--bg-surface)] p-8 sm:p-10 flex flex-col">
            <FeatureHead index="04" title="Instant Search">
              Search through entire PDF text with highlighted snippets and TOC outline navigation.
            </FeatureHead>
            <div className="mt-7 space-y-2.5">
              <div className="h-9 rounded-[8px] border border-[var(--border-main)] bg-[var(--bg-main)] flex items-center gap-2 px-3 text-[13px]">
                <Search className="w-3.5 h-3.5 text-[var(--text-subtle)]" strokeWidth={1.75} />
                <span>attention</span>
                <span className="ml-auto text-[11px] text-[var(--text-subtle)] tabular">2 pages</span>
              </div>
              <div className="px-3 py-2 rounded-md bg-[var(--bg-main)]/60 text-[12.5px] leading-snug text-[var(--text-muted)]">
                <span className="text-[11px] text-[var(--accent-main)] tabular mr-2 font-medium">p. 1</span>
                …The Lost Art of Focused{' '}
                <mark className="bg-[var(--accent-light)] text-[var(--accent-ink)] rounded-[2px] px-0.5">
                  Attention
                </mark>
                …
              </div>
            </div>
          </article>

          {/* Reading progress */}
          <article className="md:col-span-3 bg-[var(--bg-surface)] p-8 sm:p-10 flex flex-col">
            <FeatureHead index="05" title="Reading Progress">
              Auto-saved Reading Progress — your page is remembered as you read, so you can resume anywhere.
            </FeatureHead>
            <div className="mt-7 p-4 rounded-[10px] bg-[var(--bg-main)] border border-[var(--border-subtle)]">
              <div className="flex items-baseline justify-between text-[12.5px] text-[var(--text-muted)] tabular">
                <span>Page 2 of 3</span>
                <span className="font-serif-editorial text-[28px] text-[var(--text-main)] leading-none">50%</span>
              </div>
              <div className="mt-3 h-[3px] rounded-full bg-[var(--bg-card)] overflow-hidden">
                <div className="h-full w-1/2 bg-[var(--accent-main)] rounded-full" />
              </div>
            </div>
          </article>

          {/* Personal library */}
          <article className="md:col-span-3 bg-[var(--bg-surface)] p-8 sm:p-10 flex flex-col">
            <FeatureHead index="06" title="Personal Library">
              Upload your own PDFs, build your digital library, and experience reading without noise.
            </FeatureHead>
            <div className="mt-7 flex items-end gap-3">
              {[
                { t: 'The Art of Deep Reading', bg: '#262320', fg: '#EFECE6', h: 'h-28' },
                { t: 'Meditations', bg: '#5B3424', fg: '#F4EAE2', h: 'h-24' },
                { t: 'Walden', bg: '#2F3D34', fg: '#EAECE5', h: 'h-[104px]' },
                { t: 'Essays', bg: '#E7E0D3', fg: '#23201C', h: 'h-[92px]' },
              ].map((b) => (
                <div
                  key={b.t}
                  className={`${b.h} w-[76px] rounded-[3px] p-2.5 flex items-end shadow-[inset_4px_0_0_rgba(0,0,0,0.16),0_8px_16px_-8px_rgba(31,29,26,0.45)]`}
                  style={{ backgroundColor: b.bg, color: b.fg }}
                >
                  <span className="font-serif-editorial text-[12px] leading-[1.1]">{b.t}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* ============================== FINAL CTA ============================== */}
      <section className="px-5 sm:px-8 pb-20 md:pb-28 max-w-7xl mx-auto w-full">
        <div className="relative overflow-hidden rounded-[20px] bg-[var(--bg-inverse)] text-[var(--text-inverse)] px-8 py-14 sm:px-14 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10 shadow-[var(--shadow-lg)]">
          <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
            <img
              src="/images/dark-study-bg.jpg"
              alt=""
              className="w-full h-full object-cover object-right opacity-45"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(22,20,18,0.95) 0%, rgba(22,20,18,0.82) 55%, rgba(22,20,18,0.58) 100%)',
              }}
            />
          </div>
          <div className="relative max-w-xl">
            <div className="eyebrow !text-[#D9926F] mb-4">Begin your library</div>
            <h2 className="font-serif-editorial text-[44px] sm:text-[62px] leading-[0.98] tracking-[-0.03em]">
              A Million Books <span className="italic text-[#D9926F]">In Your Pocket</span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-relaxed text-[#A8A298]">
              Upload your own PDFs, build your digital library, and experience reading without noise.
            </p>
          </div>

          <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {user ? (
              <>
                <Link href="/dashboard" className="btn btn-accent btn-lg">
                  Open Your Library
                </Link>
                <Link
                  href="/notes"
                  className="btn btn-lg bg-[#2A2724] text-[#F4F1EA] border border-[#3E3934] hover:bg-[#35312D]"
                >
                  Notes Workspace
                </Link>
              </>
            ) : (
              <>
                <Link href="/register" className="btn btn-accent btn-lg">
                  Create Account
                </Link>
                <button
                  onClick={handleLaunchDemo}
                  className="btn btn-lg bg-[#2A2724] text-[#F4F1EA] border border-[#3E3934] hover:bg-[#35312D]"
                >
                  Try Demo Reader
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ============================== FOOTER ============================== */}
      <footer className="mt-auto border-t border-[var(--border-main)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Wordmark size="sm" />
            <span className="h-4 w-px bg-[var(--border-main)]" />
            <span className="font-reading italic text-[14px] text-[var(--text-muted)]">
              Read. Mark. Remember.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-[var(--text-subtle)]">
            <Link href="/dashboard" className="hover:text-[var(--text-main)] transition-colors">
              Library
            </Link>
            <Link href="/notes" className="hover:text-[var(--text-main)] transition-colors">
              Notes Workspace
            </Link>
            <Link href="/stats" className="hover:text-[var(--text-main)] transition-colors">
              Statistics
            </Link>
            <span className="hidden md:inline h-3 w-px bg-[var(--border-main)]" />
            <p>© {new Date().getFullYear()} Leaflet Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureHead({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <header>
      <div className="flex items-center gap-3 mb-3.5">
        <span className="text-[11px] font-medium tabular text-[var(--accent-main)]">{index}</span>
        <span className="h-px w-6 bg-[var(--border-strong)]" />
      </div>
      <h3 className="font-serif-editorial text-[28px] sm:text-[32px] leading-[1.05] tracking-[-0.02em]">
        {title}
      </h3>
      <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--text-muted)] max-w-md">{children}</p>
    </header>
  );
}
