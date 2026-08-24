/**
 * Refreshes the CSP script hashes for the embedded payment tools.
 *
 * The tools in docs/tools/*.html run as inline <script> inside srcdoc iframes
 * (src/widgets/PaymentTools.tsx). A srcdoc document inherits the parent page's
 * CSP, and ours has no 'unsafe-inline' for scripts — so each inline script is
 * allowed individually, by sha256 hash, in firebase.json's script-src.
 *
 * This regenerates those hashes from the current file contents: it strips every
 * 'sha256-…' token out of script-src and appends the hash of each <script> body
 * in docs/tools/ plus the resize reporter the widget injects. Idempotent; runs
 * as part of `npm run deploy` so editing a tool can never silently ship an
 * embed the CSP then blocks.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const toolsDir = join(root, 'docs', 'tools');
const firebaseJsonPath = join(root, 'firebase.json');

/**
 * The browser hashes a script's text as it exists AFTER parsing, and the HTML
 * input preprocessor normalises CRLF (and lone CR) to LF before the tokenizer
 * runs. These files have CRLF on disk, so hashing raw bytes produces hashes
 * the browser will never match — normalise the same way first.
 */
const asParsed = (text) => text.replace(/\r\n?/g, '\n');

const sha256 = (text) => `'sha256-${createHash('sha256').update(asParsed(text), 'utf8').digest('base64')}'`;

const hashes = [];

// The reporter script PaymentTools.tsx appends to every tool (exact same bytes).
hashes.push(sha256(readFileSync(join(root, 'src', 'widgets', 'toolResizeReporter.js'), 'utf8')));

// Every inline <script> body in every tool page. The non-greedy match mirrors
// how the HTML parser finds the closing tag, so the hashed text is exactly the
// script element's text content.
for (const file of readdirSync(toolsDir).filter((f) => f.endsWith('.html')).sort()) {
  const html = readFileSync(join(toolsDir, file), 'utf8');
  const bodies = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (bodies.length === 0) {
    console.log(`  note  ${file}: no inline scripts`);
    continue;
  }
  for (const body of bodies) hashes.push(sha256(body));
  console.log(`  ok    ${file}: ${bodies.length} script(s) hashed`);
}

const config = readFileSync(firebaseJsonPath, 'utf8');
const updated = config.replace(/script-src ([^;]*)/, (_, tokens) => {
  const base = tokens.split(/\s+/).filter((t) => t && !t.startsWith("'sha256-"));
  return `script-src ${[...base, ...hashes].join(' ')}`;
});

if (updated === config) {
  console.log('  ok    firebase.json already up to date');
} else {
  writeFileSync(firebaseJsonPath, updated);
  console.log(`  ok    firebase.json script-src updated (${hashes.length} hashes)`);
}
