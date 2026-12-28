import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const sw = read('sw.js');
const legacyNotifications = read('js/notifications.js');
const notifications = read('js/vaani-notifications.js');
const library = read('js/library.js');

assert.match(sw, /const CACHE_PREFIX = 'vaani-shell-'/);
assert.match(sw, /key\.startsWith\(CACHE_PREFIX\) && key !== CACHE/);
assert.doesNotMatch(sw, /keys\.filter\(k\s*=>\s*k\s*!==\s*CACHE\)/);
assert.match(sw, /request\.cache === 'no-store'/);
assert.match(sw, /request\.headers\.has\('authorization'\)/);
assert.match(sw, /scopePath/);

assert.match(legacyNotifications, /const safeUrl\s*=\s*value\s*=>/);
assert.match(legacyNotifications, /const url=safeUrl\(item&&item\.url\)/);
assert.match(legacyNotifications, /url\?'<a class="nh-card-link" href="'\+esc\(url\)/);
assert.doesNotMatch(legacyNotifications, /href="'\s*\+\s*esc\(item\.url\)/);

assert.match(notifications, /const url = new URL\(raw\)/);
assert.match(notifications, /!url\.username && !url\.password/);
assert.match(library, /function optionalRequestTimeout\(ms\)/);
assert.match(library, /if\(INSIDE_CLAUDE\)/);
assert.ok((library.match(/signal: optionalRequestTimeout\(8000\)/g) || []).length >= 5,
  'All optional online lookups should have bounded requests');
const modal = { innerHTML: '' };
const counts = { textContent: '' };
const toasts = [];
let previews = 0;
const context = {
  location: { hostname: '', protocol: 'https:' },
  window: { addEventListener() {} },
  document: {
    addEventListener() {},
    querySelectorAll: () => [],
    getElementById(id) {
      if (id === 'modal-content') return modal;
      if (id === 'vbv-import-counts') return counts;
      if (id === 'modal-layer') {
        return { addEventListener() {}, classList: { add() { previews++; } } };
      }
      return null;
    },
  },
  toast: message => toasts.push(message),
};
runInNewContext(library, context, { filename: 'js/library.js' });

const preview = backup => context.handleImportFile({
  files: [{ text: async () => JSON.stringify(backup) }],
});

for (const collection of ['completed', 'ongoing', 'upcoming', 'vocab']) {
  const other = collection === 'completed' ? 'ongoing' : 'completed';
  await preview({ [other]: [], [collection]: { length: 'not a count' } });
}
await preview({ goal: { monthlyBooks: 2 } });
assert.equal(previews, 0, 'Invalid collections must not open a preview');
assert.equal(modal.innerHTML, '');
assert.equal(toasts.length, 5);

await preview({ completed: [{}], vocab: [{}, {}] });
assert.equal(previews, 1, 'Partial backups with valid collections should still open');
assert.equal(counts.textContent, '1 completed, 0 ongoing, 0 upcoming, 2 vocab words.');
assert.ok(!modal.innerHTML.includes(counts.textContent), 'Preview counts must be written as text');

console.log('Security boundary regression checks passed: cache isolation, no-store/auth bypass, notification link validation, bounded dictionary requests, and backup preview validation.');
