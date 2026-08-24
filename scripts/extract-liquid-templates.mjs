/**
 * One-off port helper: lifts the two full Liquid page templates out of the
 * original gmc-sop.html and writes them to src/content/templates/ as plain
 * text, imported later with Vite's `?raw`.
 *
 * Done by extraction rather than by hand-copying because these are ~500-line
 * deliverables where a single dropped brace makes the template silently
 * unusable. Re-runnable; overwrites its outputs.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'docs', 'sops', '_source', 'gmc-sop.html');
const OUT = join(root, 'src', 'content', 'templates');

const html = await readFile(SRC, 'utf8');

/** Finds `const NAME=[...]` and returns the first backtick-quoted `body:` value. */
function extractBody(constName) {
  const declAt = html.indexOf(`const ${constName}=[`);
  if (declAt === -1) throw new Error(`${constName} not found in source`);

  const bodyKey = html.indexOf('body:`', declAt);
  if (bodyKey === -1) throw new Error(`${constName}: no body template literal`);

  const start = bodyKey + 'body:`'.length;
  // Walk to the matching unescaped backtick.
  let i = start;
  while (i < html.length) {
    if (html[i] === '\\') { i += 2; continue; }
    if (html[i] === '`') break;
    i++;
  }
  if (i >= html.length) throw new Error(`${constName}: unterminated template literal`);

  return html
    .slice(start, i)
    // The source escapes the closing script tag so it doesn't end the outer
    // <script> block. In a plain text file it should read normally again.
    .replace(/<\\\/script>/g, '</script>');
}

await mkdir(OUT, { recursive: true });

const jobs = [
  { name: 'TPL_ABOUT', file: 'about-page.liquid.txt' },
  { name: 'TPL_TOS', file: 'terms-page.liquid.txt' },
];

for (const job of jobs) {
  const body = extractBody(job.name);
  await writeFile(join(OUT, job.file), body, 'utf8');
  const lines = body.split('\n').length;
  console.log(`✓ ${job.file}  —  ${lines} lines, ${body.length} chars`);

  // Cheap sanity checks: these are Liquid pages, they must start with the
  // layout tag and their braces must balance.
  if (!body.trimStart().startsWith('{% layout')) {
    console.error(`  ✗ ${job.file} does not start with {% layout %}`);
    process.exitCode = 1;
  }
  const opens = (body.match(/\{%/g) ?? []).length;
  const closes = (body.match(/%\}/g) ?? []).length;
  if (opens !== closes) {
    console.error(`  ✗ ${job.file} unbalanced Liquid tags: ${opens} '{%' vs ${closes} '%}'`);
    process.exitCode = 1;
  }
}
