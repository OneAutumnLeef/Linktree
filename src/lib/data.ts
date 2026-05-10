import { supabase, HERO_BUCKET } from './supabase';
import type { LinkItem, ProfileData } from './types';

const PROFILE_ID = 'main';

const FALLBACK_PROFILE: ProfileData = {
  id: PROFILE_ID,
  name: 'Your Name',
  role: 'Designer · Engineer · Wanderer',
  hero_image:
    'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=crop&w=1200&q=80',
  location_tag: 'CHENNAI — 22:47',
  socials: [
    { id: 's1', kind: 'instagram', url: 'https://instagram.com/' },
    { id: 's2', kind: 'twitter', url: 'https://twitter.com/' },
    { id: 's3', kind: 'github', url: 'https://github.com/' },
    { id: 's4', kind: 'linkedin', url: 'https://linkedin.com/' },
    { id: 's5', kind: 'mail', url: 'mailto:hello@example.com' },
  ],
  footer_left: '© 2026',
  footer_center: 'v3.0',
  footer_right: 'CHENNAI',
  ga_id: '',
  layout: 'list',
};

export async function fetchProfile(): Promise<ProfileData> {
  const { data, error } = await supabase
    .from('profile')
    .select('*')
    .eq('id', PROFILE_ID)
    .maybeSingle();
  if (error) {
    console.error('fetchProfile error', error);
    return FALLBACK_PROFILE;
  }
  return (data as ProfileData | null) ?? FALLBACK_PROFILE;
}

export async function saveProfile(profile: ProfileData): Promise<ProfileData> {
  // Pick only writable columns; never include auto-managed `updated_at`
  // (PostgREST treats a mixed-key payload as explicit NULL for missing keys).
  const payload = {
    id: PROFILE_ID,
    name: profile.name,
    role: profile.role,
    hero_image: profile.hero_image,
    location_tag: profile.location_tag,
    socials: profile.socials,
    footer_left: profile.footer_left,
    footer_center: profile.footer_center,
    footer_right: profile.footer_right,
    ga_id: profile.ga_id,
    layout: profile.layout,
  };
  const { data, error } = await supabase
    .from('profile')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data as ProfileData;
}

export async function fetchLinks(): Promise<LinkItem[]> {
  const { data, error } = await supabase
    .from('links')
    .select('*')
    .order('position', { ascending: true });
  if (error) {
    console.error('fetchLinks error', error);
    return [];
  }
  return (data as LinkItem[]) ?? [];
}

export async function saveLinks(items: LinkItem[]): Promise<LinkItem[]> {
  const { error: delError } = await supabase.from('links').delete().neq('id', '__none__');
  if (delError) throw delError;
  if (items.length === 0) return [];
  // Pick only writable columns. Crucially, omit `created_at` — when mixed-key
  // rows include it on some and not others, PostgREST sends explicit NULL for
  // the missing ones and trips the not-null constraint.
  const normalized = items.map((l, i) => ({
    id: l.id,
    title: l.title,
    url: l.url,
    enabled: l.enabled,
    featured: l.featured,
    position: i,
  }));
  const { data, error } = await supabase.from('links').insert(normalized).select();
  if (error) throw error;
  return (data as LinkItem[]) ?? [];
}

export async function recordClick(linkId: string): Promise<void> {
  const { error } = await supabase.from('clicks').insert({
    link_id: linkId,
    ua: navigator.userAgent ?? null,
    ref: document.referrer || null,
  });
  if (error) console.warn('recordClick error', error);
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
  const { data, error } = await supabase.from('clicks').select('link_id, ts').limit(20000);
  if (error) {
    console.error('fetchAnalytics error', error);
    return { totals: { all: 0, last7: 0, last30: 0 }, perLink: [] };
  }
  const rows = (data ?? []) as { link_id: string; ts: string }[];
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const cutoff7 = now - 7 * day;
  const cutoff30 = now - 30 * day;

  const perLink: Record<string, { total: number; last7: number; last30: number }> = {};
  for (const l of links) perLink[l.id] = { total: 0, last7: 0, last30: 0 };

  for (const r of rows) {
    const t = new Date(r.ts).getTime();
    const bucket = perLink[r.link_id] ?? { total: 0, last7: 0, last30: 0 };
    bucket.total += 1;
    if (t >= cutoff7) bucket.last7 += 1;
    if (t >= cutoff30) bucket.last30 += 1;
    perLink[r.link_id] = bucket;
  }

  const summary = links.map((l) => ({
    id: l.id,
    title: l.title,
    ...perLink[l.id],
  }));
  const total7 = rows.filter((r) => new Date(r.ts).getTime() >= cutoff7).length;
  const total30 = rows.filter((r) => new Date(r.ts).getTime() >= cutoff30).length;
  return { totals: { all: rows.length, last7: total7, last30: total30 }, perLink: summary };
}

export async function uploadHero(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `hero_${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(HERO_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(HERO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
