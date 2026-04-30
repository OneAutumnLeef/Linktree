interface HeroProps {
  src: string;
  alt: string;
  locationTag: string;
}

export function Hero({ src, alt, locationTag }: HeroProps) {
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
        className="absolute left-6 top-6 font-mono text-w-40"
        style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' }}
      >
        {locationTag}
      </div>
    </div>
  );
}
