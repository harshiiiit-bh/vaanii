import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext, runInNewContext } from 'node:vm';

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


{
const readingModal = { innerHTML: '' };
const readingCounts = { textContent: '' };
const readingLayer = { classList: { add() {}, remove() {} }, addEventListener() {} };
const readingStorage = new Map();
const readingContext = createContext({
  location: { hostname: 'localhost', protocol: 'http:' },
  document: {
    getElementById: id => id === 'modal-content' ? readingModal :
      id === 'modal-layer' ? readingLayer : id === 'vbv-import-counts' ? readingCounts : readingModal,
    querySelectorAll: () => [], addEventListener() {}
  },
  window: { addEventListener() {} },
  localStorage: { getItem: key => readingStorage.get(key) ?? null, setItem: (key, value) => readingStorage.set(key, value) }
});
runInContext(library, readingContext, { filename: 'js/library.js' });
const evaluate = code => runInContext(code, readingContext);
evaluate('saveData = async () => persistCombinedAccount(); navigate = () => {}; vbvToast = () => {};');

const marker = '<reading-fixture data-value="example">';
const record = {
  ongoing: [
    { id: 'ongoing-1', title: 'Current & Next', totalPages: '320',
      logs: [{ date: '2026-01-03', pages: '12', minutes: 8.5 }, { date: '2026-01-02', pages: marker, minutes: marker }],
      notes: [{ date: '2026-01-03', text: 'A highlight' }], vocabWordIds: { length: marker } },
    { id: marker, title: 'Missing total', totalPages: marker, logs: { length: 1 } }
  ],
  completed: [{ id: 'finished-1', title: 'Finished', totalPages: marker, rating: 4 }],
  upcoming: []
};

function checkReadingViews() {
  const html = evaluate("libraryBookGridHtml('All') + renderOngoingDetail('ongoing-1')");
  assert.ok(!html.includes(marker), 'Reading renderers must not emit markup from numeric fields, counts, or IDs');
  assert.match(html, /Current &amp; Next/);
  assert.match(html, /12p \/ 320p/);
  assert.match(html, /<td>12<\/td><td>8\.5<\/td>/);
  assert.match(html, /<td>0<\/td><td>0<\/td>/);
  assert.match(html, /<div class="num">0<\/div><div class="lbl">Words Captured/);
  assert.match(html, /A highlight/);
  evaluate("openSetTotalPagesModal('ongoing-1')");
  assert.match(readingModal.innerHTML, /id="total-pages-input" min="1" value="320"/);
  evaluate("openEditCompletedModal('finished-1')");
  assert.match(readingModal.innerHTML, /id="edit-total-pages" min="1" value=""/);
  assert.ok(!readingModal.innerHTML.includes(marker));
}

readingContext.input = { files: [{ text: async () => JSON.stringify(record) }] };
await evaluate('handleImportFile(input)');
assert.equal(readingCounts.textContent, '1 completed, 2 ongoing, 0 upcoming, 0 vocab words.');
assert.ok(!readingModal.innerHTML.includes(marker), 'The preview must not render untrusted values.');
await evaluate('createNewAccount()');
await evaluate('confirmImport()');
checkReadingViews();

readingStorage.set('vbv_veer_bhogya_account_123456', JSON.stringify({ vbv: record }));
assert.equal((await evaluate("loginWithCode('123456')")).ok, true);
checkReadingViews();
console.log('Reading boundary regression checks passed: backup preview, import, account load, reading views, and edit inputs.');
}


{
// Exercise restore and account reload with inert IDs outside the allowed format.
const idTestStored = new Map();
const idTestPreviewCounts = { textContent: '' };
const page = createContext({
  location: { hostname: 'localhost', protocol: 'http:' },
  window: { addEventListener() {}, dispatchEvent() {} },
  document: {
    addEventListener() {},
    querySelectorAll: () => [],
    getElementById: id => id === 'vbv-import-counts' ? idTestPreviewCounts : ({ addEventListener() {} })
  },
  localStorage: {
    getItem: key => idTestStored.get(key) ?? null,
    setItem: (key, value) => idTestStored.set(key, value)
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
idTestStored.set(key, JSON.stringify({ vbv: fixture }));
assert.equal((await run("loginWithCode('123456')")).ok, true);
checkLibrary(snapshot());
page.backupFile = { text: async () => JSON.stringify(fixture) };
await run("handleImportFile({files:[backupFile], value:'backup.json'})");
assert.equal(idTestPreviewCounts.textContent, '2 completed, 1 ongoing, 1 upcoming, 2 vocab words.');
await run('confirmImport()');
const imported = snapshot();
checkLibrary(imported);
assert.deepEqual(JSON.parse(idTestStored.get(key)).vbv, imported);
assert.equal((await run("loginWithCode('123456')")).ok, true);
assert.deepEqual(snapshot(), imported);

const libraryUrl = read('index.html').match(/src="(js\/library\.js\?v=[^"]+)"/)?.[1];
assert.ok(libraryUrl && sw.includes(`'./${libraryUrl}'`), 'Precache the same library script the page loads');
console.log('Security boundary regression checks passed, including restored library IDs and account reload.');
}
