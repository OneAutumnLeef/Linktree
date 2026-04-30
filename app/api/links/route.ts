import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getLinks, saveLinks } from '@/lib/storage';
import type { LinkItem } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  const links = await getLinks();
  return NextResponse.json({ ok: true, links });
}

function sanitizeLinks(input: unknown): LinkItem[] {
  if (!Array.isArray(input)) return [];
  // Only one link can be featured at a time.
  let featuredSeen = false;
  return input
    .map((raw, i): LinkItem | null => {
      if (!raw || typeof raw !== 'object') return null;
      const rec = raw as Record<string, unknown>;
      const title = typeof rec.title === 'string' ? rec.title.trim() : '';
      const url = typeof rec.url === 'string' ? rec.url.trim() : '';
      if (!title || !url) return null;
      const id = typeof rec.id === 'string' && rec.id ? rec.id : `l${Date.now()}_${i}`;
      const enabled = rec.enabled !== false;
      let featured = rec.featured === true;
      if (featured && featuredSeen) featured = false;
      if (featured) featuredSeen = true;
      const order = typeof rec.order === 'number' ? rec.order : i;
      return { id, title, url, enabled, featured, order };
    })
    .filter((l): l is LinkItem => l !== null)
    .map((l, i) => ({ ...l, order: i }));
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  let body: { links?: unknown };
  try {
    body = (await req.json()) as { links?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const links = sanitizeLinks(body.links);
  await saveLinks(links);
  return NextResponse.json({ ok: true, links });
}
