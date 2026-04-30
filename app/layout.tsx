import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { getProfile } from '@/lib/storage';
import './globals.css';

const grotesk = Inter({
  subsets: ['latin'],
  variable: '--font-grotesk',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: profile.name,
    description: profile.role,
    openGraph: {
      title: profile.name,
      description: profile.role,
      images: profile.heroImage ? [{ url: profile.heroImage }] : [],
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  const gaId = profile.gaId || process.env.NEXT_PUBLIC_GA_ID || '';

  return (
    <html lang="en" className={`${grotesk.variable} ${mono.variable}`}>
      <body className="bg-ink text-white font-sans">
        {children}
        {gaId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}', { send_page_view: true });
                  window.__gtag = gtag;
                `,
              }}
            />
          </>
        ) : null}
      </body>
    </html>
  );
}
