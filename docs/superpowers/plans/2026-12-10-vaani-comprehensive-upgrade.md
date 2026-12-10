# VAANI Comprehensive Upgrade Implementation Plan

> **For agentic workers:** Execute this plan task by task in the current chat after approval. Use checkbox steps. Do not commit or push.

**Goal:** Stabilize and improve VAANI across its learning modules, PYQ/Arena, responsive visual system, security and release readiness while preserving existing routes, data, user state and integrations.

**Architecture:** Keep the current HTML/CSS/JavaScript single-page frontend, Express server and Supabase/Cloudflare integrations. Improve existing modules in place, share business logic, and use adaptive presentation for mobile/tablet/desktop rather than a second application. Do not replace functioning services or migrate frameworks.

**Tech Stack:** HTML, CSS, browser JavaScript, Node.js/Express, Supabase SQL/Edge Functions, Cloudflare worker and existing MJS tests.

**Spec:** docs/audit/VAANI-MASTER-INVENTORY.md; the previously approved Officer’s Study visual brief; attached QA, release, feature, transformation, engineering and PYQ/Arena briefs.

## Global Constraints

- Preserve every pre-existing user change, including the three asset files that differ from the Git index and the new inventory report.
- Preserve existing routes, learning records, account data, integrations, dark/light theme behavior and working features.
- Keep the Officer’s Study identity: parchment, navy ink and restrained brass accents; retain module-specific palettes.
- Do not add dependencies unless a verified requirement cannot be met with the existing stack.
- Do not make destructive data/schema changes or modify production data.
- Do not commit, push, merge or deploy.
- Never copy secret values into reports, source, logs or browser responses.
- Verify changes with existing tests; report checks that cannot run instead of substituting success claims.

## Approaches

- **Chosen — focused improvements in the existing architecture.** Keep shared data and behavior in current modules; scope presentation by view. This minimizes compatibility risk and preserves integrations.
- **Rejected — framework migration or a parallel mobile application.** Neither is required by the inventory; both would duplicate behavior and increase regression risk.
- **Rejected — broad data/schema replacement.** Existing question, account and progress records require continuity; change only a verified defect with a safe migration path.

## Review Focus

1. Missing or unknown PYQ metadata must remain filterable without fabricated categories; cover empty and partial metadata in PYQ tests.
2. Corrupt or absent local account state must fall back safely without crossing account boundaries; cover account isolation and recovery.
3. Duplicate/retried Arena submissions and reloads must not create inconsistent scores or reset the timer; cover submission, snapshot recovery and scoring.
4. At 320px, long labels and dark-theme surfaces must not overlap, clip or cause horizontal scrolling; verify in a browser across the target viewport set.
5. A failed notification source must leave unrelated modules usable and expose accurate partial/failure state; cover feed normalization and worker behavior without production writes.

## Task 1: Establish a safe verification baseline

**Files:** Read-only Git metadata, package.json, scripts and configuration. No source edits in this task.

- [ ] Record branch, remote, local HEAD, index/worktree differences and every pre-existing changed/untracked path before edits.
- [ ] Confirm available Node, npm, browser and test commands without installing packages.
- [ ] Run existing package checks where executables are available; record baseline failures separately.
- [ ] Treat all existing differences as user-owned. Never reset, restore, clean, checkout or overwrite them.

**Verification:** Git status or a documented equivalent; baseline outputs recorded. If a tool remains unavailable, preserve that limitation in the final report.

## Task 2: Security and backend reliability

**Files:** server.js, server-auth.js, backend tests, supabase/functions/** and existing migrations only when a confirmed issue requires a change.

- [ ] Map authentication, authorization, account ownership, validation, CORS, cookies/sessions, logs and error responses to the inventory.
- [ ] Reproduce and fix confirmed weaknesses; preserve the existing account model and public client configuration.
- [ ] Verify RPC grants, RLS predicates and server-side Arena validation against local SQL; do not change production data.
- [ ] Add focused regression assertions in existing MJS tests for each fix.
- [ ] Run test-api-sessions.mjs, test-backend-master.mjs, test-infrastructure-master.mjs, test-security-boundaries.mjs and relevant account smoke scripts.

**Verification:** Record actual results. Live database assertions remain unverified unless an isolated test project is available.

## Task 3: PYQ and Arena integrity

**Files:** data/pyq/manifest.js, data/pyq/*.js only for verified metadata defects; js/vaani-pyq-taxonomy.js; js/vaani-arena.js; existing Arena Supabase functions/migrations only when required.

- [ ] Preserve question wording, answers, IDs and paper collections; distinguish official answers from explanations and unknown metadata.
- [ ] Verify search/filter combinations, question retrieval, bookmarking, attempts and answer review using existing record formats.
- [ ] Verify Arena configuration, seeded/frozen question sets, timer/recovery, same/shuffled question behavior, submission, scoring and leaderboard filtering.
- [ ] Prevent duplicate submissions and unauthorized record access only where a defect is reproduced.
- [ ] Add narrow regression coverage to existing PYQ/Arena tests; retain all current features and adapters.
- [ ] Run test-pyq-bank.mjs, test-arena-leaderboard.mjs, test-exam-detail.mjs and related backend tests.

**Verification:** Record tested paper IDs, question counts, Arena paths and outputs; static tests do not establish live RPC behavior.

## Task 4: Responsive visual system and navigation

**Files:** index.html, styles.css, styles-vbv.css, module CSS files, vaani-visual-system.css, js/app.js, mobile redesign scripts and module controllers where needed.

- [ ] Build from the approved Officer’s Study direction and preserve supported light/dark theme behavior.
- [ ] Define hierarchy for Dashboard, Grammar, Vocabulary, Book Reading, PYQ, Arena, Profile and supporting views without removing capabilities.
- [ ] Keep mobile and desktop presentations purpose-built while sharing the existing application/data logic.
- [ ] Repair verified overflow, collision, clipping, navigation, form, table, control and fixed-bottom-navigation issues at 320px and larger.
- [ ] Consolidate only CSS rules proven redundant or unused; preserve module-specific identity and controls.
- [ ] Verify keyboard focus, touch targets, labels, contrast and reduced-motion behavior.
- [ ] Run test-vaani-visual-system.mjs, test-officer-vaani-layout.mjs and test-global-search-navigation.mjs; inspect 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1366, 1440 and 1920px where browser tooling exists.

**Verification:** Record actual viewport/browser results and console/network findings. Static CSS checks are not visual browser verification.

## Task 5: Feature, loading-state, accessibility and performance refinement

**Files:** Only module controllers/data adapters and existing tests implicated by reproduced issues, including grammar, vocabulary, reading, notifications, profile and search.

- [ ] Exercise real buttons, forms, tabs, filters, dialogs, saved data and navigation destinations across primary modules.
- [ ] Fix confirmed dead actions, duplicate submissions, stale async updates, missing cleanup, misleading loading/error states and accessibility defects.
- [ ] Keep user data and notification snapshots intact when an optional integration fails.
- [ ] Measure performance before optimization; avoid speculative rewrites or new packages.
- [ ] Extend existing tests only for repaired behavior.

**Verification:** Run narrow module tests and affected account, notification and navigation regressions; report browser-only checks separately.

## Task 6: Final QA and release readiness

**Files:** Only verified implementation files, tests and documentation whose instructions are proven inaccurate. No deployment or production database writes.

- [ ] Repeat critical account, grammar, vocabulary, reading, PYQ, Arena, leaderboard and notification journeys.
- [ ] Run package test/build/lint scripts, security checks and dependency checks where the environment permits.
- [ ] Review modified/untracked files against the initial baseline; ensure existing asset differences and the inventory report remain intact.
- [ ] Report remaining risks, unavailable checks and pre-existing failures separately.
- [ ] Present release readiness and a proposed commit/deployment procedure, but stop before commit, push or deployment.

**Verification:** Every pass/fail/not-run item includes the command or method and actual result.

## Scope limitations to resolve during execution

- The shell currently has no node/npm/git command and no browser surface for local visual checks. Do not install a replacement toolchain without verified need; use an available authorized runtime or report blocked validation.
- Git index parsing found three tracked worktree differences: assets/indian-flag-backdrop.svg, assets/officer-vaani.svg and assets/vaani-icon.svg; the inventory is untracked. Whether the index differs from HEAD is not yet established; classify that before edits.
- The notification snapshot reports partial collection (21 successful, 30 failed of 51). Do not imply current external feed health from this snapshot.