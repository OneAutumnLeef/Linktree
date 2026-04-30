import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getProfile, saveProfile } from '@/lib/storage';
import type { ProfileData, SocialLink, SocialKind } from '@/lib/types';

export const runtime = 'nodejs';

const SOCIAL_KINDS: SocialKind[] = [
  'instagram',
  'twitter',
  'github',
  'linkedin',
  'youtube',
  'spotify',
  'dribbble',
  'mail',
  'website',
];

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  const profile = await getProfile();
  return NextResponse.json({ ok: true, profile });
}

function sanitizeSocials(input: unknown): SocialLink[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((s, i): SocialLink | null => {
      if (!s || typeof s !== 'object') return null;
      const rec = s as Record<string, unknown>;
      const kind = rec.kind as SocialKind;
      const url = typeof rec.url === 'string' ? rec.url : '';
      if (!SOCIAL_KINDS.includes(kind) || !url) return null;
      const id = typeof rec.id === 'string' && rec.id ? rec.id : `s${Date.now()}_${i}`;
      return { id, kind, url };
    })
    .filter((s): s is SocialLink => s !== null);
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  let body: Partial<ProfileData>;
  try {
    body = (await req.json()) as Partial<ProfileData>;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const current = await getProfile();
  const next: ProfileData = {
    ...current,
    name: typeof body.name === 'string' ? body.name : current.name,
    role: typeof body.role === 'string' ? body.role : current.role,
    heroImage: typeof body.heroImage === 'string' ? body.heroImage : current.heroImage,
    locationTag: typeof body.locationTag === 'string' ? body.locationTag : current.locationTag,
    footerLeft: typeof body.footerLeft === 'string' ? body.footerLeft : current.footerLeft,
    footerCenter: typeof body.footerCenter === 'string' ? body.footerCenter : current.footerCenter,
    footerRight: typeof body.footerRight === 'string' ? body.footerRight : current.footerRight,
    gaId: typeof body.gaId === 'string' ? body.gaId.trim() : current.gaId,
    layout: body.layout === 'pills' || body.layout === 'list' ? body.layout : current.layout,
    socials: body.socials ? sanitizeSocials(body.socials) : current.socials,
  };

  await saveProfile(next);
  return NextResponse.json({ ok: true, profile: next });
}
