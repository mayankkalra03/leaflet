'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Mail, User, AlertCircle } from 'lucide-react';
import { Wordmark } from '@/components/Brand';
import { setCachedAuthUser, clearCachedAuthUser } from '@/lib/useAuthUser';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      if (data.user) {
        setCachedAuthUser(data.user);
      } else {
        clearCachedAuthUser();
      }
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col items-center justify-center p-5 sm:p-8 font-sans relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <img src="/images/hero-library-bg.jpg" alt="" className="w-full h-full object-cover object-center opacity-40" />
        <div className="absolute inset-0 bg-[#F6F3EC]/75 backdrop-blur-[2px]" />
      </div>

      <div className="relative w-full max-w-[420px] space-y-8 animate-rise">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <Wordmark size="lg" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif-editorial text-[36px] leading-[1.05] tracking-[-0.02em]">
              Create your account
            </h1>
            <p className="text-[14px] text-[var(--text-muted)]">
              Join Leaflet to upload PDFs, highlight passages, and track reading progress.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="surface p-7 sm:p-8 space-y-6">
          {error && (
            <div className="p-3.5 rounded-[8px] bg-[var(--danger-light)] text-[var(--danger)] text-[13px] font-medium border border-[var(--danger)]/20 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">Full Name</label>
              <div className="relative">
                <User
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="input input-with-icon"
                />
              </div>
            </div>

            <div>
              <label className="field-label">Email Address</label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="input input-with-icon"
                />
              </div>
            </div>

            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="input input-with-icon"
                />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg w-full group"
              >
                <span>{loading ? 'Creating account...' : 'Start Reading Free'}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
              </button>
            </div>
          </form>
        </div>

        {/* Footer Link */}
        <p className="text-center text-[13px] text-[var(--text-muted)]">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-[var(--accent-main)] hover:underline">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
