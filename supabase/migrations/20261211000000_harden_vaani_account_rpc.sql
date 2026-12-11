-- Remove PostgreSQL's implicit PUBLIC execution grant from the Cadet account
-- sync RPC. The existing RPC accepts complete caller-supplied account state,
-- so only the trusted backend service role may invoke it.
revoke all on function public.vaani_sync_cadet_account(
  text, text, text, integer, integer, integer, integer, jsonb, jsonb
) from public, anon, authenticated;
grant execute on function public.vaani_sync_cadet_account(
  text, text, text, integer, integer, integer, integer, jsonb, jsonb
) to service_role;

-- Keep the public cohort leaderboard reachable only to API client roles; it
-- returns summary fields and never exposes account state or raw account codes.
revoke all on function public.vaani_get_cohort_leaderboard(text, text, text, integer)
  from public, anon, authenticated;
grant execute on function public.vaani_get_cohort_leaderboard(text, text, text, integer)
  to anon, authenticated;
