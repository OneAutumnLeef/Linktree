import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { getAdminSession } from '@/lib/auth';

export const runtime = 'nodejs';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
const ALLOWED = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/avif', 'avif'],
  ['image/gif', 'gif'],
]);
const MAX_BYTES = 6 * 1024 * 1024; // 6MB

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: 'no_file' }, { status: 400 });
  }

  const ext = ALLOWED.get(file.type);
  if (!ext) {
    return NextResponse.json({ ok: false, error: 'unsupported_type' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: 'too_large' }, { status: 413 });
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `hero_${Date.now()}.${ext}`;
  const dest = path.join(UPLOAD_DIR, name);
  const buf = new Uint8Array(await file.arrayBuffer());
  await fs.writeFile(dest, buf);

  const url = `/uploads/${name}`;
  return NextResponse.json({ ok: true, url });
}
