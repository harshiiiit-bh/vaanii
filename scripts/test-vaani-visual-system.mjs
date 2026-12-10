import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
const css = readFileSync(path.join(repoRoot, 'vaani-visual-system.css'), 'utf8');
const app = readFileSync(path.join(repoRoot, 'js', 'app.js'), 'utf8');

assert.match(html, /<link\b[^>]*href=["']vaani-visual-system\.css\?v=20261210-dashboard1["'][^>]*>/i);
assert.ok(html.indexOf('vaani-visual-system.css?v=20261210-dashboard1') > html.indexOf('vaani-dynamic.css?v=20261030-dynamic1'), 'visual system stylesheet must load after the existing stylesheet stack');

for (const token of ['--vaani-canvas', '--vaani-surface', '--vaani-ink', '--vaani-muted', '--vaani-brass', '--vaani-line', '--vaani-radius-card']) {
  assert.match(css, new RegExp(`${token}\\s*:`), `missing canonical token ${token}`);
}

function tokenHex(blockSelector, token) {
  const block = css.match(new RegExp(`${blockSelector}\\s*\\{([^}]+)\\}`));
  assert.ok(block, `missing token block ${blockSelector}`);
  const match = block[1].match(new RegExp(`${token}\\s*:\\s*(#[0-9a-f]{6})`, 'i'));
  assert.ok(match, `missing direct hex value for ${token} in ${blockSelector}`);
  return match[1];
}

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255).map(value =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

const lightCanvas = tokenHex(':root', '--vaani-canvas');
const lightInk = tokenHex(':root', '--vaani-ink');
const lightMuted = tokenHex(':root', '--vaani-muted');
const lightBrass = tokenHex(':root', '--vaani-brass-dark');
const darkCanvas = tokenHex('\\[data-theme="dark"\\]', '--vaani-canvas');
const darkInk = tokenHex('\\[data-theme="dark"\\]', '--vaani-ink');
const darkMuted = tokenHex('\\[data-theme="dark"\\]', '--vaani-muted');
const darkBrass = tokenHex('\\[data-theme="dark"\\]', '--vaani-brass-light');
assert.ok(contrast(lightInk, lightCanvas) >= 7, 'light ink must meet enhanced text contrast');
assert.ok(contrast(lightMuted, lightCanvas) >= 4.5, 'light muted text must meet WCAG AA contrast');
assert.ok(contrast(lightBrass, '#ffffff') >= 4.5, 'light brass action text must meet WCAG AA contrast');
assert.ok(contrast(darkInk, darkCanvas) >= 7, 'dark ink must meet enhanced text contrast');
assert.ok(contrast(darkMuted, darkCanvas) >= 4.5, 'dark muted text must meet WCAG AA contrast');
assert.ok(contrast(darkBrass, darkCanvas) >= 4.5, 'dark brass accents must remain readable');

assert.match(css, /\[data-theme=["']dark["']\]/, 'dark theme overrides must remain explicit');
assert.match(css, /#view-dashboard\s*\{[^}]*--bg:\s*var\(--vaani-canvas\)/s, 'dashboard should follow the active light/dark canvas tokens');
assert.match(css, /@media\s*\([^)]*(?:max-width\s*:\s*3[2-9]\dpx|min-width\s*:\s*320px)/i, 'include narrow mobile layout rules for 320px screens');
assert.match(css, /prefers-reduced-motion\s*:\s*reduce/i, 'motion must respect reduced-motion preferences');
assert.match(css, /@media\s*\(max-width:\s*380px\)[\s\S]*?\.top-right\s+\.streak-pill\s*\{[^}]*display:\s*flex/i, 'compact mobile header must keep streak status visible');

for (const selector of ['#vaaniMainNav', '.bottomnav', '.bottom-sheet', '#view-dashboard', '#view-grammar', '#view-vocab', '#view-books', '#view-pyq', '#view-games']) {
  assert.ok(css.includes(selector), `missing shared or priority-screen styling hook ${selector}`);
}

for (const id of ['view-dashboard', 'view-grammar', 'view-vocab', 'view-books', 'view-pyq', 'view-games', 'bottomNav', 'moreSheet', 'themeBtn']) {
  assert.match(html, new RegExp(`id=["']${id}["']`), `existing feature hook ${id} must remain in the application shell`);
}

assert.match(html, /id=["']hamburgerBtn["'][^>]*aria-controls=["']vaaniMainNav["']/, 'mobile navigation toggle must be present and linked to the main navigation');
const bottomNav = html.match(/<nav class="bottomnav"[^>]*>([\s\S]*?)<\/nav>/)?.[1] || '';
for (const route of ['dashboard', 'grammar', 'journey', 'pyq', 'games']) {
  assert.ok(bottomNav.includes(`data-view="${route}"`), `mobile primary navigation must include ${route}`);
}
assert.match(app, /const bottomNavView = name === 'journey' \? 'journey' : navView;/, 'Academy route should receive its own active mobile state');
assert.match(app, /label:'Vocabulary',action:"sheetGo\('vocab'\)"/, 'More menu should retain a direct Vocabulary route');
assert.match(app, /label:'Arena',action:"sheetGo\('games'\)"/, 'More menu should retain a direct Arena route');

console.log('VAANI visual system checks passed: final stylesheet order, canonical light/dark tokens, six priority screens, mobile and reduced-motion hooks.');
