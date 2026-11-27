'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Wordmark } from '@/components/Brand';

const NAV_LINKS = [
  { href: '/dashboard', label: 'Library' },
  { href: '/notes', label: 'Notes Workspace' },
  { href: '/stats', label: 'Statistics' },
];

export function Navbar() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  const linkClass = (href: string) => {
    const active = pathname === href;
    return `relative px-3 py-1.5 rounded-md text-[13.5px] transition-colors ${
      active
        ? 'text-[var(--text-main)] font-medium'
        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
    }`;
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-main)]/80 bg-[var(--bg-main)]/85 backdrop-blur-xl backdrop-saturate-150">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Wordmark */}
        <div className="flex items-center gap-8 min-w-0">
          <Wordmark />

          {/* Primary navigation */}
          <span className="hidden md:block h-5 w-px bg-[var(--border-main)]" aria-hidden="true" />
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass(l.href)}>
                {l.label}
                {pathname === l.href && (
                  <span className="absolute left-3 right-3 -bottom-[17px] h-px bg-[var(--text-main)]" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Account */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-2.5 pl-1 pr-3 h-9 rounded-full hover:bg-[var(--bg-card)] transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] font-serif-editorial text-[15px] flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-[13.5px] text-[var(--text-main)] max-w-[140px] truncate">{user.name}</span>
              </Link>
              <button onClick={handleLogout} title="Log out" className="icon-btn" aria-label="Log out">
                <LogOut className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm text-[13.5px] h-9 px-3">
                Sign In
              </Link>
              <Link href="/register" className="btn btn-primary h-9">
                Start Reading
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Compact navigation for small screens */}
      <nav className="md:hidden flex items-center gap-1 px-4 pb-2 -mt-1 overflow-x-auto">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`shrink-0 px-3 py-1 rounded-full text-[12.5px] border transition-colors ${
              pathname === l.href
                ? 'bg-[var(--text-main)] text-[var(--bg-surface)] border-[var(--text-main)]'
                : 'border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
