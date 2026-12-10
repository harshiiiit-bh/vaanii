import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'build-static.mjs')], {
  cwd: root,
  encoding: 'utf8'
});
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
assert.equal(result.status, 0, 'VAANI static build should complete successfully');

const dist = path.join(root, 'dist');
for (const file of [
  'index.html', 'exam.html', 'sw.js', 'manifest.webmanifest',
  'js/app.js', 'js/library.js', 'data/pyq/manifest.js', 'assets'
]) {
  assert.ok(fs.existsSync(path.join(dist, file)), 'Expected public frontend output: ' + file);
}

for (const file of [
  'server.js', 'package.json', '.env.example', 'scripts',
  'supabase', 'cloudflare', 'backups', '.git', 'data/runtime-store.json'
]) {
  assert.equal(fs.existsSync(path.join(dist, file)), false, 'Private/server-only path must not be deployed: ' + file);
}

const htmlFiles = ['index.html', 'exam.html'].filter(file => fs.existsSync(path.join(dist, file)));
for (const htmlFile of htmlFiles) {
  const html = fs.readFileSync(path.join(dist, htmlFile), 'utf8');
  const references = [
    ...html.matchAll(/<(?:script|img|source)\b[^>]*?src\s*=\s*["']([^"']+)["']/gi),
    ...html.matchAll(/<link\b[^>]*?href\s*=\s*["']([^"']+)["']/gi)
  ];
  for (const match of references) {
    const ref = match[1].split(/[?#]/, 1)[0];
    if (!ref || ref === '...' || ref.startsWith('.../') || /^(?:[a-z]+:)?\/\//i.test(ref) || ref.startsWith('data:') || ref.startsWith('#')) continue;
    const relative = ref.replace(/^\.\//, '').replace(/^\//, '');
    if (/^(?:mailto:|tel:|javascript:)/i.test(relative)) continue;
    assert.ok(fs.existsSync(path.join(dist, relative)), htmlFile + ' references missing local asset: ' + ref);
  }
}

console.log('PASS Vercel static output: public frontend assets present; server, credentials, configs and internal source excluded.');
