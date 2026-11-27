'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Sun,
  Moon,
  Bookmark,
  HelpCircle,
  PanelLeft,
  Plus,
  Search,
  Check,
} from 'lucide-react';

/**
 * Interactive visual preview of the Leaflet reader for the landing page hero.
 * Mirrors the real reader chrome (toolbar, sidebar tabs, note cards, page canvas)
 * and the actual content of the bundled demo book. Purely presentational.
 */
export function ReaderPreview() {
  const [theme, setTheme] = useState<'light' | 'sepia' | 'dark'>('light');
  const [tab, setTab] = useState<'notes' | 'outline'>('notes');

  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const pageBg = isDark ? '#1E1C1A' : isSepia ? '#FAF3E3' : '#FFFFFF';
  const pageText = isDark ? '#E8E4DC' : isSepia ? '#3A3127' : '#1F1D1A';
  const pageMuted = isDark ? '#9E978D' : isSepia ? '#7E705E' : '#6B665D';
  const pageRule = isDark ? '#322F2B' : isSepia ? '#DFD2B7' : '#DED6C9';

  return (
    <div className="relative rounded-[18px] bg-[#191715] p-2.5 sm:p-4 shadow-[0_2px_4px_rgba(0,0,0,0.2),0_32px_70px_-20px_rgba(24,20,16,0.55)] border border-[#2D2925]">
      {/* Subtle warm top sheen on the dark gallery stage */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[18px]"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(70% 100% at 50% 0%, rgba(180,85,46,0.16) 0%, rgba(25,23,21,0) 75%)',
        }}
      />

      {/* Inner Reader Application Window */}
      <div
        className={`theme-${theme} relative rounded-[11px] border border-[var(--reader-border)] bg-[var(--reader-bg)] overflow-hidden text-[var(--reader-text)] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.45)] transition-colors duration-300`}
      >
        {/* Window Titlebar */}
        <div className="h-9 flex items-center justify-between px-3.5 border-b border-[var(--reader-border)] bg-[var(--reader-surface)]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D96B52]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#DFB456]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#6FA668]/75" />
          </div>
          <div className="h-5 px-3 rounded-md bg-[var(--reader-bg)] border border-[var(--reader-border)] text-[10.5px] text-[var(--reader-muted)] flex items-center gap-1.5 tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-main)]" />
            <span>leaflet.app/read/the-art-of-deep-reading</span>
          </div>
          <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--reader-muted)] hidden sm:inline">
            Live Preview
          </span>
        </div>

        {/* Reader Toolbar */}
        <div className="h-11 flex items-center justify-between px-2.5 border-b border-[var(--reader-border)] bg-[var(--reader-bg)]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="tool-btn">
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="tool-sep mx-1" />
            <div className="min-w-0 leading-tight">
              <div className="font-serif-editorial text-[15px] truncate">The Art of Deep Reading</div>
              <div className="text-[10px] text-[var(--reader-muted)] hidden sm:block">Leaflet Editions</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1">
            <span className="tool-btn">
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="flex items-center gap-1 text-[11.5px] tabular">
              <span className="w-7 h-6 rounded-[5px] border border-[var(--reader-border)] bg-[var(--reader-surface)] flex items-center justify-center font-medium">
                1
              </span>
              <span className="text-[var(--reader-muted)]">/ 3</span>
            </span>
            <span className="tool-btn">
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="tool-sep mx-1.5" />
            <span className="tool-btn">
              <ZoomOut className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="text-[11.5px] tabular w-9 text-center">110%</span>
            <span className="tool-btn">
              <ZoomIn className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="tool-sep mx-1.5" />
            <span className="tool-btn text-[11.5px]">Fit Page</span>
          </div>

          {/* Interactive Theme Switcher */}
          <div className="flex items-center gap-1">
            <div
              className="flex segmented !bg-[var(--reader-surface)] !border-[var(--reader-border)]"
              role="group"
              aria-label="Preview reader theme"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                data-active={theme === 'light'}
                className="cursor-pointer !text-[var(--reader-muted)] data-[active=true]:!text-[#1F1D1A] data-[active=true]:!bg-white"
                title="Light theme"
              >
                <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => setTheme('sepia')}
                data-active={theme === 'sepia'}
                className="cursor-pointer !text-[11px] font-reading !text-[var(--reader-muted)] data-[active=true]:!text-[#3A3127] data-[active=true]:!bg-[#F5EDDC]"
                title="Sepia theme"
              >
                Sepia
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                data-active={theme === 'dark'}
                className="cursor-pointer !text-[var(--reader-muted)] data-[active=true]:!text-[#EDEAE3] data-[active=true]:!bg-[#2A2826]"
                title="Dark theme"
              >
                <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <span className="tool-sep mx-1 hidden sm:block" />
            <span className="tool-btn !text-[var(--accent-main)]">
              <Bookmark className="w-4 h-4 fill-[var(--accent-main)]" strokeWidth={1.75} />
            </span>
            <span className="tool-btn hidden sm:inline-flex">
              <HelpCircle className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span className="tool-btn" data-active="true">
              <PanelLeft className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
        </div>

        {/* Reading progress hairline */}
        <div className="h-[2px] bg-[var(--reader-border)]/70">
          <div className="h-full w-[34%] bg-[var(--accent-main)]" />
        </div>

        {/* Reader Split Body */}
        <div className="flex h-[400px] sm:h-[470px] lg:h-[510px]">
          {/* Sidebar */}
          <div className="hidden md:flex w-[276px] shrink-0 flex-col border-r border-[var(--reader-border)] bg-[var(--reader-bg)]">
            <div className="flex border-b border-[var(--reader-border)] px-1.5">
              <button
                type="button"
                onClick={() => setTab('outline')}
                data-active={tab === 'outline'}
                className="reader-tab cursor-pointer"
              >
                Outline
              </button>
              <button
                type="button"
                onClick={() => setTab('notes')}
                data-active={tab === 'notes'}
                className="reader-tab cursor-pointer"
              >
                Notes <span className="ml-0.5 text-[var(--reader-muted)] tabular font-normal">3</span>
              </button>
              <span className="reader-tab flex items-center justify-center opacity-70">Stickers</span>
              <span className="reader-tab flex items-center justify-center opacity-70">
                <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
              </span>
            </div>

            <div className="p-3.5 space-y-3.5 overflow-hidden flex-1">
              {tab === 'outline' ? (
                <div className="space-y-1.5">
                  <div className="reader-section-title mb-2.5">Table of Contents</div>
                  {[
                    { ch: 'Chapter I: The Lost Art of Focused Attention', p: 1, active: true },
                    { ch: 'Chapter II: Marginalia and the Thinking Mind', p: 2, active: false },
                    { ch: 'Chapter III: Architectures of Digital Peace', p: 3, active: false },
                  ].map((item) => (
                    <div
                      key={item.p}
                      className={`relative pl-3 pr-2 py-2 rounded-md text-[12.5px] flex items-baseline justify-between gap-2 ${
                        item.active ? 'bg-[var(--reader-active)] font-medium' : 'text-[var(--reader-muted)]'
                      }`}
                    >
                      {item.active && (
                        <span className="absolute left-1 top-2 bottom-2 w-[2px] rounded-full bg-[var(--accent-main)]" />
                      )}
                      <span className="truncate">{item.ch}</span>
                      <span className="text-[11px] tabular shrink-0">{item.p}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="reader-section-title">Bookmarks</div>
                    <div className="flex gap-1.5">
                      <span className="h-6 px-2 rounded-[5px] bg-[var(--reader-text)] text-[var(--reader-bg)] text-[11px] flex items-center gap-1 tabular">
                        <Bookmark className="w-3 h-3 fill-current" /> Page 1
                      </span>
                      <span className="h-6 px-2 rounded-[5px] border border-[var(--reader-border)] text-[11px] flex items-center gap-1 text-[var(--reader-muted)] tabular">
                        <Bookmark className="w-3 h-3 text-[var(--accent-main)] fill-[var(--accent-main)]" /> Page 3
                      </span>
                    </div>
                  </div>

                  <div className="h-px bg-[var(--reader-border)]" />

                  <div className="flex items-center justify-between">
                    <div className="reader-section-title">Highlights &amp; Notes</div>
                    <span className="h-6 px-2 rounded-[5px] text-[11px] font-medium flex items-center gap-1 bg-[var(--reader-text)] text-[var(--reader-bg)]">
                      <Plus className="w-3 h-3" /> Note
                    </span>
                  </div>

                  <div className="reader-card p-3 space-y-2 !border-[color-mix(in_srgb,var(--accent-main)_45%,var(--reader-border))]">
                    <div className="flex items-center justify-between text-[10.5px] text-[var(--reader-muted)]">
                      <span className="tabular">Page 1</span>
                      <span className="w-2 h-2 rounded-full bg-[#fef08a] ring-1 ring-black/15" />
                    </div>
                    <p className="font-reading italic text-[12.5px] leading-[1.45] pl-2.5 border-l-2 border-[#e5c542]">
                      &ldquo;Deep reading is not merely decoding symbols on a page; it is a contemplative practice…&rdquo;
                    </p>
                    <p className="text-[11.5px] leading-snug text-[var(--reader-muted)] pl-2.5">
                      Pair with Wolf&apos;s <span className="italic">Reader, Come Home</span> — attention as a cultivated skill.
                    </p>
                  </div>

                  <div className="reader-card p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px] text-[var(--reader-muted)]">
                      <span className="tabular">Page 1</span>
                      <span className="w-2 h-2 rounded-full bg-[#bfdbfe] ring-1 ring-black/15" />
                    </div>
                    <p className="font-reading italic text-[12.5px] leading-[1.45] pl-2.5 border-l-2 border-[#7cb5f9]">
                      &ldquo;I have always imagined that Paradise will be a kind of library.&rdquo;
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Document Canvas */}
          <div className="relative flex-1 bg-[var(--reader-canvas)] overflow-hidden flex justify-center pt-5 sm:pt-7 px-4 transition-colors duration-300">
            <div
              className="relative w-full max-w-[520px] rounded-[2px] shadow-[var(--shadow-page)] px-7 sm:px-11 pt-7 sm:pt-9 pb-10 transition-colors duration-300"
              style={{ backgroundColor: pageBg, color: pageText }}
            >
              {/* Bookmark Ribbon */}
              <span className="absolute -top-px right-8 w-5 h-8 bg-[var(--accent-main)] shadow-sm [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />

              {/* Page Header Rule */}
              <div className="h-px" style={{ backgroundColor: pageRule }} />
              <div
                className="mt-3 text-[9px] sm:text-[10px] tracking-[0.18em] font-sans uppercase"
                style={{ color: pageMuted }}
              >
                Chapter I
              </div>
              <h3
                className="mt-2 text-[20px] sm:text-[26px] leading-[1.15] font-semibold tracking-[-0.015em]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                The Lost Art of Focused Attention
              </h3>

              <div
                className="mt-4 space-y-3.5 text-[11px] sm:text-[13px] leading-[1.68]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                <p>
                  In an era defined by relentless notifications and hyper-abundant information, true reading has become a quiet act of rebellion.
                </p>

                <p>
                  <mark
                    className="text-inherit rounded-[2px] px-0.5 [box-decoration-break:clone]"
                    style={{
                      backgroundColor: isDark ? 'rgba(250, 204, 21, 0.28)' : 'rgba(254, 240, 138, 0.85)',
                    }}
                  >
                    Deep reading is not merely decoding symbols on a page; it is a contemplative practice that alters the structure of thought.
                  </mark>{' '}
                  When we immerse ourselves in a text for hours uninterrupted, our mind builds mental models of profound complexity.
                </p>

                <p>
                  As Jorge Luis Borges once wrote, &ldquo;
                  <mark
                    className="text-inherit rounded-[2px] px-0.5"
                    style={{
                      backgroundColor: isDark ? 'rgba(96, 165, 250, 0.28)' : 'rgba(191, 219, 254, 0.85)',
                    }}
                  >
                    I have always imagined that Paradise will be a kind of library.
                  </mark>
                  &rdquo; Yet today, our libraries are carried in our pockets, competing with infinite streams of transient content.
                </p>

                <p className="relative pt-1">
                  <span
                    className="rounded-[2px] px-0.5"
                    style={{ backgroundColor: 'rgba(180, 85, 46, 0.22)' }}
                  >
                    To read deeply is to regain agency over your own focus,
                  </span>{' '}
                  cultivating a space where thoughts can expand, settle, and take root.

                  {/* Contextual Highlight Popover */}
                  <span className="hidden sm:inline-flex absolute left-[24%] -top-[44px] popover-dark items-center gap-1.5 px-2 py-1.5 font-sans">
                    {['#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa'].map((c, i) => (
                      <span
                        key={c}
                        className={`w-4 h-4 rounded-full ${
                          i === 0 ? 'ring-2 ring-white/85 ring-offset-1 ring-offset-[#1F1D1A]' : ''
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <span className="w-px h-3.5 bg-white/15 mx-0.5" />
                    <span className="text-[11px] text-white/90 px-1">Note</span>
                    <span className="absolute left-7 -bottom-[5px] w-2.5 h-2.5 rotate-45 bg-[#1F1D1A] border-r border-b border-white/10" />
                  </span>
                </p>
              </div>

              {/* Margin Sticker */}
              <span className="absolute right-5 top-[48%] text-[18px] sm:text-[21px] drop-shadow-sm">
                💡
              </span>
            </div>

            {/* Bottom Saved Toast Indicator */}
            <div className="hidden sm:flex absolute bottom-4 right-5 popover-dark !rounded-lg px-3 py-1.5 items-center gap-2 text-[11px] font-medium">
              <Check className="w-3 h-3 text-[#9FBF94]" strokeWidth={2.5} />
              <span>Progress saved · Page 1 of 3</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
