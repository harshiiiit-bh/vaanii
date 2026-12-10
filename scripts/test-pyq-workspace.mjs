import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(path.join(root, 'js/app.js'), 'utf8');
const styles = readFileSync(path.join(root, 'vaani-visual-system.css'), 'utf8');

for (const screen of ['explorer', 'topics', 'modes']) {
  assert.match(app, new RegExp("PV\\.screen===['\"]" + screen + "['\"]"), screen + ' must have its own Practice view');
}
assert.match(app, /function pvInternalNavHTML\(\)/);
assert.match(app, /returnScreen:opts\.returnScreen\|\|'home'/);
assert.match(app, /function pvTopicsHTML\(\)/);
assert.match(app, /function pvModesHTML\(\)/);
assert.match(app, /Practice group →/, 'group-level practice must remain available');
assert.match(app, /function pvRestoreExplorerFilters\(\)/);
assert.match(app, /function pvSaveExplorerFilters\(\)/);
assert.match(app, /querySelectorAll\('\.pv-topic-card,\.pv-topic-row'\)/);
assert.match(app, /groupCards\.filter\(card=>!card\.hidden\)\.length/);
assert.match(styles, /\.pv-workspace-nav/);
assert.match(styles, /env\(safe-area-inset-bottom/);
assert.match(styles, /pv-explorer-filters\[open\][\s\S]*position:fixed/);
assert.match(styles, /@media\(max-width:360px\)/);

const filterStart = app.indexOf('function pvExplorerQuestions(){');
const filterEnd = app.indexOf('\nfunction pvExplorerHTML(){', filterStart);
assert.ok(filterStart >= 0 && filterEnd > filterStart, 'Explorer filter function must be available');
const sandbox = {
  PYQ_ALL: [
    { _id: 'nda-2024-I-1', _exam: 'NDA', y: 2024, sec: 'Synonyms', q: 'Select a similar word', o: ['bright', 'dull'], exp: 'Meaning context' },
    { _id: 'cds-2024-I-1', _exam: 'CDS', y: 2024, sec: 'Synonyms', q: 'Find a matching word', o: ['clear', 'dark'], exp: 'Context' },
    { _id: 'nda-2023-II-2', _exam: 'NDA', y: 2023, sec: 'Antonyms', q: 'Choose the opposite', o: ['cold', 'warm'], exp: 'Opposite meaning' },
    { _id: 'afcat-2024-I-3', _exam: 'AFCAT', y: 2024, sec: 'Synonyms', q: 'Identify a synonym', o: ['quick', 'slow'], exp: 'Similar meaning' },
  ],
  PV: { explorerFilters: { exam: '', year: '', topic: '', status: '', query: '' } },
  ensurePyqStats: () => ({ attempts: { 'nda-2024-I-1': true, 'cds-2024-I-1': false } }),
  isBookmarked: id => id === 'pyq:nda-2023-II-2',
};
vm.createContext(sandbox);
vm.runInContext(app.slice(filterStart, filterEnd) + '\nglobalThis.filterQuestions = pvExplorerQuestions;', sandbox);

const cases = [
  [{ exam: 'NDA', year: '2024', topic: 'Synonyms', status: 'correct', query: 'bright' }, ['nda-2024-I-1']],
  [{ exam: 'CDS', year: '2024', topic: 'Synonyms', status: 'incorrect', query: 'dark' }, ['cds-2024-I-1']],
  [{ exam: 'AFCAT', year: '2024', topic: 'Synonyms', status: 'unattempted', query: 'meaning' }, ['afcat-2024-I-3']],
  [{ exam: '', year: '', topic: '', status: 'bookmarked', query: '' }, ['nda-2023-II-2']],
];
for (const [filters, expected] of cases) {
  sandbox.PV.explorerFilters = filters;
  assert.deepEqual(Array.from(sandbox.filterQuestions(), q => q._id), expected, 'combined filters should match the original question data');
}

const topicsStart = app.indexOf('function pvTopicsHTML(){');
const topicsEnd = app.indexOf('\nfunction pvExplorerQuestions(){', topicsStart);
const topicSandbox = {
  PV: { screen: 'topics' },
  pvTopics: () => ['Synonyms'],
  pvTopicStatsMap: () => ({ Synonyms: { total: 2, attempted: 1, correct: 1 } }),
  pvTopicGroups: () => [{ id: 'vocabulary', title: 'Vocabulary', desc: 'Word skills', items: [{ topic: 'Synonyms' }] }],
  pvTopicHint: () => 'Similar meanings',
  pvAccBadgeClass: () => 'strong',
  pvTopicIcon: () => '📘',
  escapeHtmlVaani: value => String(value),
};
vm.createContext(topicSandbox);
vm.runInContext(app.slice(topicsStart, topicsEnd) + '\nglobalThis.renderTopics = pvTopicsHTML;', topicSandbox);
const topicHtml = topicSandbox.renderTopics();
assert.match(topicHtml, /aria-expanded="false"/);
assert.match(topicHtml, /aria-controls="pv-topic-group-vocabulary"/);
assert.match(topicHtml, /onclick="pvLaunchTopicGroup\('vocabulary'\)"/);
assert.match(topicHtml, /onclick="pvLaunchTopic\(decodeURIComponent\(this\.dataset\.topic\)\)"/);
assert.equal((topicHtml.match(/class="pv-topic-row"/g) || []).length, 1, 'topic directory must render each skill once');

console.log('PYQ workspace checks passed: dedicated views, compact responsive hooks, return-state support and combined original-data filters.');
