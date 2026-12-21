'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import {
  FileText,
  Search,
  Download,
  ArrowRight,
  Trash2,
  Highlighter,
  X,
} from 'lucide-react';

interface NoteItem {
  id: string;
  pageNumber: number;
  selectedText: string;
  color: string;
  note?: string | null;
  type: string;
  createdAt: string;
  book: {
    id: string;
    title: string;
    author: string;
  };
}

export default function NotesWorkspacePage() {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBookFilter, setSelectedBookFilter] = useState('');
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/notes?search=${encodeURIComponent(search)}&bookId=${selectedBookFilter}`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data.notes || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [search, selectedBookFilter]);

  const handleDelete = async () => {
    if (!deletingNoteId) return;
    try {
      setIsDeleting(true);
      await fetch(`/api/annotations?id=${deletingNoteId}`, { method: 'DELETE' });
      setDeletingNoteId(null);
      fetchNotes();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Export as Markdown
  const exportMarkdown = () => {
    let md = `# Leaflet Notes & Highlights Export\n\nGenerated on ${new Date().toLocaleDateString()}\n\n`;

    const booksMap: Record<string, NoteItem[]> = {};
    notes.forEach((n) => {
      const key = n.book.title;
      if (!booksMap[key]) booksMap[key] = [];
      booksMap[key].push(n);
    });

    Object.entries(booksMap).forEach(([bookTitle, items]) => {
      md += `## ${bookTitle}\n`;
      items.forEach((item) => {
        md += `> "${item.selectedText}" (Page ${item.pageNumber})\n`;
        if (item.note) {
          md += `*Note:* ${item.note}\n`;
        }
        md += `\n`;
      });
      md += `\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leaflet-notes-export-${Date.now()}.md`;
    a.click();
  };

  // Export as JSON
  const exportJson = () => {
    const jsonStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leaflet-notes-export-${Date.now()}.json`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col font-sans">
      <Navbar />

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-12 w-full space-y-10">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[var(--border-main)] pb-8">
          <div>
            <div className="eyebrow mb-2.5">Commonplace Book</div>
            <h1 className="font-serif-editorial text-[40px] sm:text-[52px] leading-[1.02] tracking-[-0.025em]">
              Notes Workspace
            </h1>
            <p className="text-[14.5px] text-[var(--text-muted)] mt-2">
              All extracted thoughts, highlights, and marginalia across your library.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button onClick={exportMarkdown} className="btn btn-secondary">
              <Download className="w-4 h-4 text-[var(--accent-main)]" strokeWidth={1.75} />
              <span>Export Markdown</span>
            </button>

            <button onClick={exportJson} className="btn btn-primary">
              <FileText className="w-4 h-4" strokeWidth={1.75} />
              <span>Export JSON</span>
            </button>
          </div>
        </header>

        {/* Toolbar */}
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
              placeholder="Search thoughts or quotes..."
              className="input input-with-icon h-9 text-[13.5px]"
            />
          </div>

          <div className="text-[12.5px] text-[var(--text-subtle)] tabular">
            {notes.length} {notes.length === 1 ? 'entry' : 'total entries'}
          </div>
        </div>

        {/* Notes Feed */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="surface p-6 space-y-4 relative overflow-hidden">
                <div className="absolute inset-0 skeleton-shimmer pointer-events-none" />
                <div className="flex items-center justify-between">
                  <div className="h-4 w-36 bg-[var(--bg-card)] rounded animate-pulse" />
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
        ) : notes.length === 0 ? (
          <div className="py-20 text-center max-w-md mx-auto space-y-4 rounded-[16px] border border-dashed border-[var(--border-strong)] p-10 bg-[var(--bg-surface)]">
            <div className="w-11 h-11 rounded-lg bg-[var(--bg-card)] text-[var(--text-muted)] mx-auto flex items-center justify-center">
              <Highlighter className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <h3 className="font-serif-editorial text-[30px] leading-tight">No notes found</h3>
            <p className="text-[14px] leading-relaxed text-[var(--text-muted)]">
              When you highlight text or write sticky notes in the PDF reader, they will appear here automatically.
            </p>
            <div className="pt-2">
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                Open Library
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {notes.map((note) => (
              <article
                key={note.id}
                className="surface p-6 sm:p-7 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] transition-all duration-200 flex flex-col justify-between gap-5 group"
              >
                <div className="space-y-4">
                  {/* Book + Page Header */}
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/read/${note.book.id}`}
                        className="font-serif-editorial text-[20px] leading-tight text-[var(--text-main)] hover:text-[var(--accent-main)] transition-colors block truncate"
                      >
                        {note.book.title}
                      </Link>
                      {note.book.author && (
                        <span className="text-[12px] text-[var(--text-subtle)]">{note.book.author}</span>
                      )}
                    </div>
                    <span className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] tabular shrink-0">
                      <span
                        className="w-2 h-2 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: note.color || '#fef08a' }}
                      />
                      Page {note.pageNumber}
                    </span>
                  </div>

                  {/* Quoted Passage */}
                  <blockquote
                    className="font-reading italic text-[16.5px] leading-[1.65] text-[var(--text-main)] pl-4 border-l-2"
                    style={{ borderLeftColor: note.color || '#e9cf55' }}
                  >
                    &ldquo;{note.selectedText}&rdquo;
                  </blockquote>

                  {/* Personal Note */}
                  {note.note && (
                    <div className="pt-3 border-t border-[var(--border-subtle)] space-y-1.5">
                      <span className="eyebrow !text-[10px]">Marginalia</span>
                      <p className="text-[13.5px] leading-relaxed text-[var(--text-muted)]">
                        {note.note}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[12.5px]">
                  <Link
                    href={`/read/${note.book.id}`}
                    className="font-medium text-[var(--text-main)] hover:text-[var(--accent-main)] transition-colors flex items-center gap-1.5"
                  >
                    <span>Jump to Book</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Link>

                  <button
                    onClick={() => setDeletingNoteId(note.id)}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--danger)] hover:bg-[var(--danger-light)] transition-all cursor-pointer"
                    title="Delete Note"
                    aria-label="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      {/* Delete Note Confirmation Modal */}
      {deletingNoteId && (
        <div className="dialog-backdrop" onClick={() => !isDeleting && setDeletingNoteId(null)}>
          <div className="dialog max-w-sm p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <div className="eyebrow mb-1 text-[var(--danger)]">Remove Entry</div>
                <h3 className="font-serif-editorial text-[26px] leading-none">Delete this note?</h3>
              </div>
              <button
                onClick={() => setDeletingNoteId(null)}
                disabled={isDeleting}
                className="icon-btn -mr-1.5 -mt-1"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[var(--text-muted)]">
              This highlight and any attached note will be permanently removed from your commonplace book.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setDeletingNoteId(null)}
                disabled={isDeleting}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="btn btn-danger btn-sm"
              >
                {isDeleting ? 'Deleting...' : 'Delete Note'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
