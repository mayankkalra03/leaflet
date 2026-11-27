'use client';

import { useState, useRef } from 'react';
import { Upload, X, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (selectedFile: File) => {
    setError('');
    if (!selectedFile.name.toLowerCase().endsWith('.pdf') && selectedFile.type !== 'application/pdf') {
      setError('Please select a valid PDF file.');
      return;
    }
    if (selectedFile.size > 50 * 1024 * 1024) {
      setError('File size must be under 50MB.');
      return;
    }

    setFile(selectedFile);
    if (!title) {
      setTitle(selectedFile.name.replace(/\.pdf$/i, ''));
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      // 1. Extract metadata from the PDF
      let totalPages = 1;
      let finalTitle = title.trim() || file.name.replace(/\.pdf$/i, '');
      let finalAuthor = author.trim() || 'Unknown Author';

      try {
        const { PDFDocument } = await import('pdf-lib');
        const buffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        totalPages = pdfDoc.getPageCount();
        if (!title.trim() && pdfDoc.getTitle()) {
          finalTitle = pdfDoc.getTitle()!;
        }
        if (!author.trim() && pdfDoc.getAuthor()) {
          finalAuthor = pdfDoc.getAuthor()!;
        }
      } catch (pdfErr) {
        console.warn('PDF metadata extraction warning:', pdfErr);
      }

      // 2. Request a signed direct-upload URL (bypasses Vercel 4.5MB serverless limit)
      const urlRes = await fetch('/api/books/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name }),
      });

      if (urlRes.ok) {
        const { signedUrl, publicUrl } = await urlRes.json();

        // 3. Upload directly to Supabase Storage via signed URL
        const uploadFormData = new FormData();
        uploadFormData.append('cacheControl', '3600');
        uploadFormData.append('', file);

        const uploadRes = await fetch(signedUrl, {
          method: 'PUT',
          body: uploadFormData,
        });

        if (!uploadRes.ok) {
          throw new Error('Failed to upload file to cloud storage');
        }

        // 4. Save book record in database
        const bookRes = await fetch('/api/books', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileUrl: publicUrl,
            title: finalTitle,
            author: finalAuthor,
            totalPages,
            fileSize: file.size,
          }),
        });

        const bookData = await bookRes.json();
        if (!bookRes.ok) {
          throw new Error(bookData.error || 'Failed to save book record');
        }

        setLoading(false);
        onSuccess();
        onClose();
        return;
      }

      // Fallback for smaller files if signed URL endpoint fails
      if (file.size <= 4 * 1024 * 1024) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', finalTitle);
        formData.append('author', finalAuthor);

        const res = await fetch('/api/books', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Upload failed');
        }

        setLoading(false);
        onSuccess();
        onClose();
        return;
      }

      const urlData = await urlRes.json();
      throw new Error(urlData.error || 'Failed to initialize upload');
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setLoading(false);
    }
  };

  return (
    <div className="dialog-backdrop">
      <div className="dialog max-w-lg p-6 sm:p-7 space-y-6 relative">
        <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="eyebrow mb-1.5 flex items-center gap-1.5">
              <Upload className="w-3 h-3 text-[var(--accent-main)]" strokeWidth={2} />
              <span>Library</span>
            </div>
            <h2 className="font-serif-editorial text-[28px] leading-none">Upload Digital Book / PDF</h2>
          </div>
          <button onClick={onClose} className="icon-btn -mr-1.5 -mt-1" aria-label="Close">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-[8px] bg-[var(--danger-light)] text-[var(--danger)] text-[13px] font-medium border border-[var(--danger)]/20 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Dropzone */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed rounded-[12px] p-8 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-[var(--accent-main)] bg-[var(--accent-light)]/60'
                : file
                ? 'border-[var(--success)]/60 bg-[var(--bg-sunken)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-sunken)]/50 hover:border-[var(--accent-main)] hover:bg-[var(--bg-sunken)]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />

            {file ? (
              <div className="space-y-2">
                <div className="w-11 h-11 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--success)] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <p className="font-medium text-[14px] text-[var(--text-main)] truncate max-w-xs mx-auto">
                  {file.name}
                </p>
                <p className="text-[12px] text-[var(--text-muted)] tabular">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-11 h-11 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-muted)] mx-auto flex items-center justify-center">
                  <FileText className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <p className="font-medium text-[14px] text-[var(--text-main)]">
                  Drag and drop your PDF book here
                </p>
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  Or click to browse from your computer (Up to 50MB)
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="field-label">Book Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Meditations"
              className="input"
            />
          </div>

          <div>
            <label className="field-label">Author</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Marcus Aurelius"
              className="input"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[var(--border-subtle)]">
            <button type="button" onClick={onClose} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={!file || loading} className="btn btn-primary">
              {loading ? 'Uploading PDF...' : 'Add to Library'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
