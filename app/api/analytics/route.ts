import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getClicks, getLinks } from '@/lib/storage';

export const runtime = 'nodejs';

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const [events, links] = await Promise.all([getClicks(), getLinks()]);

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const last7 = now - 7 * day;
  const last30 = now - 30 * day;

  const perLink: Record<string, { total: number; last7: number; last30: number }> = {};
  for (const l of links) perLink[l.id] = { total: 0, last7: 0, last30: 0 };

  for (const e of events) {
    const bucket = perLink[e.linkId] ?? { total: 0, last7: 0, last30: 0 };
    bucket.total += 1;
    if (e.ts >= last7) bucket.last7 += 1;
    if (e.ts >= last30) bucket.last30 += 1;
    perLink[e.linkId] = bucket;
  }

  const summary = links.map((l) => ({
    id: l.id,
    title: l.title,
    url: l.url,
    enabled: l.enabled,
    ...perLink[l.id],
  }));

  const totalAll = events.length;
  const total7 = events.filter((e) => e.ts >= last7).length;
  const total30 = events.filter((e) => e.ts >= last30).length;

  return NextResponse.json({
    ok: true,
    totals: { all: totalAll, last7: total7, last30: total30 },
    perLink: summary,
  });
}
