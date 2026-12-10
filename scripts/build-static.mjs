import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, 'dist');
const rootFiles = [
  'index.html',
  'exam.html',
  'sw.js',
  'manifest.webmanifest',
  'robots.txt',
  'sitemap.xml'
];

async function exists(file) {
  try { await fs.access(file); return true; } catch { return false; }
}

function isSafeRelative(relativePath) {
  const normalized = relativePath.split(path.sep).join('/');
  if (!normalized || normalized.startsWith('../') || normalized === '..' || path.isAbsolute(relativePath)) return false;
  if (normalized.split('/').some(part => part.startsWith('.'))) return false;
  if (/(^|\/)(?:backups?|secrets?|private)(?:\/|$)/i.test(normalized)) return false;
  if (/(?:^|\/)runtime-store(?:\.[^/]*)?$/i.test(normalized)) return false;
  if (/\.(?:env|pem|key|p12|pfx|sqlite|db)$/i.test(normalized)) return false;
  return true;
}

async function copyTree(sourceDir, targetDir, kind) {
  if (!(await exists(sourceDir))) return;
  await fs.mkdir(targetDir, { recursive: true });
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const source = path.join(sourceDir, entry.name);
    const target = path.join(targetDir, entry.name);
    const relative = path.relative(root, source);
    if (!isSafeRelative(relative)) continue;
    if (entry.isDirectory()) {
      await copyTree(source, target, kind);
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (kind === 'js' && !['.js', '.mjs'].includes(ext)) continue;
    if (kind === 'data' && !['.js', '.json'].includes(ext)) continue;
    await fs.copyFile(source, target);
  }
}

async function copyRootFile(relativePath) {
  const source = path.resolve(root, relativePath);
  const relative = path.relative(root, source);
  if (!isSafeRelative(relative) || !(await exists(source))) return;
  await fs.mkdir(path.dirname(path.join(output, relative)), { recursive: true });
  await fs.copyFile(source, path.join(output, relative));
}

await fs.rm(output, { recursive: true, force: true });
await fs.mkdir(output, { recursive: true });

for (const file of rootFiles) await copyRootFile(file);
for (const [dir, kind] of [['assets', 'assets'], ['data', 'data'], ['js', 'js']]) {
  await copyTree(path.join(root, dir), path.join(output, dir), kind);
}

// Copy only local stylesheets actually referenced by the shipped HTML entry points.
for (const htmlFile of ['index.html', 'exam.html']) {
  const htmlPath = path.join(root, htmlFile);
  if (!(await exists(htmlPath))) continue;
  const html = await fs.readFile(htmlPath, 'utf8');
  for (const match of html.matchAll(/<link\b[^>]*?href\s*=\s*["']([^"']+\.css(?:\?[^"']*)?)["']/gi)) {
    const href = match[1].split(/[?#]/, 1)[0];
    if (/^(?:[a-z]+:)?\/\//i.test(href) || href.startsWith('data:')) continue;
    const relative = href.replace(/^\.\//, '').replace(/^\//, '');
    const source = path.resolve(root, relative);
    const rel = path.relative(root, source);
    if (!isSafeRelative(rel) || !(await exists(source))) continue;
    await fs.mkdir(path.dirname(path.join(output, rel)), { recursive: true });
    await fs.copyFile(source, path.join(output, rel));
  }
}

const required = ['index.html', 'sw.js', 'manifest.webmanifest', 'js/app.js', 'data/pyq/manifest.js'];
for (const file of required) {
  if (!(await exists(path.join(output, file)))) {
    throw new Error('Static build is missing required frontend file: ' + file);
  }
}

console.log('VAANI static build created at dist/ with allowlisted frontend files only.');
