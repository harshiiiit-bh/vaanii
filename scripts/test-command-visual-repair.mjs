import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFileSync(path.join(root, relative), 'utf8');

const html = read('index.html');
const visual = read('vaani-visual-system.css');
const clarity = read('vaani-text-clarity.css');
const redesign = read('vaani-command-redesign.css');
const drag = read('js/vaani-drag-scroll.js');
const app = read('js/app.js');
const engine = read('js/vaani-dynamic-engine.js');
const officerAsset = read('assets/officer-vaani.svg');

const cssRefs = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((match) => match[1]);
const visualIndex = cssRefs.findIndex((href) => href.startsWith('vaani-visual-system.css'));
const clarityIndex = cssRefs.findIndex((href) => href.startsWith('vaani-text-clarity.css'));
const redesignIndex = cssRefs.findIndex((href) => href.startsWith('vaani-command-redesign.css'));
assert.ok(visualIndex >= 0 && clarityIndex > visualIndex && redesignIndex > clarityIndex,
  'the focused visual layers must load after the existing visual system');

const scriptRefs = [...html.matchAll(/<script src="([^"]+)"/g)].map((match) => match[1]);
const engineIndex = scriptRefs.findIndex((src) => src.startsWith('js/vaani-dynamic-engine.js'));
const dragIndex = scriptRefs.findIndex((src) => src.startsWith('js/vaani-drag-scroll.js'));
assert.ok(engineIndex >= 0 && dragIndex > engineIndex, 'drag scrolling must load after dynamic workspace markup support');

const officerPanel = html.match(/<aside\b[^>]*class="vd-officer-panel"[^>]*>([\s\S]*?)<\/aside>/i)?.[1];
assert.ok(officerPanel, 'dashboard must contain the Officer Vaani panel');
assert.match(officerPanel, /<div class="vd-officer-heading">/i, 'Officer Vaani heading must not be a nested page header');
assert.doesNotMatch(officerPanel, /<header\b/i, 'Officer Vaani panel must not inherit sticky page-header semantics');
assert.match(officerPanel, /src="assets\/officer-vaani\.svg"/i, 'dashboard must use the commissioned local Officer Vaani artwork');
assert.doesNotMatch(officerPanel, /cdn-ai-hs\.picsart\.com/i, 'the old remote cartoon image must be removed from the dashboard Officer panel');
assert.match(officerPanel, /id="vaaniHeroDirectiveBox"/, 'the existing Officer response controls must remain mounted');
assert.match(officerAsset, /<svg\b/, 'the commissioned Officer Vaani asset must exist in the repository');
assert.match(engine, /assets\/officer-vaani\.svg/, 'dynamic Officer Vaani poses must render the local commissioned artwork');
for (const pose of ['welcome', 'teaching', 'thinking', 'motivational', 'congratulatory', 'exam', 'celebration', 'guidance']) {
  assert.match(engine, new RegExp('^\\s{4}' + pose + ': \\{', 'm'), 'existing response mode ' + pose + ' must remain available');
}

assert.match(redesign, /#view-dashboard \.vd-hero\s*\{/, 'dashboard hero redesign must be present');
assert.match(redesign, /#view-dashboard \.vd-qa-btn\s*\{/, 'dashboard quick-access redesign must be present');
assert.match(redesign, /#view-pyq \.pv-overview-hero\s*\{/, 'PYQ overview redesign must be present');
assert.match(redesign, /#view-pyq \.pv-workspace-nav\s*\{/, 'PYQ workspace navigation must be present');
assert.match(redesign, /@media \(max-width: 767px\)/, 'mobile-specific dashboard and PYQ layout rules must exist');
assert.match(redesign, /@media \(min-width: 768px\)/, 'laptop/desktop-specific horizontal navigation rules must exist');

/* The original shared palette remains authoritative; the contrast layer must
   not replace the whole app with a new global ink/muted theme. */
assert.doesNotMatch(clarity, /^:root\s*\{/m, 'text repair must not override global root color tokens');
assert.doesNotMatch(clarity, /--vaani-(?:canvas|surface|ink|heading|muted)\s*:/,
  'text repair must not redefine the site-wide color palette');
assert.match(clarity, /#view-games \.vx-briefing-hero/, 'Arena-only dark-surface text repair must remain scoped');

for (const feature of ['pvHomeHTML', 'pvExplorerHTML', 'pvTopicsHTML', 'pvModesHTML', 'pvStartSession']) {
  assert.ok(app.includes('function ' + feature + '('), 'existing PYQ application function ' + feature + ' must remain intact');
}
assert.match(html, /<div id="pvApp" class="pv-app"><\/div>/, 'PYQ must keep its original app mount point');
assert.match(drag, /addEventListener\('wheel'/, 'horizontal rails must support mouse-wheel scrolling');
assert.match(drag, /addEventListener\('pointerdown'/, 'horizontal rails must support mouse drag');
assert.match(drag, /addEventListener\('pointermove'/, 'horizontal rails must update during a drag');
assert.match(drag, /MutationObserver/, 'dynamic PYQ navigation must be detected after render');
assert.match(drag, /stopImmediatePropagation/, 'drag gestures must not trigger accidental navigation clicks');

console.log('Command visual repair checks passed: original theme preserved, commissioned Officer Vaani active, Dashboard/PYQ layouts present, and scroll rails support mouse, wheel and touch.');
