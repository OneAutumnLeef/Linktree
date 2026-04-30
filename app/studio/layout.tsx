import type { ReactNode } from 'react';
import { StudioProviders } from './Providers';

export const metadata = {
  title: 'Studio',
  robots: { index: false, follow: false, nocache: true },
};

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-ink text-white">
      <StudioProviders>{children}</StudioProviders>
    </div>
  );
}
