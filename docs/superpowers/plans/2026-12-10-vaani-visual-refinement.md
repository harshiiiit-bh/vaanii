# VAANI Visual Refinement Implementation Plan

> **Execution:** Native, in the current session. Tasks are ordered; no parallel edits.

**Goal:** Audit the existing VAANI routes and controls, then refine shared and priority-screen visual hierarchy under the approved Officer's Study design without changing feature or data contracts.

**Architecture:** Keep the classic HTML/CSS/JavaScript architecture. Add one final, scoped stylesheet after the current stylesheet stack so it can harmonize existing views without rewriting their source, and add a dependency-free regression check. Change existing interaction code only for a confirmed functional defect.

**Tech Stack:** Static HTML, CSS custom properties, classic browser JavaScript, existing Node test scripts.

**Spec:** `docs/superpowers/specs/2026-12-10-vaani-visual-refinement-design.md`

## Global Constraints

- Preserve all pre-existing staged and unstaged work and all existing modules, data, routes, storage keys and integrations.
- Keep `State.theme` light/dark and existing focus/display modes wherever they are already supported.
- Support 320 px and wider; preserve all controls and information in responsive layouts.
- Do not add dependencies, use destructive Git commands, commit, push, deploy or change production data/policies.
- Do not claim Superdesign canvas or mockups; the CLI preflight failed because `npx` is unavailable.

## Review Focus

1. Dashboard's scoped colors must follow its current supported global light/dark behavior without changing dashboard data or actions.
2. Grammar's special color treatment must remain readable and preserve the theme behavior supported by that screen.
3. At 320 px, the existing bottom navigation and More sheet must remain usable and expose the same destinations and utilities.
4. PYQ and Arena tables/summaries must retain every field and avoid page-level horizontal overflow.
5. Gated account flows and external services must not be described as browser-verified when the environment cannot exercise them.

## File Structure

- Create `vaani-visual-system.css` for canonical semantic tokens, shared shell/control styling, theme variants and priority screen layout refinements.
- Modify `index.html` only to load the new stylesheet after the existing CSS files.
- Create `scripts/test-vaani-visual-system.mjs` for dependency-free checks of stylesheet linkage, token/theme definitions, responsive/reduced-motion rules and priority view hooks.
- Modify `package.json` to expose the focused test script, and add it to the existing quality workflow if the current script/workflow structure supports a safe, narrow addition.
- Modify additional feature files only when a confirmed audit defect cannot be corrected safely in the shared layer; record each such change and regression check.

## Task 1: Capture baseline and add a visual-system regression check

**Files:** Create `scripts/test-vaani-visual-system.mjs`; inspect but do not rewrite the current source files.

- [ ] Write assertions for the final stylesheet link, required semantic tokens, explicit light/dark token sets, reduced-motion support, a narrow mobile breakpoint, and hooks for the Dashboard, Grammar, Vocabulary, Book Reading, PYQ, Arena and shared navigation.
- [ ] Run the new test and confirm the expected failure is the missing stylesheet/link, not a test harness error.
- [ ] Record the current branch and tracked/untracked changes using available Git tooling; where Git is unavailable, record the limitation and use read-only comparison without altering repository state.

**Verification:** Run `scripts/test-vaani-visual-system.mjs` and inspect its assertion output.

## Task 2: Add semantic theme tokens and shared shell/control layer

**Files:** Create `vaani-visual-system.css`; add its link after the existing stylesheets in `index.html`.

- [ ] Define canonical paper, surface, ink, muted text, brass, semantic status, border, radius, spacing and shadow variables using existing palette values.
- [ ] Define corresponding dark-theme values only for the existing global dark theme; retain current focus/display modes.
- [ ] Harmonize the desktop main navigation, account/status utilities, mobile bottom navigation, More sheet, search overlay, cards, buttons, form controls, chips, tabs, dialogs and visible keyboard focus.
- [ ] Use shared tokens for controls and states. Avoid blanket selectors that can override module behavior or disabled/error semantics.
- [ ] Run the visual-system test and the existing quality/style checks available in the environment.

**Verification:** The focused test passes; existing route/view IDs and theme controls remain present.

## Task 3: Refine the six priority screen hierarchies responsively

**Files:** Extend `vaani-visual-system.css`; change a screen's HTML/CSS only if its current structure cannot meet the approved hierarchy without losing behavior.

- [ ] Dashboard: greeting/date and quick access; progress metrics; review/goal and continue/recommend actions; roadmap; activity/skill/word/mission panels. Stack panels on mobile and preserve every widget.
- [ ] Grammar: title/context and stats; companion entry; progress summary; staged topic tree and lesson states; adjacent practice/revision; preserve IDs and navigation.
- [ ] Vocabulary: title/orientation and book-register link; 90-day track; search/filters; readable word results; preserve detail, quiz, capture and revision actions.
- [ ] Book Reading: retain scoped identity; keep companion and module navigation; group library, active reading/progress, timer/log, highlights, capture, practice and history; stack without losing tools.
- [ ] PYQ: make exam/source/paper context clear; keep search/topic filters, provenance and counts; distinguish question/timer/answers from results/explanations/review; retain all source data.
- [ ] Arena: distinguish modes and create/join; organize setup and deployment summary; emphasize question/timer while playing; group result/review/standings; preserve local and shared flows.
- [ ] At 320 px and above, stack cards/forms, retain full-width touch controls and safe-area spacing, and locally contain genuine wide tables instead of allowing page overflow.
- [ ] Run the focused regression check and inspect desktop, tablet and narrow mobile layouts where browser access permits.

**Verification:** All priority hooks remain; the focused test passes; browser viewport inspection records each route actually opened and any gating limitation.

## Task 4: Audit remaining views and repair confirmed defects

**Files:** Existing HTML, CSS, JavaScript and tests, scoped to a verified defect.

- [ ] Walk the remaining views and generated routes, check links/forms/handlers against their intended destination and state owner, and record verified versus unverified journeys.
- [ ] Reuse and run existing grammar, PYQ, vocabulary, Arena, notification, security-boundary, auth/session and exam-route checks.
- [ ] For each confirmed repair, add or extend the smallest regression check first; run it to demonstrate the failing behavior before fixing it where the current tooling permits.
- [ ] Make only the minimal compatible fix; rerun its check and the relevant existing suite.

**Verification:** Report actual test results and separate pre-existing failures, environment blocks and unverified flows.

## Task 5: Final review and safeguards

- [ ] Recheck the exact modified/untracked file list against the recorded baseline; ensure no pre-existing work was removed or overwritten.
- [ ] Run the focused visual test, relevant existing tests, lint/quality/build commands and responsive/browser checks that the environment supports.
- [ ] Inspect the final diff and ensure no secrets, commit or push were introduced.
- [ ] Report the route/module inventory, repairs, design system, responsive/theme behavior, files changed, test results and remaining limitations.

**Verification:** Each completion claim cites a command or observed route result; blocked checks are explicitly labeled.
