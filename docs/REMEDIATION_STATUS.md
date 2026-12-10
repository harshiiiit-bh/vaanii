# VAANI audit remediation status

This file tracks remediation for the read-only audit dated 10 December 2026.
All code changes in this remediation are on branch `remediation/audit-fixes-dec-2026`. They are not deployed to the live GitHub Pages site or the external Express/Cloudflare services.

## Implemented in this branch

- Express static-file serving now uses an explicit public-asset allowlist. Request paths are repeatedly decoded and normalized before file-serving decisions; dot-directories and internal configuration/repository paths are blocked.
- Production Express now fails closed for the legacy six-digit-code-only account, progress mutation, leaderboard-sync and Arena routes until authenticated ownership is implemented. Local development retains these routes for compatibility and regression tests.
- Leaderboard search is name-only; it no longer matches raw account codes and displays no account-code fragments.
- Express reverse-proxy trust is opt-in and bounded using `VAANI_TRUST_PROXY_HOPS`; it is not blindly set to `true`.
- The Express rate limiter now expires old IP buckets, has a capacity limit, and uses a lower global threshold. The synthetic `x-vaani-test-ratelimit` header only works in an isolated test process.
- Account sync now sends `merge: true` so the server merges supported progress maps instead of replacing a complete record from a stale tab.
- The service worker ignores cache-busting query strings while looking up pre-cached static assets.
- The light theme text token now matches the existing contrast audit.
- The optional Anthropic API key is stored in tab-scoped `sessionStorage`, rather than persistent storage, and the input is masked. Existing stored copies are migrated and then removed when encountered.
- The Cloudflare notification Worker validates submitted URLs, uses a constant-time-style bearer comparison, returns HTTP 400 for malformed JSON, and disables caching on error and sync responses.
- The missing rank-image references have been consolidated to three clearly labelled, decorative VAANI service-progress badges (not official service insignia).
- CI now runs the complete website audit script; regression checks cover encoded path traversal and the public asset allowlist.

## Live Supabase checks performed (read-only)

The Supabase project `pccavdwwhykwyeitxixc` was active during inspection. Both `public.arena_matches` and `public.arena_scores` had RLS enabled.

The live migration history contains later hardening migrations named `restrict_legacy_arena_rpcs` and `revoke_direct_arena_table_access`. This differs from the migration list described in the original repository audit.

The inspected live privileges showed anonymous execution for the current public leaderboard RPC and `arena_submit_attempt_v2`, while legacy register/submit overloads and get-match/register-match functions were not executable by `anon`. Supabase's security advisor still flags the leaderboard and submit RPCs as callable `SECURITY DEFINER` functions. No production database permissions or data were changed.

## Remaining work — not safely fixable through repository-only edits

1. **Account authentication:** the six-digit code remains the only credential in the legacy data model. Production account/progress endpoints are now disabled by default, but the final solution still needs a data-preserving account-claim/recovery migration (preferably Supabase Auth), server-side authorization and frontend changes.
2. **Express Arena:** match registration and score submission still need durable ownership and server-side scoring. A secure redesign must preserve active matches and coordinate the Express routes and clients.
3. **Supabase Arena:** public `SECURITY DEFINER` leaderboard/submission RPCs remain. Removing anonymous execution immediately could break the existing browser Arena client; move the client to an authenticated Edge Function/API first, then revoke the RPC grants and verify scoring against frozen question snapshots.
4. **Live hosting:** the Express backend hosting provider/URL has not been identified. Deploying the patched `server.js` and setting `VAANI_TRUST_PROXY_HOPS` must be done in the actual host dashboard after confirming the provider's proxy topology.
5. **Cloudflare deployment/secrets:** the Worker source is patched in Git, but the live Worker was not deployed. Its `SYNC_SECRET` and the matching GitHub Actions secret must be set in their respective dashboards before notification sync will work.
6. **Notification source coverage:** the audit's last scheduled run reached only part of the 51 official sources. The root causes need source-by-source scheduled-run logs and network diagnosis; these changes do not claim all sources now work.
7. **PYQ explanations and content rights:** the 5,400-question bank needs human-verified explanations and source/reuse-rights review. Explanations must not be fabricated.
8. **CSP/DOM safety:** a strict Content-Security-Policy is not yet safe to turn on while inline handlers and numerous HTML injection sinks remain. Remove handlers and migrate sinks in tested modules before enforcing CSP.
9. **Performance:** lazy-load PYQ files, add a build/bundling step, consolidate CSS carefully, optimize images/fonts, and run visual regression checks across all existing features.
10. **Privacy/legal:** add analytics consent, a privacy notice and retention decisions after a current legal review.
11. **Repository hygiene:** produce a reproducible lockfile using a real Node install/test environment, then review workflow permissions and action pinning. Rewriting Git history to purge historic large blobs is disruptive and should be a separate, explicitly approved maintenance operation.

## Release gate

Keep `main` unchanged until the branch CI is green and the account/Arena/Supabase blockers have a tested design. Then deploy a preview, exercise desktop and mobile journeys, review the diff, and merge only after approval.
