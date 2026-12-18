import type { LinkItem, ProfileData } from './types';

// Read-only bridge to the old Supabase database. It is used only until the
// first admin sign-in copies the profile and links into Firebase; after that
// the site never calls it. Delete this file (and the VITE_SUPABASE_* values)
// once the copy is done.

const BASE = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

async function read<T>(path: string): Promise<T | null> {
  if (!BASE || !KEY) return null;
  try {
    const r = await fetch(`${BASE}/rest/v1/${path}`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
    });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

export async function legacyProfile(): Promise<Partial<ProfileData> | null> {
  const rows = await read<Partial<ProfileData>[]>('profile?select=*&id=eq.main');
  return rows?.[0] ?? null;
}

export async function legacyLinks(): Promise<LinkItem[] | null> {
  const rows = await read<LinkItem[]>(
    'links?select=id,title,url,enabled,featured,position&order=position.asc',
  );
  return rows && rows.length > 0 ? rows : null;
}
