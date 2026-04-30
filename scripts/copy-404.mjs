import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const src = resolve('dist/index.html');
if (!existsSync(src)) {
  console.error('[copy-404] dist/index.html missing');
  process.exit(1);
}
copyFileSync(src, resolve('dist/404.html'));
console.log('[copy-404] dist/404.html ← dist/index.html');
