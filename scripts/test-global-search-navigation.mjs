import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(path.join(repoRoot, 'js', 'app.js'), 'utf8');
const html = readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
const css = readFileSync(path.join(repoRoot, 'vaani-visual-system.css'), 'utf8');
const search = app.match(/function renderGlobalSearch\(\)\s*\{([\s\S]*?)\n\}/)?.[1];
assert.ok(search, 'global search renderer must remain present');
const activation = app.match(/function activateGlobalSearchResult\(kind,id\)\s*\{([\s\S]*?)\n\}/)?.[1];
const itemBuilder = app.match(/function globalSearchItem\(kind,id,title,description\)\s*\{([\s\S]*?)\n\}/)?.[1];
assert.ok(activation, 'global search result activation must remain present');
assert.ok(itemBuilder, 'global search result builder must remain present');

assert.match(itemBuilder, /<button\b[^>]*type="button"/i, 'search results must be keyboard-operable buttons');
assert.match(itemBuilder, /data-search-kind=/, 'search results must expose their kind to delegated activation');
assert.match(itemBuilder, /data-search-id=/, 'search results must expose their actual resource ID');
assert.doesNotMatch(search, /onclick=/i, 'search results must not rely on inline click handlers');
assert.match(activation, /openPractice\(item\)/, 'practice results must open the matching practice set');
assert.match(activation, /openReading\(item\)/, 'reading results must open the matching comprehension passage');
assert.match(activation, /closeGlobalSearch\(\)/, 'result activation must return focus when closing search');
assert.match(app, /globalSearchResults\.addEventListener\('click'/, 'keyboard and pointer activation must share a delegated result handler');
assert.match(search, /globalSearchItem\('practice'/, 'practice search rows must identify their real practice resource');
assert.match(search, /globalSearchItem\('reading'/, 'reading search rows must identify their real reading resource');
assert.match(css, /\.gsearch-item\s*\{[^}]*font:\s*inherit/s, 'button search rows must retain the established search typography');
assert.match(css, /\.gsearch-item:focus-visible\s*\{[^}]*outline/s, 'keyboard focus must remain visible on search rows');

const viewNames = new Set([...html.matchAll(/id=["']view-([^"']+)["']/g)].map(match => match[1]));
for (const [, route] of app.matchAll(/switchView\(\s*['"]([^'"]+)['"]/g)) {
  if (!route.startsWith('${')) assert.ok(viewNames.has(route), `navigation must target an existing view; missing view-${route}`);
}
for (const [, route] of app.matchAll(/lastListView\s*=\s*['"]([^'"]+)['"]/g)) {
  assert.ok(viewNames.has(route), `topic back navigation must target an existing view; missing view-${route}`);
}

console.log('Global search navigation checks passed: semantic buttons and real practice and reading destinations.');
