'use client';

import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

export function StudioProviders({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
