'use client';

import { useCallback } from 'react';

interface LinkRowProps {
  id: string;
  title: string;
  url: string;
  variant: 'list' | 'pill';
  featured?: boolean;
}

const ARROW = (
  <svg
    aria-hidden
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 6h6" />
    <path d="M6.5 3l3 3-3 3" />
  </svg>
);

export function LinkRow({ id, title, url, variant, featured }: LinkRowProps) {
  const onClick = useCallback(() => {
    // Fire-and-forget click ping. Keepalive lets it survive navigation.
    try {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ linkId: id }),
        keepalive: true,
      });
    } catch {
      /* swallow */
    }

    // Mirror to GA4 if loaded.
    const gtag = (window as unknown as { __gtag?: (...args: unknown[]) => void }).__gtag;
    if (typeof gtag === 'function') {
      gtag('event', 'link_click', {
        link_id: id,
        link_title: title,
        link_url: url,
      });
    }
  }, [id, title, url]);

  if (variant === 'pill') {
    return (
      <a
        href={url}
        onClick={onClick}
        target="_blank"
        rel="noopener noreferrer"
        className={`pill ${featured ? 'pill-featured' : ''} inline-flex h-11 shrink-0 items-center rounded-full px-5 text-sm transition`}
        style={{
          fontWeight: 500,
          color: featured ? '#0a0a0a' : 'rgba(255,255,255,0.90)',
        }}
      >
        {title}
      </a>
    );
  }

  return (
    <a
      href={url}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      className="row-press flex h-14 items-center justify-between px-6 transition-colors duration-300"
      style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <span className="text-w-100 text-base" style={{ fontWeight: 500 }}>
        {title}
      </span>
      <span className="row-arrow text-w-40">{ARROW}</span>
    </a>
  );
}
