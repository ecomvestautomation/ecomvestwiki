/**
 * Copies the two self-hosted typefaces out of node_modules into public/fonts.
 *
 * The design system forbids loading fonts from a CDN (`font-src 'self'` in the
 * CSP would block it, and a render-blocking cross-origin stylesheet was
 * deliberately removed from the dashboard). Fonts are vendored at build time
 * instead. Run via `npm run fonts`; idempotent.
 */
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dest = join(root, 'public', 'fonts');

const WANTED = [
  {
    // Inter Variable — full weight axis in one file, latin subset.
    from: join(root, 'node_modules', '@fontsource-variable', 'inter', 'files'),
    match: (f) => f === 'inter-latin-wght-normal.woff2',
    as: 'InterVariable.woff2',
  },
  {
    from: join(root, 'node_modules', '@fontsource-variable', 'inter', 'files'),
    match: (f) => f === 'inter-latin-wght-italic.woff2',
    as: 'InterVariable-Italic.woff2',
    optional: true,
  },
  {
    // Geist Mono — static 400 and 500 are all the UI uses.
    from: join(root, 'node_modules', '@fontsource', 'geist-mono', 'files'),
    match: (f) => f === 'geist-mono-latin-400-normal.woff2',
    as: 'GeistMono-Regular.woff2',
  },
  {
    from: join(root, 'node_modules', '@fontsource', 'geist-mono', 'files'),
    match: (f) => f === 'geist-mono-latin-500-normal.woff2',
    as: 'GeistMono-Medium.woff2',
  },
];

await mkdir(dest, { recursive: true });

let copied = 0;
for (const want of WANTED) {
  if (!existsSync(want.from)) {
    if (want.optional) continue;
    console.error(`✗ missing package dir: ${want.from}`);
    process.exitCode = 1;
    continue;
  }
  const files = await readdir(want.from);
  const hit = files.find(want.match);
  if (!hit) {
    if (want.optional) continue;
    console.error(`✗ no file matched for ${want.as} in ${want.from}`);
    process.exitCode = 1;
    continue;
  }
  await copyFile(join(want.from, hit), join(dest, want.as));
  console.log(`✓ ${want.as}  ←  ${hit}`);
  copied++;
}

console.log(`\n${copied} font file(s) vendored into public/fonts/`);
