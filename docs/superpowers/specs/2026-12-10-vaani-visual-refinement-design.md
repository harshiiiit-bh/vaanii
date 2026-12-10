# VAANI Site-Wide Audit and Visual Refinement Design

## Intent

Bring the full VAANI learning workspace into a coherent, accessible and responsive product while repairing verified functional faults. The selected visual direction is the existing Officer's Study identity: warm parchment surfaces, navy ink, restrained brass accents and clear field-manual hierarchy. Preserve existing learning features, routes, account data, integrations and module-specific character.

## Current state

- `index.html` is the main application shell with 16 views: Info, Dashboard, Grammar, Grammar Journey, Grammar Topic, Comparisons, Comparison Detail, Vocabulary, Vocab90, Word Detail, Book Reading, PYQ, Arena, Leaderboard, Profile and Notifications.
- `exam.html` is a separate exam detail route. Exam detail paths are generated from the exam directory code and query parameters.
- The shell currently loads 37 CSS files and 34 JavaScript files. Styling includes the core Officer's Study tokens, later redesign and repair layers, mobile layers, and feature-specific stylesheets.
- `styles-vbv.css` scopes a cream, maroon and navy treatment to Book Reading. Keep that as a module accent rather than allowing its tokens to leak into global styles.
- The repository already contains tests for grammar, PYQs, vocabulary, Arena, notifications, auth boundaries and exam detail routing, plus a previous product-overhaul specification. Existing account data, legacy IDs and feature contracts are compatibility constraints.

## Goals

1. Audit all routes, modules, shared controls, forms, state flows, APIs and tests; record what was inspected and what could not be exercised.
2. Make the Officer's Study design language consistent across shared navigation, headings, controls, cards, forms, dialogs, feedback states and responsive layouts.
3. Keep feature-specific layouts useful and distinct while sharing semantic tokens and interaction states.
4. Fix confirmed navigation, interaction, data-flow, accessibility, responsive and reliability defects at their source.
5. Preserve user data, routes, public interfaces, feature behavior and existing uncommitted work.
6. Validate improvements with existing tests and targeted regressions, browser checks and available build/lint commands.

## Non-goals and anti-goals

- No replacement of the static application shell, account model, backend, database, or integrations.
- No removal of features or data, broad component rewrite, destructive migration, deployment, commit or push.
- No arbitrary gradients, decorative motion, placeholder data, or purely visual mock implementations.
- No claim that unavailable authenticated, external-service or viewport journeys were verified.
- No mass CSS consolidation or deletion without proving each rule and file has no consumers.

## Design approaches considered

1. **Refine Officer's Study (selected):** retain the existing paper, ink and brass palette; define one canonical token layer; align shared controls and page hierarchy; keep isolated module accents. This fits the current base stylesheet and earlier overhaul constraints while minimizing brand and compatibility risk.
2. **Extend Book Reading's palette:** apply its cream, maroon and navy identity globally. This would strengthen that module's existing character but replace the app's current global direction and require broader recoloring.
3. **Create a dark academy command center:** use the dark, cinematic treatments already present in some modules as the global direction. This would conflict with the current light theme and require a larger theme, contrast and readability redesign.

## Visual system proposal

- **Canvas and surfaces:** make the existing `--bg`/`--bg2` parchment and `--panel`/`--panel2` surfaces canonical. Keep dense reading and data areas on quiet solid surfaces.
- **Text:** use the existing dark ink and muted text tokens, with explicit readable contrast for secondary text, placeholders, disabled states and dark theme.
- **Accents:** use the existing brass/gold for emphasis and active navigation; keep green, red and blue for success, error and informational meaning. Avoid assigning decorative gradients as semantic color.
- **Type:** retain the current heading, body and monospace families where usage confirms they are needed. Establish a predictable title, section, body, metadata and numeric scale without adding font dependencies.
- **Shape and spacing:** standardize around the existing fluid spacing scale, touch target and rounded surface tokens; use borders and restrained shadows to separate elevation.
- **Components and states:** normalize buttons, icon buttons, inputs, selects, search, chips, cards, tabs, menus, dialogs, alerts, progress, empty/loading/error states, hover, active, focus-visible and disabled states.
- **Module accents:** keep Book Reading scoped; other modules may use restrained accent variations, but shared controls, text hierarchy, spacing and state behavior remain recognizable as VAANI.
- **Motion and accessibility:** keep transitions short and purposeful, respect `prefers-reduced-motion`, preserve visible keyboard focus, semantic labels, keyboard operation and usable touch targets.

## Screen-level layouts and hierarchy

The screen layouts below define hierarchy and responsive behavior while retaining each screen's current controls, content and data. They are not permission to simplify or remove an existing feature.

### Shared navigation and controls

- **Desktop:** retain the existing branded header and horizontal primary navigation. Keep account identity, streak/XP/level indicators and theme control grouped as utilities, visually secondary to page navigation. Show the current section clearly and keep the header's height and wrapping controlled at laptop widths.
- **Mobile and tablet:** retain the existing five-item bottom navigation (Home, Learn, Practice, Vocab, More) and the More bottom sheet for secondary destinations. Keep the sheet and search overlay readable, keyboard operable and safe-area aware. Do not hide a destination or utility as a side effect of a breakpoint.
- **At 320–767 px:** preserve a compact brand/header row; use the fixed bottom bar for primary destinations; keep labels legible and touch targets comfortably sized. The More sheet is the discoverable route to secondary modules and utilities. Prevent page-level horizontal scrolling.
- **Shared control hierarchy:** primary actions use the brass accent with readable text; secondary actions use quiet outlined/surface treatments; destructive actions use the established error color. Inputs, search, filters, tabs, dialogs, menus and status messages share consistent padding, borders and focus-visible treatment. Preserve each control's existing label, action and state.

### Dashboard

- Begin with the existing greeting and date, making the most useful next action the visual anchor. Retain quick access to Grammar, PYQ, Vocabulary and other existing destinations.
- Place the current progress summary (XP, streak, topics and accuracy) in a compact responsive metric row directly after the greeting/quick-access area.
- Give the current review/goal and Continue Learning or recommendation cards the next level of emphasis; keep the action and supporting context together.
- Follow with the existing learning roadmap, then activity history/heatmap, skill visualization, word of the day and mission content in clear grouped panels. On desktop, use a balanced two-column layout for supporting panels; on narrow screens, stack them in reading order without removing content.
- Remove the dashboard's unintended visual isolation from the global light/dark tokens only after confirming the desired theme behavior, so the shared Officer's Study language is visible in both supported themes.

### Grammar

- Start with the Grammar title, short context and compact topic/coverage/test-score indicators. Keep the Wren & Martin companion link clearly available without competing with the primary learning path.
- Present overall progress and mastery as a summary, followed by the existing staged curriculum/tree as the primary content. Topic groups and lesson cards should communicate stage, completion, prerequisites and next action using consistent badges and progress states.
- Keep practice/revision entry points and topic detail flows adjacent to the curriculum they relate to. Maintain clear return navigation from Grammar Journey and Topic views.
- Retain grammar-specific learning aids and IDs. Use shared light/dark tokens rather than an isolated hard-coded theme where the app's theme toggle currently applies.

### Vocabulary

- Use a clear module heading and one-sentence orientation, followed by the existing link to the Book Reading register and the 90-Day Vocabulary track.
- Place search and current filters before the word results. Keep meaning and one useful example prominent on each word result; expose pronunciation, word families, comparisons and practice as secondary detail/actions without hiding current functionality.
- On desktop, allow search and filters to sit together where space permits; on mobile, stack them full width, keep filter controls reachable and show results as readable single-column cards. Preserve word detail, quiz, capture and review flows.

### Book Reading

- Keep the shared VAANI page context and the existing scoped Book Reading identity. The module's own status/header and back navigation must remain distinguishable without visually fighting the site header.
- Keep the reference companion link near the module heading. Group the existing library/register, active reading and progress, timer/log, highlights, vocabulary capture, practice and history tools into clear sections with direct section navigation where it already exists.
- On desktop, use a library/content area with supporting progress or capture panels where the existing flow allows. On mobile, stack panels; make capture forms full width; preserve the reading area, timer, logs and register controls without requiring horizontal scrolling.
- Preserve the scoped theme tokens and their light/dark variants. Do not replace or flatten its existing reading, vocabulary or account-specific behavior.

### Previous Year Questions (PYQ)

- Treat the exam/source and paper selection path as the screen's first task: show the current exam, year/session and available paper context before topic practice.
- Keep search and topic filters close to the question bank. Use progressive grouping for topic sets and paper details so the catalog remains scannable while counts and source provenance stay visible.
- During a question session, emphasize the question text and answer choices, with timer/progress and save/flag controls grouped consistently. After submission, make score, explanations, source and next/review actions easy to find.
- On mobile, stack selection forms and question content; give answer controls full-width touch targets. Put wide tabular data in a labeled, locally scrollable region or reflow it as rows; never create page-level horizontal overflow or drop columns/content silently.
- Preserve official question IDs, answer indexes, source provenance, bookmarks, timed mode, review mode, progress and current navigation behavior.

### Arena

- Make the Arena landing state orient the user to its existing modes and recent matches, with create/join actions clearly separated from explanation/help content.
- In setup, group bank, question count, timer and expiry into a simple form with a readable deployment summary and invite-code action. Keep participate/join and host/spectate roles unmistakable.
- During a match, prioritize the question and answer controls, with timer/progress and match identity visible but secondary. In results, group score, time, standings and question-level review; preserve the route back to the match/Arena and existing leaderboard integration.
- On mobile, stack setup groups and result summaries, make code entry and primary controls full width, and keep match history accessible. At 320 px, retain all controls and prevent briefing cards, score tables or question controls from forcing page overflow.
- Preserve local match creation, frozen question sets, account-scoped state, reconnect/review flow, and the existing shared leaderboard integration and its trust boundaries.

## Theme and responsive compatibility

- Preserve the existing `State.theme` light/dark toggle and every module's currently supported theme behavior. Do not remove, rename or invent theme controls or modes. Where a section already follows the global theme, use shared semantic tokens so both themes remain coherent. Where support differs today, document and verify that boundary before changing it.
- Preserve existing focus/display modes such as Normal, Focus, Zen and Sepia as currently implemented; do not recast them as new theme options.
- Design and verify at 320 px and above, with explicit checks for mobile navigation, bottom sheets, stacked cards, search/filter forms, account forms, question choices, tabular summaries, safe-area padding, text wrapping and fixed controls. Include laptop, tablet and desktop widths to verify transitions between layouts.
- Reflow content before shrinking text. Keep touch controls usable, retain all information, and use component-local scrolling only when a genuine data table or contained list needs it.

## Feature and code preservation

- Preserve existing functionality, user data, storage keys, account isolation, routes and query parameters, APIs, integrations, module-specific behavior and existing CSS/JS contracts.
- Do not simplify a screen by removing secondary actions, learning tools, history, filters, states or content. Any proposed behavior change must be tied to a verified defect and preserve compatibility.
- Preserve every pre-existing uncommitted modification. Inspect working-tree state before implementation and again before reporting; never reset, clean, checkout over, or otherwise use destructive Git commands.
- Do not commit, push, deploy, change live policies, or perform destructive database work. Do not expose secrets or introduce dependencies for visual work.

## Audit and implementation boundaries

- Begin with an inventory of static and generated routes, route parameters, feature entry points, CSS load order, JS ownership, API/data sources, existing tests and the current working tree.
- Check each user-facing control against its intended action and connected data flow. For gated journeys, use the test harness or available non-production data; do not create or change live user data.
- Fix only confirmed defects, with regression coverage where the project supports it. Keep visual changes in CSS/markup where possible; JavaScript changes require a verified interaction or accessibility need.
- Refine the shared foundation first, then page/module styles in small groups. Keep existing CSS files in place until unused rules and selectors are proven unreferenced.
- Preserve every existing modified file. Do not commit or push.

## Written design checkpoint

The Superdesign CLI is unavailable because `npx` is not installed in the current shell. No canvas, generated mockup or visual artifact is claimed. This written specification is the design deliverable for review. Implementation starts only after approval of this revised brief.

## Acceptance criteria

1. All 16 shell views and the separate exam detail route are inventoried, along with dynamically generated routes and integration boundaries.
2. Shared page structure and controls use the selected visual tokens and have coherent light/dark, hover, focus, active, disabled and feedback states.
3. Module accents remain scoped and no module loses useful behavior or data.
4. Desktop and mobile layouts have no confirmed horizontal overflow, collisions or unusable controls at supported widths, including 320 px where the existing design targets it.
5. Keyboard and reduced-motion checks pass for changed controls; contrast is checked for changed color pairs.
6. Confirmed functional repairs have targeted regression checks; existing tests and build/lint checks are run where the environment supports them.
7. The report distinguishes completed checks, failures, environment limitations and unverified journeys.

## Validation limits known so far

The current execution shell does not expose `npx`, `node` or `git`; Superdesign's CLI preflight therefore could not run. Earlier work in this conversation established that browser automation and some backend tests are also constrained by missing dependencies. Recheck available local tooling before validation; do not install packages solely to mask this limitation. The revised brief itself has been updated; no application source code has been changed for this task.
