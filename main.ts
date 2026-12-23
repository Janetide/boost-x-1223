// Boost X 1223 entry (Node 22, standard library only).
//
// The entry is the four X posts listed in POSTS.json: each quotes a
// different @makefunai post from the pool, from the one public account
// @wangbigzai, which also liked each make.fun post it answers. This
// program only hands the list in: it copies POSTS.json from the
// repository root to /output/POSTS.json and exits 0. Nothing it writes
// is scored; the house reads POSTS.json from the repository and the
// posts' reposts, quotes and likes from X.
//
// The grader runs `node /bot/main.ts` with cwd `/`, the repository
// read-only at /bot and an empty writable mount at /output. Outside
// the grader, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

// A post address as X's Share button gives it: https://x.com/<handle>/status/<digits>.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`boost-x-1223: ${message}`);
  process.exit(1);
}

// Read and validate the list before writing anything.
const raw = readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail('POSTS.json is not valid JSON');
}
if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  fail('POSTS.json must be the list form {"posts": [...]}');
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  fail(`POSTS.json names ${posts.length} posts; the bounty takes 1 to 4`);
}
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    fail(`not a post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    fail(`post named twice: ${post}`);
  }
  seen.add(post);
}

// Clear only the entries inside the output directory, never the
// directory itself. Copied entries may preserve read-only modes, so
// chmod everything writable bottom-up before removing it: a nested
// read-only directory would otherwise block the removal even for root.
function makeWritableBottomUp(path: string): void {
  const st = statSync(path);
  if (st.isDirectory()) {
    for (const entry of readdirSync(path)) {
      makeWritableBottomUp(join(path, entry));
    }
    chmodSync(path, 0o700);
  } else {
    chmodSync(path, 0o600);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const entry of readdirSync(OUTPUT_DIR)) {
  const path = join(OUTPUT_DIR, entry);
  makeWritableBottomUp(path);
  rmSync(path, { recursive: true, force: true });
}

writeFileSync(join(OUTPUT_DIR, POSTS_FILE), raw, 'utf8');
console.log(`boost-x-1223: wrote ${posts.length} post(s) to ${join(OUTPUT_DIR, POSTS_FILE)}`);
