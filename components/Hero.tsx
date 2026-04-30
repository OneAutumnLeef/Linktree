import Link from 'next/link';

interface HeroProps {
  src: string;
  alt: string;
  locationTag: string;
}

export function Hero({ src, alt, locationTag }: HeroProps) {
  return (
    <div className="relative w-full" style={{ height: '58vh', minHeight: 460 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="hero-exhale absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />

      {/* Bottom 120px gradient fade — photo melts into the page */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: 120,
          background: 'linear-gradient(to bottom, rgba(10,10,10,0) 0%, rgba(10,10,10,1) 100%)',
        }}
      />

      {/* Top-left timestamp/location tag */}
      <div className="absolute left-6 top-6 font-mono text-[11px] uppercase text-w-40" style={{ letterSpacing: '0.2em' }}>
        {locationTag}
      </div>

      {/* Top-right circular menu button */}
      <Link
        href="#menu"
        aria-label="Menu"
        className="absolute right-6 top-6 flex h-7 w-7 items-center justify-center rounded-full"
        style={{ border: '1px solid rgba(255,255,255,0.20)' }}
      >
        <span className="flex gap-[3px]">
          <span className="block h-[3px] w-[3px] rounded-full bg-white opacity-70" />
          <span className="block h-[3px] w-[3px] rounded-full bg-white opacity-70" />
          <span className="block h-[3px] w-[3px] rounded-full bg-white opacity-70" />
        </span>
      </Link>
    </div>
  );
}
