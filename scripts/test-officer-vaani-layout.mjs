import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
const engine = readFileSync(path.join(repoRoot, 'js', 'vaani-dynamic-engine.js'), 'utf8');
const visualCss = readFileSync(path.join(repoRoot, 'vaani-visual-system.css'), 'utf8');
const dashboardCss = readFileSync(path.join(repoRoot, 'vaani-dashboard.css'), 'utf8');
const mobileDeepCss = readFileSync(path.join(repoRoot, 'vaani-mobile-deep.css'), 'utf8');
const mobileV3Css = readFileSync(path.join(repoRoot, 'vaani-mobile-redesign-v3.css'), 'utf8');

const officerPanel = html.match(/<aside\b[^>]*class="vd-officer-panel"[^>]*>([\s\S]*?)<\/aside>/i)?.[1];
assert.ok(officerPanel, 'dashboard must provide a dedicated Officer Vaani layout container');
assert.match(officerPanel, /<h2[^>]*>Officer Vaani<\/h2>/i, 'Officer Vaani must be the component heading');
assert.match(officerPanel, /Your Training Officer/i, 'the heading must include its short subtitle');
assert.match(officerPanel, /<div class="vd-officer-heading">/i, 'Officer Vaani heading must not use the global sticky header element');
assert.doesNotMatch(officerPanel, /<header\\b/i, 'Officer panel must not nest a global page header');
assert.match(officerPanel, /src="assets\\/officer-vaani\\.svg"/i, 'dashboard must use the local commissioned Officer Vaani artwork');
assert.doesNotMatch(officerPanel, /cdn-ai-hs\\.picsart\\.com/i, 'the old remote cartoon artwork must not remain in the Officer panel');
assert.match(officerPanel, /class="vd-officer-stage"/, 'the artwork must remain inside its dedicated stage');
assert.match(officerPanel, /class="vd-officer-image"[^>]*object-fit|class="vd-officer-image"/, 'the original artwork element must remain available');
assert.match(officerPanel, /id="vaaniHeroDirectiveBox"/, 'dynamic message and response modes must mount in the Officer panel');

const poseKeys = [...engine.matchAll(/^\s{4}([a-z]+):\s*\{/gm)].map(match => match[1]);
const poseDefinitionStart = engine.indexOf('const OFFICER_POSES = {');
const poseDefinitionEnd = engine.indexOf('const LEGACY_POSE_MAP', poseDefinitionStart);
const poseDefinitions = engine.slice(poseDefinitionStart, poseDefinitionEnd);
assert.match(engine, /assets\\/officer-vaani\\.svg/, 'all Officer Vaani pose renders must reuse the commissioned local artwork');
for (const pose of ['welcome', 'teaching', 'thinking', 'motivational', 'congratulatory', 'exam', 'celebration', 'guidance']) {
  assert.ok(poseKeys.includes(pose), `existing ${pose} response mode must remain defined`);
}
for (const label of ['Welcome', 'Teaching', 'Thinking', 'Motivational', 'Congrats', 'Exam Mode', 'Celebration', 'Guidance']) {
  assert.ok(poseDefinitions.includes(`label: '${label}'`), `the ${label} response option must remain visible`);
}
const mountStart = engine.indexOf('mountHeroStage() {');
const mountEnd = engine.indexOf('\n    mountDockOverlay()', mountStart);
const mountCode = engine.slice(mountStart, mountEnd);
assert.match(mountCode, /vaaniHeroDirectiveBox/, 'the response panel must keep its dynamic mount');
assert.match(mountCode, /data-vaani-pose-btn/, 'all mode buttons must remain connected to pose selection');
assert.match(mountCode, /aria-pressed=/, 'selected mode state must remain accessible');
assert.doesNotMatch(mountCode, /POSE:/i, 'technical pose labels must not be visible to users');
const setPoseStart = engine.indexOf('setPose(poseInput) {');
const setPoseEnd = engine.indexOf('\n    mountHeroStage()', setPoseStart);
const setPoseCode = engine.slice(setPoseStart, setPoseEnd);
assert.match(setPoseCode, /vaaniHeroDirectiveTitle/, 'changing a mode must update its personalized message heading');
assert.match(setPoseCode, /vaaniHeroDirectiveText/, 'changing a mode must update its personalized message');
assert.match(setPoseCode, /setAttribute\('aria-pressed'/, 'changing a mode must update the accessible selected state');

assert.match(visualCss, /\.vd-officer-panel\s*\{[^}]*display:\s*grid/s, 'Officer panel must use a constrained layout container');
assert.match(visualCss, /\.vd-officer-panel-body\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*[^)]+\)\s+minmax\(0,\s*[^)]+\)/s, 'desktop panel must balance character and message side by side');
assert.match(visualCss, /\.vd-officer-stage\s*\{[^}]*position:\s*relative/s, 'illustration stage must remain inside normal layout flow');
assert.match(visualCss, /\.vd-officer-image\s*\{[^}]*object-fit:\s*contain/s, 'artwork must preserve its proportions');
assert.match(visualCss, /\.vaani-pose-switcher\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s, 'mobile response modes must use a two-column grid');
assert.match(visualCss, /\.vd-officer-panel[^}]*min-width:\s*0/s, 'panel content must be allowed to shrink without horizontal overflow');
assert.doesNotMatch(dashboardCss + mobileDeepCss + mobileV3Css, /#view-dashboard\s+\.vd-officer-stage\s*\{[^}]*position:\s*absolute\s*!important/s, 'legacy mobile overrides must not pull the illustration out of the component');

console.log('Officer Vaani layout checks passed: dedicated hierarchy, original image, eight response modes, contained artwork and mobile control grid.');
