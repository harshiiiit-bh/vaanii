import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import serverModule from '../server.js';

const { app } = serverModule;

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
assert.match(library, /sessionStorage\\.setItem\\(API_KEY_SESSION_STORAGE_KEY/);
assert.doesNotMatch(library, /Store\\.set\\('anthropic_api_key'/);

const server = await new Promise(resolve => {
  const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
});
try {
  const base = 'http://127.0.0.1:' + server.address().port;
  const publicPaths = ['/', '/styles.css', '/js/app.js', '/assets/officer-vaani.svg', '/data/grammar.js'];
  for (const pathname of publicPaths) {
    const response = await fetch(base + pathname);
    assert.equal(response.status, 200, 'Public asset should remain reachable: ' + pathname);
  }
  const privatePaths = [
    '/server.js', '/server%2ejs', '/server%252ejs',
    '/package%2ejson', '/scripts%2fcheck-quality.mjs',
    '/supabase%2fconfig.toml', '/.git%2fconfig',
    '/data%2fruntime-store.json'
  ];
  for (const pathname of privatePaths) {
    const response = await fetch(base + pathname);
    assert.notEqual(response.status, 200, 'Private file must not be served: ' + pathname);
  }
  const testHeaderResponse = await fetch(base + '/api/health', {
    headers: { 'x-vaani-test-ratelimit': 'exceed' }
  });
  assert.equal(testHeaderResponse.status, 200, 'Production requests must not activate test-only rate limiting');
} finally {
  await new Promise(resolve => server.close(resolve));
}
console.log('Security boundary regression checks passed: cache isolation, no-store/auth bypass, notification link validation, and bounded dictionary requests.');
