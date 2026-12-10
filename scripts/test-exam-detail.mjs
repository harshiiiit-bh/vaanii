import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync('js/vaani-exam-detail.js', 'utf8');
const ids = [
  'detailTitle', 'detailType', 'detailGroup', 'detailSector', 'detailDescription',
  'detailPortal', 'detailNotice', 'detailEligibility', 'detailDates',
  'detailStatus', 'detailGroupDescription', 'detailNotes'
];
const elements = Object.fromEntries(ids.map(id => [id, {
  textContent: '',
  innerHTML: '',
  href: '#',
  style: { display: '' }
}]));
const backLink = { href: './index.html' };
let fetchCount = 0;
const document = {
  title: '',
  getElementById(id) { return elements[id] || null; },
  querySelector(selector) { return selector === '.vx-detail-back' ? backLink : null; }
};

vm.runInNewContext(source, {
  URL,
  URLSearchParams,
  document,
  location: { search: '' },
  fetch() {
    fetchCount++;
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ items: [] }) });
  }
}, { filename: 'js/vaani-exam-detail.js', timeout: 1000 });

assert.equal(elements.detailTitle.textContent, 'Pathway not found');
assert.equal(elements.detailType.textContent, 'NOT FOUND');
assert.match(elements.detailDescription.textContent, /Government Exam Desk/i);
assert.equal(elements.detailPortal.style.display, 'none');
assert.equal(elements.detailNotice.style.display, 'none');
assert.equal(backLink.href, './index.html?v=notifications');
assert.equal(document.title, 'Pathway not found | VAANI');
assert.equal(fetchCount, 0, 'an invalid route must not request live notification data');

const routeElements = Object.fromEntries(ids.map(id => [id, {
  textContent: '',
  innerHTML: '',
  href: '#',
  style: { display: '' }
}]));
const misleadingFeed = [
  {
    title: 'CDS I 2027 — Calendar Schedule',
    organization: 'UPSC',
    category: 'Defence',
    summary: 'Academy-specific eligibility must be checked in the individual notification.'
  },
  {
    title: 'NDA I 2027 Examination',
    organization: 'UPSC',
    category: 'Defence'
  }
];
const routeDocument = {
  title: '',
  getElementById(id) { return routeElements[id] || null; },
  querySelector() { return { href: './index.html' }; }
};
vm.runInNewContext(source, {
  URL,
  URLSearchParams,
  document: routeDocument,
  location: { search: '?title=National%20Defence%20Academy&sector=defence&group=Defence%20Entries' },
  fetch() {
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ items: misleadingFeed }) });
  }
}, { filename: 'js/vaani-exam-detail.js', timeout: 1000 });
await new Promise(resolve => setTimeout(resolve, 0));
assert.match(routeElements.detailStatus.innerHTML, /NDA I 2027 Examination/);
assert.doesNotMatch(routeElements.detailStatus.innerHTML, /CDS I 2027/,
  'an Academy word in another exam summary must not match NDA');

console.log('Exam detail fallback and Government Exam Desk return-route checks passed.');
