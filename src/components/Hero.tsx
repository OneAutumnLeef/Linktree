import { useEffect, useState } from 'react';

interface HeroProps {
  src: string;
  alt: string;
  locationTag: string;
}

const TIMEZONE = 'Asia/Kolkata';

function formatTime(d: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: TIMEZONE,
  }).format(d);
}

function extractCity(tag: string): string {
  // Strip trailing " — HH:MM" / " - HH:MM" patterns so we can re-append a live time.
  return tag.replace(/\s*[—–-]\s*\d{1,2}:\d{2}.*$/, '').trim() || tag;
}

function useLiveTime(): string {
  const [time, setTime] = useState(() => formatTime(new Date()));
  useEffect(() => {
    const tick = () => setTime(formatTime(new Date()));
    // Align the first update to the next minute, then tick every minute.
    const msToNextMinute = 60_000 - (Date.now() % 60_000);
    const timeout = window.setTimeout(() => {
      tick();
      const interval = window.setInterval(tick, 60_000);
      // Stash on window so cleanup can find it.
      (window as unknown as { __linktreeTickInterval?: number }).__linktreeTickInterval = interval;
    }, msToNextMinute);
    return () => {
      window.clearTimeout(timeout);
      const interval = (window as unknown as { __linktreeTickInterval?: number }).__linktreeTickInterval;
      if (interval) window.clearInterval(interval);
    };
  }, []);
  return time;
}

export function Hero({ src, alt, locationTag }: HeroProps) {
  const time = useLiveTime();
  const city = extractCity(locationTag);
  const displayTag = city ? `${city} — ${time}` : time;

  return (
    <div className="relative w-full" style={{ height: '58vh', minHeight: 460 }}>
      <img
        src={src}
        alt={alt}
        className="hero-exhale absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: 120,
          background:
            'linear-gradient(to bottom, rgba(10,10,10,0) 0%, rgba(10,10,10,1) 100%)',
        }}
      />

      <div
        className="absolute left-6 top-6 font-mono text-w-100"
        style={{
          fontSize: 11,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          textShadow: '0 1px 2px rgba(0,0,0,0.4)',
        }}
      >
        {displayTag}
      </div>
    </div>
  );
}
