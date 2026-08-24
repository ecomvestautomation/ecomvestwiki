/**
 * Deploy preflight.
 *
 * Checks the three things that make `npm run deploy` fail confusingly:
 * the CLI missing, the CLI logged in as the wrong Google account, and the
 * ecomvestwiki project not being visible to that account.
 *
 * Runs each check with stdio captured rather than inherited. The Firebase CLI
 * writes its progress spinner to stderr, and PowerShell turns any stderr from a
 * native command into a NativeCommandError — so a check that actually passed
 * would look like a failure. Capturing keeps the output ours.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = JSON.parse(readFileSync(join(root, '.firebaserc'), 'utf8')).projects.default;

const ok = (m) => console.log(`  ok    ${m}`);
const bad = (m) => console.log(`  FAIL  ${m}`);
const hint = (m) => console.log(`        → ${m}`);

/** Runs a command, returning {out, code}. Never throws. */
function run(cmd, args) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    });
    return { out, code: 0 };
  } catch (err) {
    return { out: `${err.stdout ?? ''}${err.stderr ?? ''}`, code: err.status ?? 1 };
  }
}

console.log(`\nPreflight for "${PROJECT}"\n`);
let failed = false;

// 1 — CLI present
const version = run('firebase', ['--version']);
if (version.code !== 0) {
  bad('Firebase CLI not found');
  hint('npm install -g firebase-tools');
  process.exit(1);
}
ok(`Firebase CLI ${version.out.trim()}`);

// 2 — who is logged in
const who = run('firebase', ['login:list']);
const account = who.out.match(/Logged in as (\S+)/)?.[1];
if (!account) {
  bad('Not logged in');
  hint('firebase login');
  failed = true;
} else {
  ok(`Logged in as ${account}`);
}

const die = () => {
  console.log('');
  console.log('Preflight failed — deploying now would error. Fix the above first.\n');
  process.exit(1);
};

/** Does this CLI output say the login token is dead, rather than under-privileged? */
const looksExpired = (text) =>
  /Authentication Error|credentials are no longer valid|Failed to authenticate|invalid_grant/i.test(text);

/**
 * Expired credentials, which look nothing like what they are.
 *
 * `login:list` reads the local config, so it still cheerfully names the account
 * long after its refresh token has died and check 2 passes. The calls below are
 * the ones that actually talk to Google, and a dead token fails them wholesale.
 * Without this, that landed in "project not accessible" and sent you to the
 * console to grant access that was never missing.
 */
function reauthAndExit() {
  bad(`Credentials for ${account ?? 'this account'} have expired`);
  hint('NOT a permissions problem — nothing about the project or your roles changed.');
  hint('firebase login --reauth');
  hint(`Then re-run. If the reauth lands elsewhere: firebase login:use ${account ?? '<email>'}`);
  die();
}

// 3 — is the project reachable by that account
const list = run('firebase', ['projects:list', '--json']);

// null = the call itself failed, [] = it worked and the account really sees none.
// Collapsing those two was the whole bug: `--json` reports a failure as
// {"status":"error"} and drops the reason entirely, so an expired token arrived
// here looking exactly like an empty project list.
let visible = null;
try {
  const parsed = JSON.parse(list.out);
  if (parsed.status === 'success') visible = (parsed.result ?? []).map((p) => p.projectId);
} catch {
  /* not JSON at all — treat as a failed call */
}

if (visible === null) {
  // Ask again without --json, which is where the CLI names an expired token.
  const why = run('firebase', ['projects:list']);
  if (looksExpired(why.out) || looksExpired(list.out)) reauthAndExit();

  bad(`Could not list projects for ${account ?? 'this account'}`);
  const tail = why.out.split('\n').map((l) => l.trim()).filter(Boolean).slice(-3);
  for (const line of tail) hint(line);
  hint('An expired login is the usual cause: firebase login --reauth');
  die();
}

if (visible.includes(PROJECT)) {
  ok(`Project "${PROJECT}" is accessible`);
} else {
  bad(`Project "${PROJECT}" is NOT accessible to ${account ?? 'this account'}`);
  hint(`This account can see: ${visible.length ? visible.join(', ') : '(none)'}`);
  hint('Sign in as the Google account that owns the project:');
  hint('  firebase login:add   then   firebase login:use <email>');
  hint(`Or grant ${account ?? 'it'} access to ${PROJECT} in the Firebase console.`);
  die();
}

// 4 — can this account actually deploy Hosting? Being able to *see* a project
// says nothing about having a role that can write to it, and finding that out
// mid-deploy is the confusing way to learn it.
const sites = run('firebase', ['hosting:sites:list', '--project', PROJECT, '--json']);
if (looksExpired(sites.out)) reauthAndExit();
if (sites.code === 0) {
  let names = [];
  try {
    names = (JSON.parse(sites.out).result?.sites ?? []).map((s) => s.name.split('/').pop());
  } catch {
    /* shape changed; the zero exit is the signal that matters */
  }
  ok(`Hosting reachable${names.length ? ` — site(s): ${names.join(', ')}` : ' (no site yet; the first deploy creates it)'}`);
} else {
  bad('Cannot read Hosting for this project');
  hint(`${account ?? 'This account'} likely lacks a deploy role. Needs Firebase Hosting Admin`);
  hint('(or Editor/Owner) on the project — set it under Project settings → Users and permissions.');
  hint('If Hosting has never been enabled, enable it once under Build → Hosting.');
  failed = true;
}

// 5 — does Firestore exist? Rules cannot deploy before the database is created,
// and that is a console-only step.
const dbs = run('firebase', ['firestore:databases:list', '--project', PROJECT]);
if (looksExpired(dbs.out)) reauthAndExit();
if (dbs.code === 0 && /\(default\)|projects\//.test(dbs.out)) {
  ok('Firestore database exists');
} else {
  console.log('  note  Firestore database not detected');
  hint('Hosting can still deploy, and every procedure still reads — the prose ships');
  hint('in the bundle and checklists are kept in the browser. What needs the database');
  hint('is the SOP request board and the synced numbers on Reference.');
  hint('Create it in the console (Production mode), then: npm run deploy:rules');
}

console.log('');
if (failed) {
  console.log('Preflight failed — deploying now would error. Fix the above first.\n');
  process.exit(1);
}
console.log('Ready to deploy.\n');
