import { redirect } from 'next/navigation';
import {
  adminEmailsConfigured,
  getAdminSession,
  googleCredentialsConfigured,
} from '@/lib/auth';
import { SignInButton } from './SignInButton';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams?: { error?: string; callbackUrl?: string };
}

export default async function StudioLoginPage({ searchParams }: PageProps) {
  const session = await getAdminSession();
  if (session) redirect('/studio/dashboard');

  const configured = googleCredentialsConfigured() && adminEmailsConfigured();
  const error = searchParams?.error;

  let message: string | null = null;
  if (!configured) {
    message =
      'Auth not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, NEXTAUTH_SECRET, and ADMIN_EMAIL in .env.local.';
  } else if (error === 'AccessDenied') {
    message = 'That Google account is not on the admin allowlist.';
  } else if (error) {
    message = `Sign-in error: ${error}`;
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div
          className="font-mono text-w-40 mb-10"
          style={{ fontSize: 11, letterSpacing: '0.2em' }}
        >
          STUDIO — RESTRICTED
        </div>
        <h1
          className="text-w-100"
          style={{ fontSize: 28, fontWeight: 500, letterSpacing: '-0.02em' }}
        >
          Sign in
        </h1>
        <p className="text-w-40 mt-2" style={{ fontSize: 13 }}>
          Authorized Google accounts only.
        </p>

        <div className="mt-10">
          <SignInButton disabled={!configured} />
        </div>

        {message ? (
          <p
            className="mt-6 font-mono text-w-70"
            style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' }}
          >
            {message}
          </p>
        ) : null}
      </div>
    </main>
  );
}
