# VAANI Architecture and Security Foundation

## Goal

Harden the existing Express API and browser sync path without replacing the static/offline application, disrupting established local accounts, changing production data, or altering the nine locally modified image files identified during the initial audit.

## Baseline

- Repository: `C:/Users/Harshit/OneDrive/Documents/GitHub/vaanii`, branch `main`, clean Git status at task start.
- Existing direct dependencies: Express 4; no lockfile and no installed `node_modules`.
- `scripts/test-security-boundaries.mjs`, `scripts/test-arena-leaderboard.mjs`, and `scripts/test-notification-sync-utils.mjs` pass at baseline.
- `scripts/check-quality.mjs` fails at baseline because Arena draft availability does not use the combined source pool.
- Backend integration tests cannot load until Express is available. Do not switch package managers or alter lockfile state to work around this.

## Work plan

1. Add targeted backend security regressions for short-lived session issuance, missing and mismatched authorization, logout revocation, and account-specific login throttling.
2. Add an in-memory opaque session layer to `server.js`; protect account-scoped API reads and writes centrally; keep public content, public Arena room APIs, and static/offline mode working. Make account registration explicit and stop account sync from implicitly creating unregistered server records.
3. Integrate bearer-session handling in `js/vaani-dynamic-engine.js` using per-tab `sessionStorage`, obtaining a session on local login or first sync, revoking it on logout, and keeping API failures on the existing local fallback path.
4. Update backend/infrastructure test request helpers to use sessions and preserve their account-isolation assertions. Add security-specific cases.
5. Bound transient rate-limit/session bookkeeping, validate explicit `NODE_ENV` values, and update README security/session guidance. Review the Express release line and lockfile options without changing package-manager conventions.
6. Run changed-source syntax checks, targeted security and backend tests where dependencies permit, existing quality checks, and the production build command. Separate pre-existing failures from regressions.

## Compatibility and security boundaries

- Six-digit account codes remain the existing login/recovery credential; throttle code-only login and make every account-data API require a server-issued expiring bearer session after login.
- Session tokens are random, memory-only, bound to one code, and revocable. The browser keeps them in `sessionStorage`, never in repository source or request logs.
- The product remains usable without a backend. No live Supabase/Cloudflare migration, policy edit, deployment, commit, or push is in scope.
- Never log account codes, bearer tokens, or secret values.

## Verification

Run the focused tests first and inspect each result. Then run the existing security, backend, infrastructure, and quality checks plus `npm test`/build where dependencies are available. Do not claim unavailable checks passed. Inspect final Git status with the bundled Git executable if access permits; leave all pre-existing user changes intact.
