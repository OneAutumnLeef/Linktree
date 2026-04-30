import type { SocialKind } from '@/lib/types';

interface Props {
  kind: SocialKind;
  size?: number;
  className?: string;
}

// Minimal stroke glyphs at 22px nominal. Pure white, no fills.
export function SocialGlyph({ kind, size = 22, className }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'twitter':
      return (
        <svg {...common}>
          <path d="M4 4l7.5 10L4.5 20h2.2l6-6.4L17 20h3l-7.8-10.5L19.5 4h-2.2L11.7 9.7 7 4z" />
        </svg>
      );
    case 'github':
      return (
        <svg {...common}>
          <path d="M9 19c-4 1.2-4-2-5.5-2.5M14.5 21v-3.1a2.7 2.7 0 0 0-.7-2c2.6-.3 5.4-1.3 5.4-5.9a4.5 4.5 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.2a11.7 11.7 0 0 0-6 0C5.9 3.3 4.9 3.6 4.9 3.6a4.2 4.2 0 0 0-.1 3.2A4.5 4.5 0 0 0 3.5 10c0 4.6 2.8 5.6 5.4 5.9-.3.3-.6.7-.7 1.4-.1.7 0 3.7 0 3.7" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 11v6" />
        </svg>
      );
    case 'youtube':
      return (
        <svg {...common}>
          <rect x="2.5" y="6" width="19" height="12" rx="3" />
          <path d="M10.5 9.5v5l4-2.5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'spotify':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M7.5 10c3-1 6.5-.7 9 .8M8 13c2.4-.7 5-.5 7 .6M9 16c1.7-.4 3.6-.3 5 .5" />
        </svg>
      );
    case 'dribbble':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3.5 10c5 .5 11 0 14.5-3M5 18c2-4.5 6.5-7 13-6M9 3.5c2.5 4 4.5 9 5.5 16" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3.5 6.5l8.5 7 8.5-7" />
        </svg>
      );
    case 'website':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
  }
}
