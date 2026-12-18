import {
  get,
  limitToLast,
  orderByChild,
  push,
  query,
  ref,
  serverTimestamp,
  set,
} from 'firebase/database';
import { ROOT, db } from './firebase';
import { legacyLinks, legacyProfile } from './legacy';
import type { LinkItem, ProfileData } from './types';

const PROFILE_ID = 'main';

const PLACEHOLDER_PROFILE: ProfileData = {
  id: PROFILE_ID,
  name: 'Your Name',
  role: 'Designer · Engineer · Wanderer',
  hero_image:
    'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=crop&w=1200&q=80',
  location_tag: 'CHENNAI',
  socials: [],
  footer_left: '© 2026',
  footer_center: '',
  footer_right: 'CHENNAI',
  ga_id: '',
  layout: 'list',
};


function requireDb() {
  if (!db) throw new Error('Database is not configured.');
  return db;
}

function normalizeProfile(raw: Partial<ProfileData> | null | undefined): ProfileData {
  const base = PLACEHOLDER_PROFILE;
  if (!raw) return base;
  return {
    id: PROFILE_ID,
    name: raw.name ?? base.name,
    role: raw.role ?? '',
    hero_image: raw.hero_image ?? '',
    location_tag: raw.location_tag ?? '',
    socials: Array.isArray(raw.socials) ? raw.socials : [],
    footer_left: raw.footer_left ?? '',
    footer_center: raw.footer_center ?? '',
    footer_right: raw.footer_right ?? '',
    ga_id: raw.ga_id ?? '',
    layout: raw.layout === 'pills' ? 'pills' : 'list',
  };
}

/** True when the database has no profile yet (first run after the move). */
export async function isEmpty(): Promise<boolean> {
  const snap = await get(ref(requireDb(), `${ROOT}/profile`));
  return !snap.exists();
}

export async function fetchProfile(): Promise<ProfileData> {
  if (db) {
    try {
      const snap = await get(ref(db, `${ROOT}/profile`));
      if (snap.exists()) return normalizeProfile(snap.val());
    } catch (error) {
      console.warn('fetchProfile error', error);
    }
  }
  return normalizeProfile(await legacyProfile());
}

export async function saveProfile(profile: ProfileData): Promise<ProfileData> {
  const clean = normalizeProfile(profile);
  const { id: _id, ...fields } = clean;
  await set(ref(requireDb(), `${ROOT}/profile`), { ...fields, updated_at: serverTimestamp() });
  return clean;
}

type StoredLink = Omit<LinkItem, 'id'>;

function toLinkArray(raw: Record<string, StoredLink> | null): LinkItem[] {
  if (!raw) return [];
  return Object.entries(raw)
    .map(([id, l]) => ({
      id,
      title: l.title ?? '',
      url: l.url ?? '',
      enabled: l.enabled !== false,
      featured: Boolean(l.featured),
      position: typeof l.position === 'number' ? l.position : 0,
    }))
    .sort((a, b) => a.position - b.position);
}

export async function fetchLinks(): Promise<LinkItem[]> {
  if (db) {
    try {
      const snap = await get(ref(db, `${ROOT}/links`));
      if (snap.exists()) return toLinkArray(snap.val());
    } catch (error) {
      console.warn('fetchLinks error', error);
    }
  }
  return (await legacyLinks()) ?? [];
}

/** Database keys cannot contain . # $ [ ] or / */
function safeKey(id: string, i: number): string {
  const k = id.replace(/[.#$[\]/]/g, '_').slice(0, 64);
  return k || `l${Date.now()}_${i}`;
}

export async function saveLinks(items: LinkItem[]): Promise<LinkItem[]> {
  const out: Record<string, StoredLink> = {};
  const saved: LinkItem[] = [];
  items.forEach((l, i) => {
    let key = safeKey(l.id, i);
    while (out[key]) key = `${key}_${i}`;
    const row: StoredLink = {
      title: l.title,
      url: l.url,
      enabled: l.enabled,
      featured: l.featured,
      position: i,
    };
    out[key] = row;
    saved.push({ id: key, ...row });
  });
  // One write replaces the whole list, so a reorder or delete can never half-apply.
  await set(ref(requireDb(), `${ROOT}/links`), out);
  return saved;
}

export async function recordClick(linkId: string): Promise<void> {
  if (!db) return;
  try {
    const row: Record<string, unknown> = {
      link_id: linkId.slice(0, 64),
      ts: serverTimestamp(),
    };
    const ua = navigator.userAgent;
    if (ua) row.ua = ua.slice(0, 300);
    if (document.referrer) row.ref = document.referrer.slice(0, 300);
    await push(ref(db, `${ROOT}/clicks`), row);
  } catch (error) {
    console.warn('recordClick error', error);
  }
}

export interface AnalyticsRow {
  id: string;
  title: string;
  total: number;
  last7: number;
  last30: number;
}

export async function fetchAnalytics(links: LinkItem[]): Promise<{
  totals: { all: number; last7: number; last30: number };
  perLink: AnalyticsRow[];
}> {
  const snap = await get(
    query(ref(requireDb(), `${ROOT}/clicks`), orderByChild('ts'), limitToLast(20000)),
  );
  const rows: { link_id: string; ts: number }[] = [];
  snap.forEach((child) => {
    const v = child.val() as { link_id?: string; ts?: number };
    if (v?.link_id && typeof v.ts === 'number') rows.push({ link_id: v.link_id, ts: v.ts });
  });

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const cutoff7 = now - 7 * day;
  const cutoff30 = now - 30 * day;

  const perLink: Record<string, { total: number; last7: number; last30: number }> = {};
  for (const l of links) perLink[l.id] = { total: 0, last7: 0, last30: 0 };

  let total7 = 0;
  let total30 = 0;
  for (const r of rows) {
    const bucket = perLink[r.link_id] ?? { total: 0, last7: 0, last30: 0 };
    bucket.total += 1;
    if (r.ts >= cutoff7) {
      bucket.last7 += 1;
      total7 += 1;
    }
    if (r.ts >= cutoff30) {
      bucket.last30 += 1;
      total30 += 1;
    }
    perLink[r.link_id] = bucket;
  }

  const summary = links.map((l) => ({ id: l.id, title: l.title, ...perLink[l.id] }));
  return { totals: { all: rows.length, last7: total7, last30: total30 }, perLink: summary };
}

/**
 * The free Firebase plan has no file storage, so an uploaded photo is shrunk in
 * the browser and kept in the database as a data URL (about 150 to 400 KB).
 */
export async function uploadHero(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxW = 1200;
  const scale = Math.min(1, maxW / bitmap.width);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot process images.');
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  for (const quality of [0.82, 0.72, 0.6, 0.5]) {
    const url = canvas.toDataURL('image/webp', quality);
    const usable = url.startsWith('data:image/webp') ? url : canvas.toDataURL('image/jpeg', quality);
    if (usable.length <= 700_000) return usable;
  }
  throw new Error('That photo is too detailed to store. Try a smaller one.');
}

/**
 * First admin sign-in after the move: if Firebase has no profile yet, copy the
 * profile and links from the old database. Returns true when it copied.
 */
export async function copyFromOldDatabase(): Promise<boolean> {
  if (!(await isEmpty())) return false;
  const [profile, links] = await Promise.all([legacyProfile(), legacyLinks()]);
  if (!profile) return false;
  await saveLinks(links ?? []);
  await saveProfile(normalizeProfile(profile));
  return true;
}
