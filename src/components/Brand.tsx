import Link from 'next/link';

/**
 * Leaflet emblem — an unmistakable sculpted botanical leaf rising cleanly from an open book.
 * Frameless editorial mark designed to balance Instrument Serif at navbar and auth sizes.
 */
export function LeafletMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
      {/* Sculpted burnt-orange leaf rising prominently from the spine */}
      <path
        d="M14 14.5C14 8.2 17.8 3.6 24.2 3C23.5 9.6 19.8 14.2 14 14.5Z"
        fill="var(--accent-main)"
      />
      {/* Carved leaf vein */}
      <path
        d="M14.6 13.9C16.8 11.4 19.3 8.8 22.1 6.4"
        stroke="var(--bg-main)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Open book spread in deep charcoal */}
      <path
        d="M14 23.2C14 23.2 11.6 21 6.8 21C4.8 21 3.5 21.4 2.8 21.9V10.6C3.6 10 5.1 9.5 7.1 9.5C10.9 9.5 13.2 11.4 14 13.2"
        stroke="var(--text-main)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 23.2C14 23.2 16.4 21 21.2 21C23.2 21 24.5 21.4 25.2 21.9V12.8"
        stroke="var(--text-main)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Central book spine */}
      <path
        d="M14 13.2V23.2"
        stroke="var(--text-main)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark({
  href = '/',
  size = 'md',
}: {
  href?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const text = size === 'lg' ? 'text-[32px]' : size === 'sm' ? 'text-[20px]' : 'text-[26px]';
  const mark = size === 'lg' ? 'w-8 h-8' : size === 'sm' ? 'w-[20px] h-[20px]' : 'w-[26px] h-[26px]';
  return (
    <Link href={href} className="inline-flex items-center gap-2 group" aria-label="Leaflet home">
      <LeafletMark className={`${mark} shrink-0 transition-transform duration-300 group-hover:scale-105`} />
      <span className={`font-serif-editorial ${text} leading-none tracking-[-0.02em] text-[var(--text-main)]`}>
        Leaflet
      </span>
    </Link>
  );
}
