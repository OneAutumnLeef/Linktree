import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { isAdmin, signInWithGoogle, useSession } from '@/lib/auth';

export function StudioLogin() {
  const { session, loaded } = useSession();
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      isAdmin().then(setAdmin);
    } else {
      setAdmin(null);
    }
  }, [session]);

  if (!loaded) return null;

  if (session && admin === true) return <Navigate to="/studio/dashboard" replace />;

  const accessDenied = session && admin === false;

  async function onSignIn() {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError((e as Error).message);
      }
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {import.meta.env.VITE_LOGO_URL ? (
          <img
            src={`${import.meta.env.VITE_LOGO_URL}${
              import.meta.env.VITE_LOGO_URL.includes('?') ? '&' : '?'
            }w=64`}
            alt="Logo"
            width={32}
            height={32}
            className="mb-8 opacity-90"
            style={{ borderRadius: 6 }}
          />
        ) : null}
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
          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-white text-ink transition-opacity duration-300 disabled:opacity-40"
            style={{
              fontSize: 14,
              fontWeight: 500,
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <GoogleMark />
            <span>{signingIn ? 'Signing in…' : 'Continue with Google'}</span>
          </button>
        </div>

        {accessDenied ? (
          <p
            className="mt-6 font-mono text-w-70"
            style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' }}
          >
            That Google account is not on the admin allowlist.
          </p>
        ) : null}
        {error ? (
          <p
            className="mt-6 font-mono text-w-70"
            style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' }}
          >
            {error}
          </p>
        ) : null}
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.13 4.13 0 0 1-1.79 2.71v2.26h2.9c1.7-1.56 2.69-3.86 2.69-6.61z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.34A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.95 10.7A5.4 5.4 0 0 1 3.66 9c0-.59.1-1.16.29-1.7V4.96H.95A9 9 0 0 0 0 9c0 1.45.35 2.83.95 4.04l3-2.34z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 9 0 9 9 0 0 0 .95 4.96l3 2.34C4.66 5.17 6.65 3.58 9 3.58z"
      />
    </svg>
  );
}
