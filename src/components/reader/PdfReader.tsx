'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Bookmark,
  Highlighter,
  Search,
  List,
  Smile,
  HelpCircle,
  X,
  FileText,
  Trash2,
  Plus,
  Check,
  RotateCw,
  ExternalLink,
  PanelLeft,
} from 'lucide-react';

// Configure pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

interface AnnotationItem {
  id: string;
  pageNumber: number;
  selectedText: string;
  color: string;
  note?: string | null;
  type: string;
  createdAt: string;
}

interface BookmarkItem {
  id: string;
  pageNumber: number;
  title?: string | null;
}

interface StickerItem {
  id: string;
  pageNumber: number;
  emoji: string;
  note?: string | null;
  xPercent: number;
  yPercent: number;
  scale: number;
  rotation: number;
}

interface TocItem {
  title: string;
  pageNumber: number;
  items?: TocItem[];
}

interface SearchResult {
  pageNumber: number;
  snippet: string;
}

interface PdfReaderProps {
  book: {
    id: string;
    title: string;
    author: string;
    fileUrl: string;
    totalPages: number;
    progress?: {
      currentPage: number;
      progressPercent: number;
    } | null;
  };
}

const EMOJI_STICKERS = ['⭐', '❤️', '💡', '🔥', '❗', '🤔', '😂', '📌'];
const STICKER_LABELS: Record<string, string> = {
  '⭐': 'Favorite',
  '❤️': 'Loved',
  '💡': 'Insight',
  '🔥': 'Key Passage',
  '❗': 'Important',
  '🤔': 'Question',
  '😂': 'Humor',
  '📌': 'Pinned',
};
const HIGHLIGHT_COLORS = [
  { name: 'Yellow', value: '#fef08a', class: 'bg-yellow-300' },
  { name: 'Green', value: '#bbf7d0', class: 'bg-green-300' },
  { name: 'Blue', value: '#bfdbfe', class: 'bg-blue-300' },
  { name: 'Pink', value: '#fbcfe8', class: 'bg-pink-300' },
  { name: 'Orange', value: '#fed7aa', class: 'bg-orange-300' },
];

export function PdfReader({ book }: PdfReaderProps) {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState(book.totalPages || 1);
  const [currentPage, setCurrentPage] = useState(book.progress?.currentPage || 1);
  const [scale, setScale] = useState(1.1);
  const [fitMode, setFitMode] = useState<'width' | 'page' | 'custom'>('width');
  const [readerTheme, setReaderTheme] = useState<'light' | 'sepia' | 'dark'>('light');

  // Sidebar & Modals
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [activeTab, setActiveTab] = useState<'toc' | 'annotations' | 'search' | 'stickers'>('toc');
  const [helpOpen, setHelpOpen] = useState(false);

  // Annotations / Bookmarks / Stickers Data
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [toc, setToc] = useState<TocItem[]>([]);

  // Sticker Note State
  const [stickerNoteInput, setStickerNoteInput] = useState('');
  const [editingStickerId, setEditingStickerId] = useState<string | null>(null);
  const [editingStickerNote, setEditingStickerNote] = useState('');

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Text Selection State
  const [selection, setSelection] = useState<{
    text: string;
    x: number;
    y: number;
    pageNumber: number;
  } | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [showNoteField, setShowNoteField] = useState(false);
  const [showAddPageNote, setShowAddPageNote] = useState(false);
  const [pageNoteText, setPageNoteText] = useState('');
  const [pageNoteColor, setPageNoteColor] = useState('#fef08a');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2800);
  };

  // Canvas & Layer Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const annotationLayerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const currentRenderTaskRef = useRef<any>(null);
  const currentTextLayerTaskRef = useRef<any>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [textLayerReadyKey, setTextLayerReadyKey] = useState(0);

  const [isDocLoading, setIsDocLoading] = useState(true);
  const [isPageRendering, setIsPageRendering] = useState(false);
  const [isDetectingToc, setIsDetectingToc] = useState(false);

  // Load PDF Document & Extract Outline
  useEffect(() => {
    let isMounted = true;
    setIsDocLoading(true);
    const loadingTask = pdfjsLib.getDocument(book.fileUrl);

    loadingTask.promise.then(
      async (doc) => {
        if (!isMounted) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setIsDocLoading(false);

        // Extract TOC Outline (3-tier smart extraction)
        try {
          setIsDetectingToc(true);
          let parsedToc: TocItem[] = [];

          // Strategy 1: Check embedded PDF metadata outline
          try {
            const outline = await doc.getOutline();
            if (outline && outline.length > 0) {
              const extractItems = async (items: any[]): Promise<TocItem[]> => {
                const result: TocItem[] = [];
                for (const item of items) {
                  let pageNumber = 1;
                  if (item.dest) {
                    try {
                      const destRef = typeof item.dest === 'string' ? await doc.getDestination(item.dest) : item.dest;
                      if (Array.isArray(destRef) && destRef[0]) {
                        const destIndex = await doc.getPageIndex(destRef[0]);
                        pageNumber = destIndex + 1;
                      }
                    } catch {
                      // Fallback
                    }
                  }
                  if (item.title) {
                    result.push({ title: item.title.trim(), pageNumber });
                  }
                  if (item.items && item.items.length > 0) {
                    const children = await extractItems(item.items);
                    result.push(...children);
                  }
                }
                return result;
              };

              parsedToc = await extractItems(outline);
            }
          } catch (e) {
            console.warn('PDF embedded outline error:', e);
          }

          // Strategy 2: Scan early pages for a printed "Contents" page with link annotations
          if (parsedToc.length === 0) {
            const maxContentsPages = Math.min(doc.numPages, 25);
            for (let pNum = 1; pNum <= maxContentsPages; pNum++) {
              try {
                const page = await doc.getPage(pNum);
                const textContent = await page.getTextContent();
                const pageRawText = textContent.items.map((it: any) => it.str).join(' ');

                if (/contents|table of contents/i.test(pageRawText)) {
                  const annotations = await page.getAnnotations();
                  const linkAnns = annotations.filter((a: any) => a.subtype === 'Link' && (a.dest || typeof a.dest === 'string'));

                  if (linkAnns.length > 0) {
                    for (const link of linkAnns) {
                      let targetPage = 1;
                      try {
                        const destRef = typeof link.dest === 'string' ? await doc.getDestination(link.dest) : link.dest;
                        if (Array.isArray(destRef) && destRef[0]) {
                          const destIndex = await doc.getPageIndex(destRef[0]);
                          targetPage = destIndex + 1;
                        }
                      } catch {
                        continue;
                      }

                      // Match overlapping text in annotation rect (strictly line-by-line)
                      let label = '';
                      if (link.rect && textContent.items) {
                        const [lx1, ly1, lx2, ly2] = link.rect;
                        const minX = Math.min(lx1, lx2);
                        const maxX = Math.max(lx1, lx2);
                        const minY = Math.min(ly1, ly2);
                        const maxY = Math.max(ly1, ly2);
                        const centerY = (minY + maxY) / 2;

                        const rawItems = textContent.items as any[];
                        const matchingItems = rawItems.filter((item: any) => {
                          if (!item.transform) return false;
                          const itemX = item.transform[4];
                          const itemY = item.transform[5];
                          // Match items strictly overlapping the annotation box
                          return itemX >= minX - 4 && itemX <= maxX + 4 && itemY >= minY - 2 && itemY <= maxY + 4;
                        });

                        // Group overlapping items by Y baseline to isolate distinct lines
                        const lineGroups = new Map<number, any[]>();
                        for (const it of matchingItems) {
                          const y = Math.round(it.transform[5]);
                          let foundKey: number | null = null;
                          for (const k of lineGroups.keys()) {
                            if (Math.abs(k - y) <= 4) {
                              foundKey = k;
                              break;
                            }
                          }
                          const key = foundKey !== null ? foundKey : y;
                          if (!lineGroups.has(key)) lineGroups.set(key, []);
                          lineGroups.get(key)!.push(it);
                        }

                        // Pick the single line closest to annotation vertical center
                        let bestLineItems: any[] = [];
                        let minDistance = Infinity;
                        for (const [yKey, items] of lineGroups.entries()) {
                          const dist = Math.abs(yKey - centerY);
                          if (dist < minDistance) {
                            minDistance = dist;
                            bestLineItems = items;
                          }
                        }

                        bestLineItems.sort((a, b) => (a as any).transform[4] - (b as any).transform[4]);
                        label = bestLineItems.map((it: any) => it.str).join(' ').trim();
                      }

                      if (!label) {
                        label = typeof link.dest === 'string' ? link.dest.replace(/[-_]/g, ' ') : `Page ${targetPage}`;
                      }

                      // Clean and format TOC title (remove duplicate chapter prefixes and trailing punctuation)
                      let cleanedLabel = label.replace(/\s+/g, ' ').trim();

                      // If multiple "Chapter X" mentions were joined in one string, extract the last/primary one
                      const chapterMatches = cleanedLabel.match(/chapter\s+[\w\d]+/gi);
                      if (chapterMatches && chapterMatches.length > 1) {
                        cleanedLabel = chapterMatches[chapterMatches.length - 1];
                      }

                      // Strip trailing dots, colons, dashes (e.g. "Chapter 1." -> "Chapter 1")
                      cleanedLabel = cleanedLabel.replace(/[.:\-_]+$/, '').trim();

                      // Standardize formatting
                      if (/^chapter\s+\d+$/i.test(cleanedLabel)) {
                        const num = cleanedLabel.replace(/chapter\s+/i, '');
                        cleanedLabel = `Chapter ${num}`;
                      } else if (/^part\s+/i.test(cleanedLabel)) {
                        cleanedLabel = cleanedLabel.toUpperCase();
                      }

                      if (cleanedLabel && !parsedToc.some((it) => it.title === cleanedLabel && it.pageNumber === targetPage)) {
                        parsedToc.push({ title: cleanedLabel, pageNumber: targetPage });
                      }
                    }
                  }
                }
              } catch {
                // continue to next page
              }
            }
          }

          // Strategy 3: Scan page headers across the book for chapter headings
          if (parsedToc.length === 0) {
            const maxPagesToScan = Math.min(doc.numPages, 120);
            const chapterHeadingRegex = /^(?:(?:part|volume|book|section)\s+(?:[0-9]+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)|(?:chapter\s+(?:[0-9]+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|twenty-one|twenty-two|twenty-three|twenty-four|twenty-five|twenty-six|twenty-seven|twenty-eight|twenty-nine|thirty))|prologue|epilogue|introduction|preface|afterword|appendix|conclusion)\b/i;

            for (let pNum = 1; pNum <= maxPagesToScan; pNum++) {
              try {
                const page = await doc.getPage(pNum);
                const textContent = await page.getTextContent();
                const lines: string[] = [];
                let currentLine = '';
                let lastY: number | null = null;

                for (const item of textContent.items as any[]) {
                  const text = item.str?.trim();
                  if (!text) continue;
                  const y = item.transform ? Math.round(item.transform[5]) : 0;
                  if (lastY !== null && Math.abs(y - lastY) > 8) {
                    if (currentLine) lines.push(currentLine);
                    currentLine = text;
                  } else {
                    currentLine = currentLine ? `${currentLine} ${text}` : text;
                  }
                  lastY = y;
                }
                if (currentLine) lines.push(currentLine);

                for (const line of lines.slice(0, 5)) {
                  let trimmed = line.trim();
                  if (chapterHeadingRegex.test(trimmed) && trimmed.length < 55) {
                    trimmed = trimmed.replace(/[.:\-_]+$/, '').trim();
                    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
                    if (!parsedToc.some((it) => it.title.toLowerCase() === formatted.toLowerCase())) {
                      parsedToc.push({ title: formatted, pageNumber: pNum });
                    }
                    break;
                  }
                }
              } catch {
                // ignore
              }
            }
          }

          if (isMounted && parsedToc.length > 0) {
            parsedToc.sort((a, b) => a.pageNumber - b.pageNumber);
            setToc(parsedToc);
          }
        } catch (e) {
          console.warn('Could not extract TOC outline:', e);
        } finally {
          if (isMounted) setIsDetectingToc(false);
        }
      },
      (err) => {
        console.error('PDF load error:', err);
        if (isMounted) {
          setIsDocLoading(false);
          setIsDetectingToc(false);
        }
      }
    );

    return () => {
      isMounted = false;
    };
  }, [book.fileUrl]);

  // Fetch saved Annotations, Bookmarks & Stickers
  const fetchReaderData = useCallback(async () => {
    try {
      const [annRes, bmRes, stRes] = await Promise.all([
        fetch(`/api/annotations?bookId=${book.id}`),
        fetch(`/api/bookmarks?bookId=${book.id}`),
        fetch(`/api/stickers?bookId=${book.id}`),
      ]);

      if (annRes.ok) {
        const data = await annRes.json();
        setAnnotations(data.annotations || []);
      }
      if (bmRes.ok) {
        const data = await bmRes.json();
        setBookmarks(data.bookmarks || []);
      }
      if (stRes.ok) {
        const data = await stRes.json();
        setStickers(data.stickers || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, [book.id]);

  useEffect(() => {
    fetchReaderData();
  }, [fetchReaderData]);

  // Save Progress on Page Change
  useEffect(() => {
    if (!book.id) return;
    const percent = ((currentPage - 1) / Math.max(numPages - 1, 1)) * 100;
    const timer = setTimeout(() => {
      fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          currentPage,
          progressPercent: percent,
        }),
      }).catch(console.error);
    }, 800);

    return () => clearTimeout(timer);
  }, [currentPage, numPages, book.id]);

  // Render Page to Canvas
  const renderPage = useCallback(
    async (pageNumber: number) => {
      if (!pdfDoc || !canvasRef.current || !textLayerRef.current) return;

      // Cancel previous ongoing operations
      if (currentRenderTaskRef.current) {
        try {
          currentRenderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        currentRenderTaskRef.current = null;
      }

      if (currentTextLayerTaskRef.current) {
        try {
          currentTextLayerTaskRef.current.cancel();
        } catch {
          // ignore
        }
        currentTextLayerTaskRef.current = null;
      }

      setIsPageRendering(true);

      // Scroll reader viewport to top when beginning to render a page
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }

      try {
        const page = await pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');

        if (!context) return;

        // High DPI Support
        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;

        const renderTask = page.render({
          canvasContext: context,
          transform: transform || undefined,
          viewport,
        });

        currentRenderTaskRef.current = renderTask;

        try {
          await renderTask.promise;
          if (containerRef.current) {
            containerRef.current.scrollTop = 0;
          }
        } catch (renderErr: any) {
          if (renderErr?.name === 'RenderingCancelledException') {
            return;
          }
          throw renderErr;
        } finally {
          if (currentRenderTaskRef.current === renderTask) {
            currentRenderTaskRef.current = null;
          }
        }

        // Render Text Layer for Text Selection
        const textLayerDiv = textLayerRef.current;
        if (textLayerDiv) {
          textLayerDiv.innerHTML = '';
          textLayerDiv.style.width = `${Math.floor(viewport.width)}px`;
          textLayerDiv.style.height = `${Math.floor(viewport.height)}px`;
          textLayerDiv.style.setProperty('--scale-factor', `${viewport.scale}`);

          const textContent = await page.getTextContent();
          const hasText = textContent.items && textContent.items.length > 0;

          if (hasText) {
            const textTask = pdfjsLib.renderTextLayer({
              textContentSource: textContent,
              container: textLayerDiv,
              viewport,
              textDivs: [],
            });
            currentTextLayerTaskRef.current = textTask;
            await textTask.promise;
            setTextLayerReadyKey((k) => k + 1);
          }
        }

        // Render Annotation Layer for Clickable Links
        const annotationLayerDiv = annotationLayerRef.current;
        if (annotationLayerDiv) {
          annotationLayerDiv.innerHTML = '';
          annotationLayerDiv.style.width = `${Math.floor(viewport.width)}px`;
          annotationLayerDiv.style.height = `${Math.floor(viewport.height)}px`;

          const annotations = await page.getAnnotations();
          for (const item of annotations) {
            if (item.subtype === 'Link' && item.rect) {
              const rect = viewport.convertToViewportRectangle(item.rect);
              const minX = Math.min(rect[0], rect[2]);
              const minY = Math.min(rect[1], rect[3]);
              const width = Math.abs(rect[2] - rect[0]);
              const height = Math.abs(rect[3] - rect[1]);

              const linkEl = document.createElement('a');
              linkEl.style.position = 'absolute';
              linkEl.style.left = `${minX}px`;
              linkEl.style.top = `${minY}px`;
              linkEl.style.width = `${width}px`;
              linkEl.style.height = `${height}px`;
              linkEl.style.display = 'block';
              linkEl.style.cursor = 'pointer';
              linkEl.style.zIndex = '10';
              linkEl.className = 'hover:bg-blue-500/15 rounded-xs transition-colors';

              if (item.url) {
                linkEl.href = item.url;
                linkEl.target = '_blank';
                linkEl.rel = 'noopener noreferrer';
                linkEl.title = `Open link: ${item.url}`;
              } else if (item.dest) {
                linkEl.title = 'Jump to section';
                linkEl.onclick = async (e) => {
                  e.preventDefault();
                  try {
                    const destRef = typeof item.dest === 'string' ? await pdfDoc.getDestination(item.dest) : item.dest;
                    if (Array.isArray(destRef) && destRef[0]) {
                      const destIndex = await pdfDoc.getPageIndex(destRef[0]);
                      setCurrentPage(destIndex + 1);
                    }
                  } catch (err) {
                    console.warn('Destination jump error:', err);
                  }
                };
              }

              annotationLayerDiv.appendChild(linkEl);
            }
          }
        }
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('Render page error:', err);
        }
      } finally {
        setIsPageRendering(false);
      }
    },
    [pdfDoc, scale]
  );

  // Automatically scroll reader viewport to top whenever navigating to another page
  useEffect(() => {
    const scrollToTop = () => {
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    };

    scrollToTop();
    const rafId = requestAnimationFrame(scrollToTop);
    const timeoutId = setTimeout(scrollToTop, 50);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
    };
  }, [currentPage]);

  useEffect(() => {
    renderPage(currentPage);
    return () => {
      if (currentRenderTaskRef.current) {
        try {
          currentRenderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
      if (currentTextLayerTaskRef.current) {
        try {
          currentTextLayerTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [currentPage, renderPage]);

  // Visually highlight saved passages in text layer across single and multi-line spans
  useEffect(() => {
    const textLayerDiv = textLayerRef.current;
    if (!textLayerDiv) return;

    const pageAnns = annotations.filter((a) => a.pageNumber === currentPage);
    const spans = Array.from(textLayerDiv.querySelectorAll('span'));
    if (spans.length === 0) return;

    // Restore original text content to clear previous marks
    spans.forEach((span) => {
      if (span.dataset.rawText !== undefined) {
        span.textContent = span.dataset.rawText;
      } else {
        span.dataset.rawText = span.textContent || '';
      }
    });

    if (pageAnns.length === 0) return;

    const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const normalizeForSearch = (str: string) =>
      str
        // Typography ligatures expansion
        .replace(/\uFB00/g, 'ff')
        .replace(/\uFB01/g, 'fi')
        .replace(/\uFB02/g, 'fl')
        .replace(/\uFB03/g, 'ffi')
        .replace(/\uFB04/g, 'ffl')
        .replace(/\uFB05/g, 'ft')
        .replace(/\uFB06/g, 'st')
        // Quotes and apostrophes
        .replace(/[\u2018\u2019\u201A\u201B\u2032\u0060\u00B4]/g, "'")
        .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
        // Dashes & hyphens
        .replace(/[\u2013\u2014\u2015\u2212]/g, '-')
        // Soft hyphen and invisible characters
        .replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, '')
        // Non-breaking & special spaces
        .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, ' ');

    // Build contiguous representation of page text across all spans
    let combinedText = '';
    const charMap: Array<{ spanIndex: number; charIndex: number } | null> = [];

    for (let sIdx = 0; sIdx < spans.length; sIdx++) {
      const span = spans[sIdx];
      const raw = span.dataset.rawText || '';
      if (!raw) continue;

      if (combinedText.length > 0 && !/\s$/.test(combinedText) && !/^\s/.test(raw)) {
        combinedText += ' ';
        charMap.push(null);
      }

      for (let cIdx = 0; cIdx < raw.length; cIdx++) {
        combinedText += raw[cIdx];
        charMap.push({ spanIndex: sIdx, charIndex: cIdx });
      }
    }

    if (!combinedText) return;

    const normCombined = normalizeForSearch(combinedText);
    const usedRanges: Array<{ start: number; end: number }> = [];
    const spanIntervals = new Map<number, Array<{ start: number; end: number; color: string }>>();

    pageAnns.forEach((ann) => {
      const target = ann.selectedText?.trim();
      if (!target || target.toLowerCase() === 'page note' || target.startsWith('Note on Page')) return;

      const normTarget = normalizeForSearch(target);
      const rawTokens = normTarget.split(/\s+/).filter(Boolean);
      if (rawTokens.length === 0) return;

      // Clean punctuation from start/end of tokens for more resilient matching
      const cleanTokens = rawTokens.map((t) => t.replace(/^[^\w\d]+|[^\w\d]+$/g, '')).filter(Boolean);
      const tokensToUse = cleanTokens.length > 0 ? cleanTokens : rawTokens;

      // Allow letters within each word to have optional whitespace (handles drop-caps & kerning breaks like "M" + "ariam")
      const buildTokenPattern = (tok: string) => {
        const letters = Array.from(tok);
        return letters.map((ch) => escapeRegExp(ch)).join('\\s*');
      };

      const isSingleWord = tokensToUse.length === 1 && /^[\w'-]+$/u.test(tokensToUse[0]);
      const pattern = isSingleWord
        ? `\\b(${buildTokenPattern(tokensToUse[0])})\\b`
        : tokensToUse.map((t) => buildTokenPattern(t)).join('[\\s\\W]+');

      let regex: RegExp | null = null;
      try {
        regex = new RegExp(pattern, 'gi');
      } catch {
        try {
          regex = new RegExp(tokensToUse.map((t) => escapeRegExp(t)).join('[\\s\\W]+'), 'gi');
        } catch {
          regex = null;
        }
      }

      let chosenMatch: { index: number; length: number } | null = null;

      if (regex) {
        let match: RegExpExecArray | null = null;
        while ((match = regex.exec(normCombined)) !== null) {
          const start = match.index;
          const end = start + match[0].length;
          const alreadyUsed = usedRanges.some((r) => Math.max(r.start, start) < Math.min(r.end, end));
          if (!alreadyUsed) {
            chosenMatch = { index: start, length: match[0].length };
            break;
          }
          if (!chosenMatch) {
            chosenMatch = { index: start, length: match[0].length };
          }
        }
      }

      // Resilient fallback: sliding window search across words if regex didn't find a match
      if (!chosenMatch && tokensToUse.length > 0) {
        const firstTok = tokensToUse[0].toLowerCase();
        const lastTok = tokensToUse[tokensToUse.length - 1].toLowerCase();
        const lowerCombined = normCombined.toLowerCase();

        let searchIdx = 0;
        while (searchIdx < lowerCombined.length) {
          const foundFirst = lowerCombined.indexOf(firstTok, searchIdx);
          if (foundFirst === -1) break;

          let candidateEnd = foundFirst + firstTok.length;
          if (tokensToUse.length > 1) {
            const foundLast = lowerCombined.indexOf(lastTok, candidateEnd);
            if (foundLast !== -1 && foundLast - foundFirst < normTarget.length * 2.5) {
              candidateEnd = foundLast + lastTok.length;
            }
          }

          const alreadyUsed = usedRanges.some((r) => Math.max(r.start, foundFirst) < Math.min(r.end, candidateEnd));
          if (!alreadyUsed) {
            chosenMatch = { index: foundFirst, length: candidateEnd - foundFirst };
            break;
          }
          searchIdx = foundFirst + 1;
        }
      }

      if (!chosenMatch) return;

      const matchStart = chosenMatch.index;
      const matchEnd = matchStart + chosenMatch.length;
      usedRanges.push({ start: matchStart, end: matchEnd });

      let currentSpan = -1;
      let rangeStart = -1;
      let rangeEnd = -1;

      const flush = () => {
        if (currentSpan !== -1 && rangeStart !== -1 && rangeEnd > rangeStart) {
          if (!spanIntervals.has(currentSpan)) {
            spanIntervals.set(currentSpan, []);
          }
          spanIntervals.get(currentSpan)!.push({
            start: rangeStart,
            end: rangeEnd,
            color: ann.color || '#fef08a',
          });
        }
      };

      for (let k = matchStart; k < matchEnd; k++) {
        const m = charMap[k];
        if (m) {
          if (m.spanIndex !== currentSpan) {
            flush();
            currentSpan = m.spanIndex;
            rangeStart = m.charIndex;
            rangeEnd = m.charIndex + 1;
          } else {
            if (m.charIndex === rangeEnd) {
              rangeEnd = m.charIndex + 1;
            } else {
              flush();
              rangeStart = m.charIndex;
              rangeEnd = m.charIndex + 1;
            }
          }
        }
      }
      flush();
    });

    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    for (const [sIdx, intervals] of spanIntervals.entries()) {
      const span = spans[sIdx];
      if (!span) continue;
      const raw = span.dataset.rawText || '';
      if (!raw) continue;

      intervals.sort((a, b) => a.start - b.start);

      // Merge / clip overlaps
      const merged: Array<{ start: number; end: number; color: string }> = [];
      for (const iv of intervals) {
        if (merged.length === 0) {
          merged.push({ ...iv });
        } else {
          const prev = merged[merged.length - 1];
          if (iv.start < prev.end) {
            if (iv.end > prev.end) {
              merged.push({ start: prev.end, end: iv.end, color: iv.color });
            }
          } else {
            merged.push({ ...iv });
          }
        }
      }

      let html = '';
      let lastIdx = 0;
      for (const iv of merged) {
        if (iv.start > lastIdx) {
          html += escapeHtml(raw.slice(lastIdx, iv.start));
        }
        html += `<mark class="leaflet-highlight" style="background-color: ${iv.color}">${escapeHtml(
          raw.slice(iv.start, iv.end)
        )}</mark>`;
        lastIdx = iv.end;
      }
      if (lastIdx < raw.length) {
        html += escapeHtml(raw.slice(lastIdx));
      }
      span.innerHTML = html;
    }
  }, [annotations, currentPage, textLayerReadyKey]);

  // Handle Text Selection in PDF Canvas
  const handleMouseUp = () => {
    const windowSel = window.getSelection();
    if (!windowSel || windowSel.isCollapsed || !windowSel.toString().trim()) {
      return;
    }

    const selectedText = windowSel.toString().trim();
    const range = windowSel.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    if (rect && containerRef.current) {
      const container = containerRef.current;
      const containerRect = container.getBoundingClientRect();
      setSelection({
        text: selectedText,
        x: rect.left - containerRect.left + container.scrollLeft + rect.width / 2,
        y: rect.top - containerRect.top + container.scrollTop - 10,
        pageNumber: currentPage,
      });
      setShowNoteField(false);
      setNoteInput('');
    }
  };

  // Create Highlight or Sticky Note
  const handleSaveHighlight = async (color: string) => {
    if (!selection) return;

    try {
      const res = await fetch('/api/annotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          pageNumber: selection.pageNumber,
          selectedText: selection.text,
          color,
          note: noteInput.trim() || undefined,
          type: noteInput.trim() ? 'note' : 'highlight',
        }),
      });

      if (res.ok) {
        showToast(noteInput.trim() ? 'Note saved' : 'Highlight saved', 'success');
        fetchReaderData();
        setSelection(null);
        setNoteInput('');
        setShowNoteField(false);
        window.getSelection()?.removeAllRanges();
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Failed to save note', 'error');
      }
    } catch (err) {
      console.error('Failed to save highlight/note:', err);
      showToast('Network error saving note', 'error');
    }
  };

  // Create Direct Note on Current Page
  const handleAddPageNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageNoteText.trim()) return;

    try {
      const res = await fetch('/api/annotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          pageNumber: currentPage,
          selectedText: `Note on Page ${currentPage}`,
          color: pageNoteColor,
          note: pageNoteText.trim(),
          type: 'note',
        }),
      });

      if (res.ok) {
        showToast('Page note saved', 'success');
        setPageNoteText('');
        setShowAddPageNote(false);
        fetchReaderData();
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Failed to save note', 'error');
      }
    } catch (err) {
      console.error('Failed to add page note:', err);
      showToast('Network error saving page note', 'error');
    }
  };

  // Drag & Move Sticker on PDF Canvas
  const handleStickerPointerDown = (e: React.PointerEvent<HTMLDivElement>, st: StickerItem) => {
    e.stopPropagation();
    e.preventDefault();

    const container = pageContainerRef.current;
    if (!container) return;

    let isMoved = false;
    const initialRect = container.getBoundingClientRect();
    let currentX = st.xPercent;
    let currentY = st.yPercent;

    const onPointerMove = (moveEvent: PointerEvent) => {
      isMoved = true;
      const rect = pageContainerRef.current ? pageContainerRef.current.getBoundingClientRect() : initialRect;
      const xPercent = Math.max(2, Math.min(94, ((moveEvent.clientX - rect.left) / rect.width) * 100));
      const yPercent = Math.max(2, Math.min(94, ((moveEvent.clientY - rect.top) / rect.height) * 100));
      currentX = xPercent;
      currentY = yPercent;

      setStickers((prev) =>
        prev.map((item) => (item.id === st.id ? { ...item, xPercent, yPercent } : item))
      );
    };

    const onPointerUp = async () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      if (isMoved) {
        try {
          await fetch('/api/stickers', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: st.id,
              xPercent: Math.round(currentX * 10) / 10,
              yPercent: Math.round(currentY * 10) / 10,
            }),
          });
        } catch (err) {
          console.error('Failed to update sticker position:', err);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Toggle Page Bookmark
  const isPageBookmarked = bookmarks.some((b) => b.pageNumber === currentPage);

  const handleToggleBookmark = async () => {
    try {
      if (isPageBookmarked) {
        await fetch(`/api/bookmarks?bookId=${book.id}&pageNumber=${currentPage}`, {
          method: 'DELETE',
        });
        showToast('Bookmark removed', 'success');
      } else {
        await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookId: book.id,
            pageNumber: currentPage,
            title: `Bookmark Page ${currentPage}`,
          }),
        });
        showToast('Bookmark added', 'success');
      }
      fetchReaderData();
    } catch (err) {
      console.error(err);
      showToast('Failed to update bookmark', 'error');
    }
  };

  // Add Sticker to Page
  const handleAddSticker = async (emoji: string) => {
    try {
      const res = await fetch('/api/stickers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          pageNumber: currentPage,
          emoji,
          note: stickerNoteInput.trim() || undefined,
          xPercent: 50,
          yPercent: 30,
        }),
      });

      if (res.ok) {
        showToast('Sticker placed', 'success');
        setStickerNoteInput('');
        fetchReaderData();
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Failed to add sticker', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error adding sticker', 'error');
    }
  };

  // Update Note on Existing Sticker
  const handleUpdateStickerNote = async (id: string, note: string) => {
    try {
      const res = await fetch('/api/stickers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, note: note.trim() || null }),
      });
      if (res.ok) {
        showToast('Sticker note updated', 'success');
        setEditingStickerId(null);
        setEditingStickerNote('');
        fetchReaderData();
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Failed to update sticker note', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error updating sticker note', 'error');
    }
  };

  const handleDeleteSticker = async (id: string) => {
    try {
      await fetch(`/api/stickers?id=${id}`, { method: 'DELETE' });
      showToast('Sticker removed', 'success');
      fetchReaderData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAnnotation = async (id: string) => {
    try {
      await fetch(`/api/annotations?id=${id}`, { method: 'DELETE' });
      showToast('Annotation removed', 'success');
      fetchReaderData();
    } catch (err) {
      console.error(err);
    }
  };

  // Execute Text Search inside PDF
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !pdfDoc) return;

    setIsSearching(true);
    const results: SearchResult[] = [];

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');

      if (pageText.toLowerCase().includes(searchQuery.toLowerCase())) {
        const matchIndex = pageText.toLowerCase().indexOf(searchQuery.toLowerCase());
        const start = Math.max(0, matchIndex - 30);
        const end = Math.min(pageText.length, matchIndex + searchQuery.length + 30);
        const snippet = '...' + pageText.substring(start, end) + '...';

        results.push({ pageNumber: i, snippet });
      }
    }

    setSearchResults(results);
    setIsSearching(false);
  };

  // Fit Width / Fit Page calculation (supports narrow mobile viewports)
  const applyFitScale = useCallback(
    async (mode: 'width' | 'page') => {
      if (!pdfDoc || !containerRef.current) return;
      try {
        const page = await pdfDoc.getPage(currentPage);
        const defaultViewport = page.getViewport({ scale: 1.0 });
        const isMobile = window.innerWidth < 640;
        const padX = isMobile ? 16 : 48;
        const padY = isMobile ? 16 : 48;
        const availableWidth = Math.max(containerRef.current.clientWidth - padX, 160);
        const availableHeight = Math.max(containerRef.current.clientHeight - padY, 200);

        if (mode === 'page') {
          const pageScale = Math.min(
            availableWidth / defaultViewport.width,
            availableHeight / defaultViewport.height
          );
          setScale(Math.max(Math.min(pageScale, 2.0), 0.25));
        } else {
          const widthScale = availableWidth / defaultViewport.width;
          setScale(Math.max(Math.min(widthScale, 2.5), 0.25));
        }
      } catch (err) {
        console.warn('Fit scale error:', err);
      }
    },
    [pdfDoc, currentPage]
  );

  // Auto-fit when PDF loads, on resize, or when desktop sidebar toggles
  useEffect(() => {
    if (!pdfDoc || fitMode === 'custom') return;
    const rafId = requestAnimationFrame(() => {
      applyFitScale(fitMode);
    });
    return () => cancelAnimationFrame(rafId);
  }, [pdfDoc, fitMode, sidebarOpen, applyFitScale]);

  useEffect(() => {
    if (!pdfDoc || fitMode === 'custom') return;
    let timer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => applyFitScale(fitMode), 120);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [pdfDoc, fitMode, applyFitScale]);

  // Toggle Fit Width vs Fit Page
  const toggleFitWidth = useCallback(async () => {
    const nextMode = fitMode === 'width' ? 'page' : 'width';
    setFitMode(nextMode);
    await applyFitScale(nextMode);
  }, [fitMode, applyFitScale]);

  // Navigate to page from sidebar (auto-closes drawer on mobile)
  const navigateFromSidebar = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  // Cycle theme on compact mobile button
  const cycleTheme = () => {
    setReaderTheme((prev) => (prev === 'light' ? 'sepia' : prev === 'sepia' ? 'dark' : 'light'));
  };

  // Touch swipe left/right to turn pages on mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;
    if (window.getSelection()?.toString().trim()) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    const el = containerRef.current;
    const canScrollX = el ? el.scrollWidth > el.clientWidth + 6 : false;

    if (dx < 0) {
      const atRightEdge = !canScrollX || (el ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 : true);
      if (atRightEdge) setCurrentPage((p) => Math.min(p + 1, numPages));
    } else {
      const atLeftEdge = !canScrollX || (el ? el.scrollLeft <= 8 : true);
      if (atLeftEdge) setCurrentPage((p) => Math.max(p - 1, 1));
    }
  };

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setCurrentPage((prev) => Math.min(prev + 1, numPages));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentPage((prev) => Math.max(prev - 1, 1));
      } else if (e.key === 'b' || e.key === 'B') {
        handleToggleBookmark();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFitWidth();
      } else if (e.key === 's' || e.key === 'S') {
        setSidebarOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSelection(null);
        setHelpOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [numPages, isPageBookmarked, toggleFitWidth]);

  const currentStickers = stickers.filter((s) => s.pageNumber === currentPage);
  const currentAnnotations = annotations.filter((a) => a.pageNumber === currentPage);

  const readingPercent = ((currentPage - 1) / Math.max(numPages - 1, 1)) * 100;
  const iconStroke = 1.75;

  return (
    <div className={`h-dvh max-h-dvh w-screen overflow-hidden flex flex-col font-sans theme-${readerTheme} bg-[var(--reader-canvas)] transition-colors duration-300`}>
      {/* --- READER HEADER TOOLBAR --- */}
      <header className="relative h-12 shrink-0 border-b border-[var(--reader-border)] bg-[var(--reader-bg)] px-2 sm:px-3 flex items-center justify-between gap-2 z-30 text-[var(--reader-text)] transition-colors duration-300">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
          <Link href="/dashboard" className="tool-btn shrink-0" title="Back to Library">
            <ArrowLeft className="w-4 h-4" strokeWidth={iconStroke} />
          </Link>
          <span className="tool-sep mx-1 hidden sm:block" />
          <div className="min-w-0 flex-1 leading-tight">
            <span className="block font-serif-editorial text-[15px] sm:text-[17px] truncate lg:max-w-sm text-[var(--reader-text)]">
              {book.title}
            </span>
            {book.author && (
              <span className="hidden lg:block text-[11px] text-[var(--reader-muted)] truncate max-w-sm">{book.author}</span>
            )}
          </div>
        </div>

        {/* Center: Page Controls, Zoom, Fit (Desktop & Tablet) */}
        <div className="hidden md:flex items-center gap-1 shrink-0">
          <div className="tool-group">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage <= 1}
              className="tool-btn"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={iconStroke} />
            </button>

            <div className="flex items-center gap-1 px-0.5 text-[12px] tabular text-[var(--reader-text)]">
              <input
                type="number"
                min={1}
                max={numPages}
                value={currentPage}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 1 && val <= numPages) setCurrentPage(val);
                }}
                className="reader-input !w-9 h-[26px] text-center font-medium !text-[12px] px-0.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-[var(--reader-muted)] whitespace-nowrap">/ {numPages}</span>
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, numPages))}
              disabled={currentPage >= numPages}
              className="tool-btn"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={iconStroke} />
            </button>
          </div>

          <span className="tool-sep mx-1.5" />

          {/* Zoom Controls */}
          <div className="flex tool-group">
            <button
              onClick={() => {
                setFitMode('custom');
                setScale((s) => Math.max(s - 0.1, 0.25));
              }}
              className="tool-btn"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" strokeWidth={iconStroke} />
            </button>
            <span className="w-11 text-center text-[12px] tabular text-[var(--reader-text)]">{Math.round(scale * 100)}%</span>
            <button
              onClick={() => {
                setFitMode('custom');
                setScale((s) => Math.min(s + 0.1, 2.5));
              }}
              className="tool-btn"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" strokeWidth={iconStroke} />
            </button>
          </div>

          <span className="tool-sep mx-1.5" />

          {/* Fit Width / Fit Page Toggle */}
          <button
            onClick={toggleFitWidth}
            data-active={fitMode === 'width'}
            className="tool-btn px-2"
            title={fitMode === 'width' ? 'Switch to Fit Page' : 'Switch to Fit Width'}
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m8 12-2-2 2-2" transform="translate(0 2)" />
              <path d="m16 12 2-2-2-2" transform="translate(0 2)" />
            </svg>
            <span className="hidden lg:inline">{fitMode === 'width' ? 'Fit Page' : 'Fit Width'}</span>
          </button>
        </div>

        {/* Right: Theme, Bookmark, Help, Sidebar */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1 shrink-0 md:flex-1 min-w-0">
          {/* Compact Theme Cycle Button (Mobile) */}
          <button
            onClick={cycleTheme}
            className="sm:hidden tool-btn"
            title={`Theme: ${readerTheme} (tap to switch)`}
            aria-label="Switch reading theme"
          >
            {readerTheme === 'dark' ? (
              <Moon className="w-4 h-4" strokeWidth={iconStroke} />
            ) : readerTheme === 'sepia' ? (
              <span className="font-reading text-[12px] font-medium px-1">Aa</span>
            ) : (
              <Sun className="w-4 h-4" strokeWidth={iconStroke} />
            )}
          </button>

          {/* Full Theme Segmented Control (sm+) */}
          <div className="hidden sm:flex segmented !bg-[var(--reader-surface)] !border-[var(--reader-border)] shrink-0">
            <button
              onClick={() => setReaderTheme('light')}
              data-active={readerTheme === 'light'}
              className="!text-[var(--reader-muted)] data-[active=true]:!text-[#1F1D1A] data-[active=true]:!bg-white"
              title="Light Theme"
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={iconStroke} />
            </button>
            <button
              onClick={() => setReaderTheme('sepia')}
              data-active={readerTheme === 'sepia'}
              className="font-reading !text-[11.5px] !px-2 !text-[var(--reader-muted)] data-[active=true]:!text-[#3A3127] data-[active=true]:!bg-[#F5EDDC]"
              title="Sepia Paper Theme"
            >
              Sepia
            </button>
            <button
              onClick={() => setReaderTheme('dark')}
              data-active={readerTheme === 'dark'}
              className="!text-[var(--reader-muted)] data-[active=true]:!text-[#EDEAE3] data-[active=true]:!bg-[#2A2826]"
              title="Dark Theme"
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={iconStroke} />
            </button>
          </div>

          <span className="tool-sep mx-1 hidden sm:block" />

          <button
            onClick={handleToggleBookmark}
            data-active={isPageBookmarked}
            className={`tool-btn ${isPageBookmarked ? '!text-[var(--accent-main)]' : ''}`}
            title="Bookmark Page"
          >
            <Bookmark className={`w-4 h-4 ${isPageBookmarked ? 'fill-[var(--accent-main)]' : ''}`} strokeWidth={iconStroke} />
          </button>

          <button onClick={() => setHelpOpen(true)} className="tool-btn hidden md:inline-flex" title="Shortcuts Help">
            <HelpCircle className="w-4 h-4" strokeWidth={iconStroke} />
          </button>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-active={sidebarOpen}
            className="tool-btn"
            title="Toggle Sidebar"
          >
            <PanelLeft className="w-4 h-4" strokeWidth={iconStroke} />
          </button>
        </div>

        {/* Reading progress hairline */}
        <div className="absolute left-0 right-0 -bottom-px h-[2px] pointer-events-none">
          <div
            className="h-full bg-[var(--accent-main)] transition-[width] duration-500 ease-out"
            style={{ width: `${readingPercent}%` }}
          />
        </div>
      </header>

      {/* --- READER BODY SPLIT --- */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* --- SIDEBAR --- */}
        {sidebarOpen && (
          <>
            <div
              onClick={() => setSidebarOpen(false)}
              className="md:hidden absolute inset-0 bg-black/35 z-10 animate-fadeIn"
              aria-hidden="true"
            />
            <aside className="animate-panel w-[300px] max-w-[86vw] shrink-0 h-full border-r border-[var(--reader-border)] bg-[var(--reader-bg)] text-[var(--reader-text)] flex flex-col z-20 min-h-0 max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:shadow-[var(--shadow-lg)] transition-colors duration-300">
            {/* Sidebar Tabs */}
            <div className="shrink-0 flex border-b border-[var(--reader-border)] px-1.5">
              <button onClick={() => setActiveTab('toc')} data-active={activeTab === 'toc'} className="reader-tab">
                Outline
              </button>
              <button onClick={() => setActiveTab('annotations')} data-active={activeTab === 'annotations'} className="reader-tab">
                Notes <span className="ml-0.5 text-[var(--reader-muted)] tabular font-normal">{annotations.length + bookmarks.length}</span>
              </button>
              <button onClick={() => setActiveTab('stickers')} data-active={activeTab === 'stickers'} className="reader-tab">
                Stickers
              </button>
              <button onClick={() => setActiveTab('search')} data-active={activeTab === 'search'} className="reader-tab">
                Search
              </button>
            </div>

            {/* Sidebar Tab Content */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
              {/* TOC TAB */}
              {activeTab === 'toc' && (
                <div className="space-y-3 animate-fadeIn">
                  <h3 className="reader-section-title">Table of Contents</h3>
                  {isDetectingToc ? (
                    <div className="space-y-2 pt-1 animate-fadeIn">
                      <div className="flex items-center gap-2 text-[12px] text-[var(--reader-muted)] pb-1">
                        <div className="w-3 h-3 border-[1.5px] border-[var(--accent-main)] border-t-transparent rounded-full animate-spin shrink-0" />
                        <span>Detecting chapters and outline...</span>
                      </div>
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-8 rounded-md bg-[var(--reader-hover)] animate-pulse" style={{ width: `${92 - i * 7}%` }} />
                      ))}
                    </div>
                  ) : toc.length === 0 ? (
                    <p className="text-[12.5px] text-[var(--reader-muted)] font-reading italic">No document outline available.</p>
                  ) : (
                    <div className="-mx-1.5">
                      {toc.map((item, idx) => {
                        const isActive = currentPage === item.pageNumber;
                        return (
                          <button
                            key={idx}
                            onClick={() => navigateFromSidebar(item.pageNumber)}
                            className={`relative w-full text-left pl-3.5 pr-2 py-2 rounded-md text-[13px] flex items-baseline justify-between gap-3 transition-colors ${
                              isActive
                                ? 'bg-[var(--reader-active)] text-[var(--reader-text)] font-medium'
                                : 'text-[var(--reader-text)] hover:bg-[var(--reader-hover)]'
                            }`}
                          >
                            {isActive && <span className="absolute left-1 top-2 bottom-2 w-[2px] rounded-full bg-[var(--accent-main)]" />}
                            <span className="truncate">{item.title}</span>
                            <span className="text-[11px] tabular text-[var(--reader-muted)] shrink-0">{item.pageNumber}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ANNOTATIONS & BOOKMARKS TAB */}
              {activeTab === 'annotations' && (
                <div className="space-y-5 animate-fadeIn">
                  {/* Bookmarks Section */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="reader-section-title flex items-center gap-1.5">
                        <span>Bookmarks</span>
                        <span className="tabular font-normal">{bookmarks.length}</span>
                      </h3>
                      <button
                        onClick={handleToggleBookmark}
                        className={`h-6 px-2 rounded-[5px] text-[11.5px] font-medium transition-colors flex items-center gap-1 border ${
                          isPageBookmarked
                            ? 'border-transparent bg-[var(--accent-main)] text-white hover:bg-[var(--accent-hover)]'
                            : 'border-[var(--reader-border)] text-[var(--reader-text)] hover:bg-[var(--reader-hover)]'
                        }`}
                        title={isPageBookmarked ? 'Remove bookmark from this page' : 'Bookmark current page'}
                      >
                        <Bookmark className={`w-3 h-3 ${isPageBookmarked ? 'fill-white' : ''}`} strokeWidth={2} />
                        <span>{isPageBookmarked ? 'Bookmarked' : '+ Bookmark'}</span>
                      </button>
                    </div>

                    {bookmarks.length === 0 ? (
                      <p className="text-[12.5px] leading-relaxed text-[var(--reader-muted)]">
                        No pages bookmarked yet. Click the bookmark icon in the toolbar or press <kbd className="kbd !h-[18px] !min-w-[18px] !text-[10px] !bg-[var(--reader-surface)] !border-[var(--reader-border)] !text-[var(--reader-text)]">B</kbd>.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {bookmarks.map((bm) => (
                          <div
                            key={bm.id}
                            onClick={() => navigateFromSidebar(bm.pageNumber)}
                            className={`group flex items-center gap-1.5 h-7 pl-2 pr-1 rounded-md border text-[12px] cursor-pointer transition-colors ${
                              currentPage === bm.pageNumber
                                ? 'bg-[var(--reader-text)] text-[var(--reader-bg)] border-transparent'
                                : 'bg-[var(--reader-bg)] text-[var(--reader-text)] border-[var(--reader-border)] hover:bg-[var(--reader-hover)]'
                            }`}
                          >
                            <span className="flex items-center gap-1 tabular">
                              <Bookmark className={`w-3 h-3 ${currentPage === bm.pageNumber ? 'fill-current' : 'fill-[var(--accent-main)] text-[var(--accent-main)]'}`} strokeWidth={2} />
                              <span>Page {bm.pageNumber}</span>
                            </span>
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                try {
                                  await fetch(`/api/bookmarks?bookId=${book.id}&pageNumber=${bm.pageNumber}`, {
                                    method: 'DELETE',
                                  });
                                  showToast(`Bookmark on Page ${bm.pageNumber} removed`, 'success');
                                  fetchReaderData();
                                } catch (err) {
                                  console.error(err);
                                }
                              }}
                              className="w-5 h-5 rounded flex items-center justify-center opacity-50 group-hover:opacity-100 hover:bg-black/10 transition-opacity"
                              title="Delete bookmark"
                            >
                              <X className="w-3 h-3" strokeWidth={2} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="h-px bg-[var(--reader-border)]" />

                  {/* Highlights & Notes Section */}
                  <div className="flex items-center justify-between">
                    <h3 className="reader-section-title flex items-center gap-1.5">
                      <span>Highlights &amp; Notes</span>
                      <span className="tabular font-normal">{annotations.length}</span>
                    </h3>
                    <button
                      onClick={() => setShowAddPageNote(!showAddPageNote)}
                      className="h-6 px-2 rounded-[5px] bg-[var(--reader-text)] text-[var(--reader-bg)] text-[11.5px] font-medium hover:opacity-85 transition-opacity flex items-center gap-1"
                      title="Add note to current page"
                    >
                      <Plus className="w-3 h-3" strokeWidth={2.25} />
                      <span>Note</span>
                    </button>
                  </div>

                  {/* Inline Add Page Note Form */}
                  {showAddPageNote && (
                    <form onSubmit={handleAddPageNote} className="reader-card p-3 space-y-2.5 animate-fadeIn !border-[color-mix(in_srgb,var(--accent-main)_40%,var(--reader-border))]">
                      <div className="flex items-center justify-between text-[11.5px] text-[var(--reader-muted)]">
                        <span>Note on Page {currentPage}</span>
                        <div className="flex items-center gap-1.5">
                          {HIGHLIGHT_COLORS.map((c) => (
                            <button
                              key={c.name}
                              type="button"
                              onClick={() => setPageNoteColor(c.value)}
                              title={c.name}
                              style={{ backgroundColor: c.value }}
                              className={`w-3.5 h-3.5 rounded-full ring-1 ring-black/10 transition-shadow ${pageNoteColor === c.value ? 'ring-2 !ring-[var(--reader-text)] ring-offset-1 ring-offset-[var(--reader-bg)]' : ''}`}
                            />
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        value={pageNoteText}
                        onChange={(e) => setPageNoteText(e.target.value)}
                        placeholder={`Write your thoughts for page ${currentPage}...`}
                        className="reader-input p-2.5 !text-[13px] leading-relaxed resize-none font-reading"
                        autoFocus
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowAddPageNote(false)}
                          className="h-7 px-2.5 rounded-md text-[12px] text-[var(--reader-muted)] hover:text-[var(--reader-text)] hover:bg-[var(--reader-hover)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!pageNoteText.trim()}
                          className="h-7 px-3 rounded-md bg-[var(--accent-main)] text-white text-[12px] font-medium hover:bg-[var(--accent-hover)] disabled:opacity-40"
                        >
                          Save Note
                        </button>
                      </div>
                    </form>
                  )}

                  {annotations.length === 0 ? (
                    <p className="text-[12.5px] leading-relaxed text-[var(--reader-muted)]">Click &quot;+ Note&quot; above or select any text on a page to create your first note.</p>
                  ) : (
                    <div className="space-y-2">
                      {annotations.map((ann) => (
                        <div
                          key={ann.id}
                          className="reader-card p-3 space-y-2 group cursor-pointer text-[var(--reader-text)]"
                          onClick={() => navigateFromSidebar(ann.pageNumber)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-[11px] text-[var(--reader-muted)] tabular">
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/10" style={{ backgroundColor: ann.color || '#fef08a' }} />
                              Page {ann.pageNumber}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAnnotation(ann.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded flex items-center justify-center text-[var(--reader-muted)] hover:text-[var(--danger)] hover:bg-[var(--reader-hover)] transition-opacity"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={iconStroke} />
                            </button>
                          </div>

                          <p
                            className="font-reading italic text-[13.5px] leading-[1.5] text-[var(--reader-text)] pl-2.5 border-l-2"
                            style={{
                              borderLeftColor: ann.color || '#fef08a',
                            }}
                          >
                            &ldquo;{ann.selectedText}&rdquo;
                          </p>

                          {ann.note && (
                            <p className="text-[12.5px] leading-relaxed text-[var(--reader-muted)] pl-2.5">
                              {ann.note}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STICKERS TAB */}
              {activeTab === 'stickers' && (
                <div className="space-y-5 text-[var(--reader-text)] animate-fadeIn">
                  <div className="space-y-2.5">
                    <h3 className="reader-section-title">Place Sticker on Page {currentPage}</h3>
                    <div className="grid grid-cols-4 gap-1.5">
                      {EMOJI_STICKERS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleAddSticker(emoji)}
                          className="aspect-square text-[20px] rounded-lg border border-[var(--reader-border)] bg-[var(--reader-bg)] hover:bg-[var(--reader-hover)] hover:border-[color-mix(in_srgb,var(--reader-text)_22%,var(--reader-border))] flex flex-col items-center justify-center gap-0.5 transition-colors"
                          title={`Place ${STICKER_LABELS[emoji] || 'Sticker'} on page`}
                        >
                          <span className="leading-none">{emoji}</span>
                          <span className="text-[9.5px] text-[var(--reader-muted)] leading-none">{STICKER_LABELS[emoji]}</span>
                        </button>
                      ))}
                    </div>

                    {/* Optional Note Field when placing sticker */}
                    <input
                      type="text"
                      value={stickerNoteInput}
                      onChange={(e) => setStickerNoteInput(e.target.value)}
                      placeholder="Attach note with next sticker (optional)..."
                      className="reader-input h-9 px-3"
                    />
                  </div>

                  <div className="h-px bg-[var(--reader-border)]" />

                  <div className="space-y-2">
                    <h4 className="reader-section-title flex items-center gap-1.5">
                      <span>Page Stickers</span>
                      <span className="tabular font-normal">{currentStickers.length}</span>
                    </h4>
                    {currentStickers.length === 0 ? (
                      <p className="text-[12.5px] leading-relaxed text-[var(--reader-muted)]">
                        No stickers on this page yet. Click an emoji above to place one.
                      </p>
                    ) : (
                      currentStickers.map((st) => (
                        <div key={st.id} className="reader-card p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <span className="text-[16px] leading-none">{st.emoji}</span>
                              <span className="text-[12.5px] font-medium text-[var(--reader-text)]">
                                {STICKER_LABELS[st.emoji] || 'Sticker'}
                              </span>
                            </span>
                            <div className="flex items-center gap-0.5">
                              {editingStickerId !== st.id && (
                                <button
                                  onClick={() => {
                                    setEditingStickerId(st.id);
                                    setEditingStickerNote(st.note || '');
                                  }}
                                  className="h-6 px-2 text-[11.5px] text-[var(--reader-muted)] hover:text-[var(--reader-text)] rounded hover:bg-[var(--reader-hover)] transition-colors"
                                  title="Edit note"
                                >
                                  {st.note ? 'Edit Note' : '+ Note'}
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteSticker(st.id)}
                                className="w-6 h-6 rounded flex items-center justify-center text-[var(--reader-muted)] hover:text-[var(--danger)] hover:bg-[var(--reader-hover)] transition-colors"
                                title="Delete sticker"
                              >
                                <Trash2 className="w-3.5 h-3.5" strokeWidth={iconStroke} />
                              </button>
                            </div>
                          </div>

                          {/* Inline Edit Note Form */}
                          {editingStickerId === st.id ? (
                            <div className="space-y-2 pt-2 border-t border-[var(--reader-border)]">
                              <textarea
                                rows={2}
                                value={editingStickerNote}
                                onChange={(e) => setEditingStickerNote(e.target.value)}
                                placeholder="Write your note for this sticker..."
                                className="reader-input p-2.5 resize-none"
                                autoFocus
                              />
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setEditingStickerId(null);
                                    setEditingStickerNote('');
                                  }}
                                  className="h-7 px-2.5 rounded-md text-[12px] text-[var(--reader-muted)] hover:text-[var(--reader-text)] hover:bg-[var(--reader-hover)]"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleUpdateStickerNote(st.id, editingStickerNote)}
                                  className="h-7 px-3 rounded-md bg-[var(--accent-main)] text-white text-[12px] font-medium hover:bg-[var(--accent-hover)]"
                                >
                                  Save Note
                                </button>
                              </div>
                            </div>
                          ) : st.note ? (
                            <p className="text-[12.5px] leading-relaxed text-[var(--reader-muted)]">
                              {st.note}
                            </p>
                          ) : null}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* SEARCH TAB */}
              {activeTab === 'search' && (
                <div className="space-y-4 text-[var(--reader-text)] animate-fadeIn">
                  <form onSubmit={handleSearch} className="space-y-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--reader-muted)] pointer-events-none" strokeWidth={iconStroke} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search inside PDF..."
                        className="reader-input h-9 pl-8 pr-3 !text-[13px]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSearching}
                      className="w-full h-8 rounded-md bg-[var(--reader-text)] text-[var(--reader-bg)] text-[12.5px] font-medium hover:opacity-85 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {isSearching && <span className="w-3 h-3 border-[1.5px] border-current border-t-transparent rounded-full animate-spin" />}
                      {isSearching ? 'Searching PDF...' : 'Search'}
                    </button>
                  </form>

                  {searchResults.length > 0 && (
                    <div className="reader-section-title flex items-center gap-1.5">
                      <span>Results</span>
                      <span className="tabular font-normal">{searchResults.length}</span>
                    </div>
                  )}

                  <div className="-mx-1.5">
                    {searchResults.map((res, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigateFromSidebar(res.pageNumber)}
                        className={`px-2.5 py-2.5 rounded-md cursor-pointer space-y-1 transition-colors border-b border-[var(--reader-border)] last:border-b-0 ${
                          currentPage === res.pageNumber ? 'bg-[var(--reader-active)]' : 'hover:bg-[var(--reader-hover)]'
                        }`}
                      >
                        <span className="text-[11px] tabular text-[var(--accent-main)] font-medium">Page {res.pageNumber}</span>
                        <p className="text-[12.5px] leading-relaxed text-[var(--reader-text)] opacity-85 line-clamp-2 font-reading">{res.snippet}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
          </>
        )}

        {/* --- MAIN CANVAS PDF VIEWPORT --- */}
        <main
          ref={containerRef}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex-1 h-full min-h-0 overflow-auto p-2 sm:p-10 bg-[var(--reader-canvas)] relative transition-colors duration-300"
        >
          {isDocLoading || !pdfDoc ? (
            <div className="relative mx-auto w-full max-w-2xl aspect-[3/4] max-h-[80vh] bg-white border border-black/5 rounded-[2px] shadow-[var(--shadow-page)] px-[8%] py-[9%] flex flex-col justify-between overflow-hidden animate-fadeIn">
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
                  Loading document pages...
                </span>
              </div>
            </div>
          ) : (
            <div
              ref={pageContainerRef}
              className="pdf-page-container relative mx-auto w-fit bg-white rounded-[2px] overflow-visible"
            >
              {/* Top Page-Turn Loading Progress Bar */}
              {isPageRendering && (
                <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden z-30 pointer-events-none">
                  <div className="h-full w-1/3 bg-[var(--accent-main)] animate-progress-sweep" />
                </div>
              )}

              {/* Canvas */}
              <canvas ref={canvasRef} className="block" />

              {/* Text Selection Layer */}
              <div ref={textLayerRef} className="textLayer absolute inset-0 pointer-events-auto" />

              {/* Interactive PDF Link Layer */}
              <div ref={annotationLayerRef} className="annotationLayer absolute inset-0 pointer-events-none" />

              {/* Sticker Overlay Icons */}
              {currentStickers.map((st) => {
                const isNearLeft = st.xPercent < 25;
                const isNearRight = st.xPercent > 75;
                const isNearTop = st.yPercent < 15;

                return (
                  <div
                    key={st.id}
                    onPointerDown={(e) => handleStickerPointerDown(e, st)}
                    style={{
                      position: 'absolute',
                      left: `${st.xPercent}%`,
                      top: `${st.yPercent}%`,
                      transform: `translate(-50%, -50%) scale(${st.scale}) rotate(${st.rotation}deg)`,
                      touchAction: 'none',
                    }}
                    className="text-xl sm:text-2xl cursor-grab active:cursor-grabbing hover:scale-110 transition-[scale] duration-150 z-20 drop-shadow-[0_2px_3px_rgba(0,0,0,0.18)] select-none group"
                    title={st.note ? `${STICKER_LABELS[st.emoji] || 'Sticker'}: ${st.note}` : `Drag to reposition (${STICKER_LABELS[st.emoji] || 'Sticker'})`}
                  >
                    <span>{st.emoji}</span>

                    {/* Tooltip on hover if note is attached - Smart positioned to avoid clipping */}
                    {st.note && (
                      <div
                        className={`absolute ${isNearTop ? 'top-full mt-2' : 'bottom-full mb-2'} ${
                          isNearLeft
                            ? 'left-0 translate-x-0'
                            : isNearRight
                            ? 'right-0 translate-x-0'
                            : 'left-1/2 -translate-x-1/2'
                        } hidden group-hover:block popover-dark text-[11.5px] font-sans font-normal px-3 py-2 z-40 pointer-events-none animate-fadeIn w-max max-w-[220px] sm:max-w-xs break-words leading-snug`}
                      >
                        {st.note}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSticker(st.id);
                      }}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#1F1D1A] text-white rounded-full hidden group-hover:flex items-center justify-center shadow-md ring-1 ring-white/70 hover:bg-[var(--danger)] transition-colors"
                      title="Remove sticker"
                    >
                      <X className="w-2.5 h-2.5" strokeWidth={2.5} />
                    </button>
                  </div>
                );
              })}

              {/* Bookmark Badge */}
              {isPageBookmarked && (
                <div className="absolute -top-px right-8 w-6 h-9 bg-[var(--accent-main)] z-20 shadow-[0_2px_4px_rgba(0,0,0,0.15)] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)] animate-fadeIn" />
              )}
            </div>
          )}

          {/* Contextual Text Highlight Popover */}
          {selection && (
            <div
              style={{ left: `${selection.x}px`, top: `${selection.y}px` }}
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className="absolute -translate-x-1/2 -translate-y-full mb-2 popover-dark p-1.5 z-40 space-y-1.5 animate-popover origin-bottom"
            >
              <div className="flex items-center gap-1">
                <div className="flex items-center gap-1 px-1">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => handleSaveHighlight(c.value)}
                      style={{ backgroundColor: c.value }}
                      className="w-5 h-5 rounded-full ring-1 ring-black/20 hover:ring-2 hover:ring-white/80 hover:ring-offset-1 hover:ring-offset-[#1F1D1A] transition-shadow"
                      title={`Highlight ${c.name}`}
                    />
                  ))}
                </div>

                <span className="w-px h-4 bg-white/15 mx-1" />

                <button
                  onClick={() => setShowNoteField(!showNoteField)}
                  data-active={showNoteField}
                  className="h-7 px-2.5 text-[12px] font-medium rounded-md text-white/85 hover:bg-white/10 hover:text-white data-[active=true]:bg-white/10 transition-colors"
                >
                  Note
                </button>

                <button onClick={() => setSelection(null)} className="w-7 h-7 rounded-md flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>

              {showNoteField && (
                <div className="pt-1.5 border-t border-white/10 space-y-1.5 w-64">
                  <textarea
                    rows={2}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Attach your note..."
                    className="w-full p-2 rounded-md bg-white/[0.06] text-white text-[12.5px] leading-relaxed border border-white/10 placeholder:text-white/35 focus:outline-none focus:border-white/30 resize-none"
                    autoFocus
                  />
                  <button
                    onClick={() => handleSaveHighlight('#fef08a')}
                    className="w-full h-7 rounded-md bg-[#F4F1EA] text-[#1F1D1A] font-medium text-[12px] hover:bg-white transition-colors"
                  >
                    Save Highlight &amp; Note
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* --- MOBILE BOTTOM NAVIGATION BAR --- */}
      <footer className="md:hidden shrink-0 border-t border-[var(--reader-border)] bg-[var(--reader-bg)] px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-1 z-30 text-[var(--reader-text)] transition-colors duration-300">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage <= 1}
          className="tool-btn !w-9 !h-9 shrink-0"
          title="Previous Page"
          aria-label="Previous Page"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={iconStroke} />
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-1 text-[12px] tabular text-[var(--reader-text)]">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={numPages}
              value={currentPage}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val >= 1 && val <= numPages) setCurrentPage(val);
              }}
              aria-label="Current page"
              className="reader-input !w-10 h-7 text-center font-medium !text-[12px] px-0.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <span className="text-[var(--reader-muted)] whitespace-nowrap">/ {numPages}</span>
          </div>

          <span className="tool-sep mx-0.5" />

          <div className="flex items-center gap-0.5">
            <button
              onClick={() => {
                setFitMode('custom');
                setScale((s) => Math.max(s - 0.1, 0.25));
              }}
              className="tool-btn !w-8 !h-8"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" strokeWidth={iconStroke} />
            </button>
            <button
              onClick={toggleFitWidth}
              data-active={fitMode !== 'custom'}
              className="tool-btn !h-8 px-1.5 text-[11px] font-medium"
              title={fitMode === 'width' ? 'Fit Page' : 'Fit Width'}
            >
              {fitMode === 'width' ? 'Fit' : fitMode === 'page' ? 'Page' : `${Math.round(scale * 100)}%`}
            </button>
            <button
              onClick={() => {
                setFitMode('custom');
                setScale((s) => Math.min(s + 0.1, 2.5));
              }}
              className="tool-btn !w-8 !h-8"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" strokeWidth={iconStroke} />
            </button>
          </div>
        </div>

        <button
          onClick={() => setCurrentPage((p) => Math.min(p + 1, numPages))}
          disabled={currentPage >= numPages}
          className="tool-btn !w-9 !h-9 shrink-0"
          title="Next Page"
          aria-label="Next Page"
        >
          <ChevronRight className="w-5 h-5" strokeWidth={iconStroke} />
        </button>
      </footer>

      {/* Keyboard Shortcuts Modal */}
      {helpOpen && (
        <div className="dialog-backdrop">
          <div className="dialog max-w-sm p-6 text-[var(--text-main)]">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="eyebrow mb-1.5">Reader</div>
                <h3 className="font-serif-editorial text-[26px] leading-none">Keyboard Shortcuts</h3>
              </div>
              <button onClick={() => setHelpOpen(false)} className="icon-btn -mr-1.5 -mt-1" aria-label="Close">
                <X className="w-4 h-4" strokeWidth={iconStroke} />
              </button>
            </div>

            <div className="text-[13px] divide-y divide-[var(--border-main)] border-y border-[var(--border-main)]">
              <div className="flex items-center justify-between py-2.5">
                <span>Next Page</span>
                <div className="flex items-center gap-1.5">
                  <kbd className="kbd">→</kbd>
                  <span className="text-[var(--text-subtle)] text-[11px]">or</span>
                  <kbd className="kbd">Space</kbd>
                </div>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span>Previous Page</span>
                <kbd className="kbd">←</kbd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span>Bookmark Page</span>
                <kbd className="kbd">B</kbd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span>Fit Width / Page</span>
                <kbd className="kbd">F</kbd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span>Toggle Sidebar</span>
                <kbd className="kbd">S</kbd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span>Close Overlay / Popover</span>
                <kbd className="kbd">Esc</kbd>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-16 md:bottom-6 right-4 md:right-6 z-50 animate-toast pointer-events-none">
          <div
            className={`h-10 px-4 rounded-lg text-[12.5px] font-medium flex items-center gap-2.5 shadow-[var(--shadow-popover)] border ${
              toast.type === 'error'
                ? 'bg-[var(--danger)] text-white border-transparent'
                : 'bg-[#1F1D1A] text-[#F1EEE7] border-white/10'
            }`}
          >
            {toast.type === 'error' ? (
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            ) : (
              <Check className="w-3.5 h-3.5 text-[#9FBF94]" strokeWidth={2.5} />
            )}
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
