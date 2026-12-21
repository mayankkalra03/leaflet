'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { UploadModal } from '@/components/library/UploadModal';
import {
  Plus,
  Search,
  Star,
  Trash2,
  Edit2,
  ArrowRight,
  LayoutGrid,
  List,
  Book,
  X,
} from 'lucide-react';

interface BookItem {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  fileUrl: string;
  fileSize: number;
  totalPages: number;
  isFavorite: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  progress?: {
    currentPage: number;
    progressPercent: number;
    lastReadAt: string;
  } | null;
  _count?: {
    annotations: number;
    bookmarks: number;
    stickers: number;
  };
}

// Restrained clothbound editorial palettes for book covers (deterministic by book id/title)
const COVER_PALETTES = [
  { bg: '#262320', fg: '#EFECE6', muted: '#A9A297', rule: 'rgba(239,236,230,0.16)' }, // Charcoal linen
  { bg: '#5B3424', fg: '#F4EAE2', muted: '#CFAFA0', rule: 'rgba(244,234,226,0.18)' }, // Terracotta oxblood
  { bg: '#2F3D34', fg: '#EAECE5', muted: '#9EAD9F', rule: 'rgba(234,236,229,0.16)' }, // Deep sage cloth
  { bg: '#273240', fg: '#E9EDF2', muted: '#99A8B8', rule: 'rgba(233,237,242,0.16)' }, // Slate ink
  { bg: '#4A3F35', fg: '#F2ECE3', muted: '#B8ACA0', rule: 'rgba(242,236,227,0.16)' }, // Warm umber
  { bg: '#E7E0D3', fg: '#23201C', muted: '#6E685F', rule: 'rgba(35,32,28,0.14)' },    // Heavy parchment
];

function getCoverPalette(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return COVER_PALETTES[hash % COVER_PALETTES.length];
}

function BookCover({
  book,
  size = 'md',
}: {
  book: BookItem;
  size?: 'sm' | 'md' | 'lg';
}) {
  const palette = getCoverPalette(book.id || book.title);
  const dimensions =
    size === 'lg'
      ? 'w-[104px] h-[148px] sm:w-[120px] sm:h-[172px] p-4'
      : size === 'sm'
      ? 'w-11 h-14 p-1.5'
      : 'w-[120px] h-[168px] p-3.5';

  return (
    <div
      className={`relative shrink-0 rounded-[4px] overflow-hidden flex flex-col justify-between select-none transition-transform duration-300 ease-out ${dimensions}`}
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
        boxShadow:
          'inset 4px 0 0 rgba(0,0,0,0.16), inset -1px 0 0 rgba(255,255,255,0.08), 0 1px 2px rgba(31,29,26,0.12), 0 12px 24px -10px rgba(31,29,26,0.34)',
      }}
    >
      {/* Subtle spine groove */}
      <div
        className="absolute inset-y-0 left-[7px] w-px pointer-events-none"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
      />
      <div className="relative z-10 pl-1">
        {size !== 'sm' && (
          <div
            className="text-[9.5px] tracking-[0.12em] uppercase truncate pb-2 mb-2 border-b"
            style={{ color: palette.muted, borderColor: palette.rule }}
          >
            {book.author || 'Unknown'}
          </div>
        )}
        <div
          className={`font-serif-editorial leading-[1.12] ${
            size === 'lg'
              ? 'text-[17px] sm:text-[19px] line-clamp-3'
              : size === 'sm'
              ? 'text-[10px] line-clamp-2'
              : 'text-[16px] line-clamp-3'
          }`}
        >
          {book.title}
        </div>
      </div>

      {size !== 'sm' && (
        <div
          className="relative z-10 pl-1 flex items-center justify-between text-[9.5px] tracking-[0.06em] uppercase tabular"
          style={{ color: palette.muted }}
        >
          <span>PDF</span>
          <span>{book.totalPages}p</span>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [continueBook, setContinueBook] = useState<BookItem | null>(null);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterFavorite, setFilterFavorite] = useState(false);
  const [sort, setSort] = useState<'recent' | 'title' | 'author'>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<{ id: string; title: string; author: string } | null>(null);
  const [deletingBook, setDeletingBook] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUserAndBooks = async () => {
    try {
      setLoading(true);
      const [meRes, booksRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch(`/api/books?favorite=${filterFavorite}&sort=${sort}`),
      ]);

      if (meRes.ok) {
        const meData = await meRes.json();
        setUser(meData.user);
      }

      if (booksRes.ok) {
        const booksData = await booksRes.json();
        const fetchedBooks: BookItem[] = booksData.books || [];
        setBooks(fetchedBooks);

        // Calculate the true most recently read book across the library
        const sortedByRead = [...fetchedBooks].sort((a, b) => {
          const timeA = a.progress?.lastReadAt ? new Date(a.progress.lastReadAt).getTime() : new Date(a.updatedAt).getTime();
          const timeB = b.progress?.lastReadAt ? new Date(b.progress.lastReadAt).getTime() : new Date(b.updatedAt).getTime();
          return timeB - timeA;
        });

        setContinueBook(sortedByRead[0] || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserAndBooks();
  }, [filterFavorite, sort]);

  const handleToggleFavorite = async (id: string, currentFav: boolean) => {
    try {
      await fetch(`/api/books/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: !currentFav }),
      });
      fetchUserAndBooks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBook = async () => {
    if (!deletingBook) return;
    try {
      setIsDeleting(true);
      await fetch(`/api/books/${deletingBook.id}`, { method: 'DELETE' });
      setDeletingBook(null);
      fetchUserAndBooks();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateBook = async () => {
    if (!editingBook) return;
    try {
      await fetch(`/api/books/${editingBook.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingBook.title,
          author: editingBook.author,
        }),
      });
      setEditingBook(null);
      fetchUserAndBooks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLaunchDemo = async () => {
    const res = await fetch('/api/seed-demo');
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    }
  };

  // 100% Guaranteed Instant Case-Insensitive Filtered Books
  const displayBooks = books.filter((book) => {
    if (!search.trim()) return true;
    const query = search.toLowerCase().trim();
    const titleMatch = (book.title || '').toLowerCase().includes(query);
    const authorMatch = (book.author || '').toLowerCase().includes(query);
    return titleMatch || authorMatch;
  });

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 w-full space-y-10">
        {/* Top Header Greeting */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[var(--border-main)] pb-8">
          <div>
            <div className="eyebrow mb-2.5">Personal Library</div>
            <h1 className="font-serif-editorial text-[40px] sm:text-[52px] leading-[1.02] tracking-[-0.025em]">
              Welcome back, <span className="italic">{user?.name || 'Reader'}</span>
            </h1>
            <p className="text-[14.5px] text-[var(--text-muted)] mt-2">
              Your digital library workspace &amp; active reading notes.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button onClick={() => setIsUploadOpen(true)} className="btn btn-primary">
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Upload PDF</span>
            </button>
          </div>
        </header>

        {/* Continue Reading Hero Banner */}
        {continueBook && (
          <section className="surface relative overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8">
            <div className="flex items-center gap-6 sm:gap-8 min-w-0">
              <BookCover book={continueBook} size="lg" />

              <div className="space-y-3 min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-main)]" />
                  <span className="eyebrow !text-[var(--accent-main)]">Continue Reading</span>
                </div>

                <div>
                  <h2 className="font-serif-editorial text-[28px] sm:text-[34px] leading-[1.06] tracking-[-0.02em] truncate">
                    {continueBook.title}
                  </h2>
                  <p className="text-[14px] text-[var(--text-muted)] mt-1">
                    by <span className="font-reading italic text-[var(--text-main)]">{continueBook.author}</span>
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="w-full sm:w-72 space-y-1.5 pt-1">
                  <div className="flex justify-between text-[12px] text-[var(--text-muted)] tabular">
                    <span>
                      Page {continueBook.progress?.currentPage || 1} of {continueBook.totalPages}
                    </span>
                    <span className="text-[var(--text-main)] font-medium">
                      {Math.round(continueBook.progress?.progressPercent || 0)}%
                    </span>
                  </div>
                  <div className="h-[3px] w-full bg-[var(--bg-card)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-main)] rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(continueBook.progress?.progressPercent || 0, 3)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <Link
              href={`/read/${continueBook.id}`}
              className="btn btn-primary btn-lg w-full md:w-auto shrink-0 group"
            >
              <span>Resume Reading</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
            </Link>
          </section>
        )}

        {/* Toolbar & Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or author..."
              className="input input-with-icon h-9 text-[13.5px]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto sm:justify-end">
            {/* Favorites Toggle */}
            <button
              onClick={() => setFilterFavorite(!filterFavorite)}
              className={`h-9 px-3 rounded-[8px] text-[12.5px] font-medium flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filterFavorite
                  ? 'bg-[var(--accent-light)] text-[var(--accent-ink)] border-[var(--accent-main)]/35'
                  : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-main)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 shrink-0 ${
                  filterFavorite ? 'fill-[var(--accent-main)] text-[var(--accent-main)]' : ''
                }`}
                strokeWidth={1.75}
              />
              <span>Favorites<span className="hidden sm:inline"> Only</span></span>
            </button>

            {/* Sort Select */}
            <select
              value={sort}
              onChange={(e: any) => setSort(e.target.value)}
              className="h-9 min-w-0 flex-1 sm:flex-none px-2.5 sm:px-3 rounded-[8px] text-[12.5px] font-medium border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--border-strong)] focus:outline-none focus:border-[var(--accent-main)] cursor-pointer"
            >
              <option value="recent">Recently Opened</option>
              <option value="title">Title (A-Z)</option>
              <option value="author">Author (A-Z)</option>
            </select>

            {/* View Mode */}
            <div className="segmented shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                data-active={viewMode === 'grid'}
                title="Grid view"
                aria-label="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                data-active={viewMode === 'list'}
                title="List view"
                aria-label="List view"
              >
                <List className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {/* Books List Grid / Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-fadeIn">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="surface overflow-hidden p-5 space-y-4 relative"
              >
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
        ) : displayBooks.length === 0 ? (
          search || filterFavorite ? (
            <div className="py-16 text-center max-w-md mx-auto space-y-4 rounded-[16px] border border-dashed border-[var(--border-strong)] p-10 bg-[var(--bg-surface)]">
              <div className="w-11 h-11 rounded-lg bg-[var(--bg-card)] text-[var(--text-muted)] mx-auto flex items-center justify-center">
                <Search className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="font-serif-editorial text-[28px] leading-tight">No books found</h3>
              <p className="text-[14px] leading-relaxed text-[var(--text-muted)]">
                {search
                  ? `No books match "${search}". Try searching for another title or author.`
                  : 'No favorite books found in your library.'}
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-2">
                {search && (
                  <button onClick={() => setSearch('')} className="btn btn-primary btn-sm">
                    Clear Search
                  </button>
                )}
                {filterFavorite && (
                  <button onClick={() => setFilterFavorite(false)} className="btn btn-secondary btn-sm">
                    Show All Books
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="py-20 text-center max-w-md mx-auto space-y-4 rounded-[16px] border border-dashed border-[var(--border-strong)] p-10 bg-[var(--bg-surface)]">
              <div className="w-11 h-11 rounded-lg bg-[var(--bg-card)] text-[var(--text-muted)] mx-auto flex items-center justify-center">
                <Book className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="font-serif-editorial text-[30px] leading-tight">Your library is empty</h3>
              <p className="text-[14px] leading-relaxed text-[var(--text-muted)]">
                Upload your first PDF book or open our built-in interactive demo volume to start reading.
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-2">
                <button onClick={handleLaunchDemo} className="btn btn-primary btn-sm">
                  Open Demo Reader
                </button>
                <button onClick={() => setIsUploadOpen(true)} className="btn btn-secondary btn-sm">
                  Upload PDF
                </button>
              </div>
            </div>
          )
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayBooks.map((book) => {
              const pct = Math.round(book.progress?.progressPercent || 0);
              return (
                <article
                  key={book.id}
                  className="group surface overflow-hidden hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] transition-all duration-200 flex flex-col justify-between relative"
                >
                  {/* Cover Shelf Stage */}
                  <div className="relative px-5 pt-4 pb-6 bg-[var(--bg-sunken)] border-b border-[var(--border-subtle)] flex flex-col items-center">
                    <div className="w-full flex items-center justify-between mb-3">
                      <button
                        onClick={() => handleToggleFavorite(book.id, book.isFavorite)}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--accent-main)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                        title={book.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        aria-label={book.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            book.isFavorite ? 'fill-[var(--accent-main)] text-[var(--accent-main)]' : ''
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>

                      {book.isDemo && <span className="badge !bg-[var(--bg-surface)] border border-[var(--border-main)]">Demo</span>}
                    </div>

                    <Link href={`/read/${book.id}`} className="block group-hover:-translate-y-1 transition-transform duration-300">
                      <BookCover book={book} size="md" />
                    </Link>
                  </div>

                  {/* Metadata & Actions */}
                  <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <Link href={`/read/${book.id}`} className="block">
                        <h3 className="font-serif-editorial text-[21px] leading-[1.15] text-[var(--text-main)] group-hover:text-[var(--accent-main)] transition-colors line-clamp-1">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-[12.5px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                        {book.author}
                      </p>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11.5px] text-[var(--text-subtle)] tabular">
                        <span>
                          p. {book.progress?.currentPage || 1} / {book.totalPages}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-[2.5px] w-full bg-[var(--bg-card)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent-main)] rounded-full"
                          style={{ width: `${Math.max(book.progress?.progressPercent || 0, 3)}%` }}
                        />
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 flex items-center justify-between border-t border-[var(--border-subtle)] text-[12.5px]">
                      <Link
                        href={`/read/${book.id}`}
                        className="font-medium text-[var(--text-main)] hover:text-[var(--accent-main)] transition-colors flex items-center gap-1"
                      >
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </Link>

                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => setEditingBook({ id: book.id, title: book.title, author: book.author })}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
                          title="Edit metadata"
                        >
                          <Edit2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          onClick={() => setDeletingBook({ id: book.id, title: book.title })}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--danger)] hover:bg-[var(--danger-light)] transition-colors cursor-pointer"
                          title="Delete book"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="surface divide-y divide-[var(--border-subtle)] overflow-hidden">
            {displayBooks.map((book) => {
              const pct = Math.round(book.progress?.progressPercent || 0);
              return (
                <div
                  key={book.id}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-sunken)]/60 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      onClick={() => handleToggleFavorite(book.id, book.isFavorite)}
                      className="text-[var(--text-subtle)] hover:text-[var(--accent-main)] transition-colors shrink-0 cursor-pointer"
                      aria-label="Toggle favorite"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          book.isFavorite ? 'fill-[var(--accent-main)] text-[var(--accent-main)]' : ''
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>

                    <BookCover book={book} size="sm" />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/read/${book.id}`}
                          className="font-serif-editorial text-[20px] leading-tight text-[var(--text-main)] hover:text-[var(--accent-main)] transition-colors truncate"
                        >
                          {book.title}
                        </Link>
                        {book.isDemo && <span className="badge">Demo</span>}
                      </div>
                      <p className="text-[12.5px] text-[var(--text-muted)] truncate">
                        {book.author} <span className="mx-1.5 text-[var(--border-strong)]">·</span>{' '}
                        <span className="tabular">{book.totalPages} pages</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-5 shrink-0">
                    <div className="hidden md:flex items-center gap-3 w-40">
                      <div className="h-[2.5px] flex-1 bg-[var(--bg-card)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent-main)] rounded-full"
                          style={{ width: `${Math.max(book.progress?.progressPercent || 0, 3)}%` }}
                        />
                      </div>
                      <span className="text-[11.5px] text-[var(--text-muted)] tabular w-9 text-right">
                        {pct}%
                      </span>
                    </div>

                    <div className="hidden sm:block text-right">
                      <span className="text-[12px] text-[var(--text-subtle)] tabular">
                        Page {book.progress?.currentPage || 1}
                      </span>
                    </div>

                    <Link href={`/read/${book.id}`} className="btn btn-primary btn-sm">
                      Read
                    </Link>

                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => setEditingBook({ id: book.id, title: book.title, author: book.author })}
                        className="icon-btn"
                        title="Edit metadata"
                      >
                        <Edit2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        onClick={() => setDeletingBook({ id: book.id, title: book.title })}
                        className="icon-btn hover:!text-[var(--danger)] hover:!bg-[var(--danger-light)]"
                        title="Delete book"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={fetchUserAndBooks}
      />

      {/* Rename Metadata Modal */}
      {editingBook && (
        <div className="dialog-backdrop">
          <div className="dialog max-w-sm p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="eyebrow mb-1">Metadata</div>
                <h3 className="font-serif-editorial text-[26px] leading-none">Edit Book Details</h3>
              </div>
              <button onClick={() => setEditingBook(null)} className="icon-btn -mr-1.5 -mt-1" aria-label="Close">
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="field-label">Title</label>
                <input
                  type="text"
                  value={editingBook.title}
                  onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="field-label">Author</label>
                <input
                  type="text"
                  value={editingBook.author}
                  onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button onClick={() => setEditingBook(null)} className="btn btn-ghost btn-sm">
                Cancel
              </button>
              <button onClick={handleUpdateBook} className="btn btn-primary btn-sm">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Book Confirmation Modal */}
      {deletingBook && (
        <div className="dialog-backdrop" onClick={() => !isDeleting && setDeletingBook(null)}>
          <div className="dialog max-w-sm p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="eyebrow mb-1 text-[var(--danger)]">Remove Book</div>
                <h3 className="font-serif-editorial text-[26px] leading-none">Delete from library?</h3>
              </div>
              <button
                onClick={() => setDeletingBook(null)}
                disabled={isDeleting}
                className="icon-btn -mr-1.5 -mt-1"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[var(--text-muted)]">
              <span className="font-medium text-[var(--text-main)]">{deletingBook.title}</span> and all of its highlights, notes, and bookmarks will be permanently removed.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setDeletingBook(null)}
                disabled={isDeleting}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteBook}
                disabled={isDeleting}
                className="btn btn-danger btn-sm"
              >
                {isDeleting ? 'Deleting...' : 'Delete Book'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
