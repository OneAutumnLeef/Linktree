import { NextResponse } from 'next/server';
import { recordClick } from '@/lib/storage';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let linkId: string | undefined;
  try {
    const body = (await req.json()) as { linkId?: string };
    linkId = body.linkId;
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  if (!linkId || typeof linkId !== 'string' || linkId.length > 64) {
    return NextResponse.json({ ok: false, error: 'invalid_link_id' }, { status: 400 });
  }

  await recordClick({
    id: crypto.randomUUID(),
    linkId,
    ts: Date.now(),
    ua: req.headers.get('user-agent') ?? undefined,
    ref: req.headers.get('referer') ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
