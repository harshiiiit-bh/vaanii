import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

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
// Exercise restore and account reload with inert IDs outside the allowed format.
const stored = new Map();
const page = createContext({
  location: { hostname: 'localhost', protocol: 'http:' },
  window: { addEventListener() {}, dispatchEvent() {} },
  document: {
    addEventListener() {},
    querySelectorAll: () => [],
    getElementById: () => ({ addEventListener() {} })
  },
  localStorage: {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value)
  }
});
runInContext(library, page);
const run = source => runInContext(source, page);
run(`
  let modalHtml;
  openModal = html => { modalHtml = html; };
  closeModal = vbvToast = navigate = () => {};
  checkAndUnlockAchievements = () => [];
`);
const sourceId = 'book " & / \\';
const fixture = {
  createdAt: '2026-12-28T00:00:00.000Z',
  ongoing: [{ id: sourceId, title: 'Reading log', logs: [] }],
  upcoming: [{ id: 'legacy_book-1', title: 'Queue' }],
  completed: [{ id: 'restored-1', title: 'Completed book' }, { id: 42, title: 'Numeric ID' }],
  vocab: [
    { id: "word's ID\n", word: 'Example', sourceBookId: sourceId },
    { id: 'legacy-word', word: 'Another example', sourceBookId: 42 }
  ]
};
const snapshot = () => JSON.parse(run('JSON.stringify(DATA)'));
function checkLibrary(data) {
  const ids = [...data.ongoing, ...data.upcoming, ...data.completed, ...data.vocab].map(record => record.id);
  for (const id of ids) assert.match(id, /^[a-zA-Z0-9_-]+$/);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(data.upcoming[0].id, 'legacy_book-1');
  assert.equal(data.completed[0].id, 'restored-1');
  assert.equal(data.vocab[1].id, 'legacy-word');
  assert.equal(data.vocab[0].sourceBookId, data.ongoing[0].id);
  assert.equal(data.vocab[1].sourceBookId, data.completed[1].id);
  assert.ok(run('vocabCardHtml(DATA.vocab[0])').includes(`id="vc-${data.vocab[0].id}"`));
  assert.ok(run("boardCardHtml(DATA.ongoing[0], 'ongoing')").includes(`data-id="${data.ongoing[0].id}"`));
  run('openDeleteVocabModal(DATA.vocab[0].id)');
  assert.ok(run('modalHtml').includes(`confirmDeleteVocab('${data.vocab[0].id}')`));
  assert.ok(run('renderOngoingDetail(DATA.ongoing[0].id)').includes('Reading log'));
}

const key = 'vbv_veer_bhogya_account_123456';
stored.set(key, JSON.stringify({ vbv: fixture }));
assert.equal((await run("loginWithCode('123456')")).ok, true);
checkLibrary(snapshot());
page.backupFile = { text: async () => JSON.stringify(fixture) };
await run("handleImportFile({files:[backupFile], value:'backup.json'})");
assert.match(run('modalHtml'), /2 completed, 1 ongoing, 1 upcoming, 2 vocab words/);
await run('confirmImport()');
const imported = snapshot();
checkLibrary(imported);
assert.deepEqual(JSON.parse(stored.get(key)).vbv, imported);
assert.equal((await run("loginWithCode('123456')")).ok, true);
assert.deepEqual(snapshot(), imported);

const libraryUrl = read('index.html').match(/src="(js\/library\.js\?v=[^"]+)"/)?.[1];
assert.ok(libraryUrl && sw.includes(`'./${libraryUrl}'`), 'Precache the same library script the page loads');
console.log('Security boundary regression checks passed, including restored library IDs and account reload.');
