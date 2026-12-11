#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const migrationPaths = [
  path.join(rootDir, 'supabase', 'migrations', '20261030120000_vaani_backend_master_upgrade.sql'),
  path.join(rootDir, 'supabase', 'migrations', '20261211000000_harden_vaani_account_rpc.sql')
];
const normalizedSql = migrationPaths
  .map(migrationPath => fs.readFileSync(migrationPath, 'utf8'))
  .join('\n')
  .replace(/\s+/g, ' ');

assert.match(normalizedSql, /revoke all on function public\.vaani_sync_cadet_account\(\s*text, text, text, integer, integer, integer, integer, jsonb, jsonb\s*\) from public, anon, authenticated/i,
  'Account sync RPC must not be executable by public client roles');
assert.match(normalizedSql, /grant execute on function public\.vaani_sync_cadet_account\(\s*text, text, text, integer, integer, integer, integer, jsonb, jsonb\s*\) to service_role/i,
  'Account sync RPC must be restricted to the trusted backend role');
assert.match(normalizedSql, /revoke all on function public\.vaani_get_cohort_leaderboard\(text, text, text, integer\) from public, anon, authenticated/i,
  'Cohort leaderboard RPC must explicitly reset default function privileges');
assert.match(normalizedSql, /grant execute on function public\.vaani_get_cohort_leaderboard\(text, text, text, integer\) to anon, authenticated/i,
  'Summary-only leaderboard RPC remains intentionally available to clients');

console.log('PASS Supabase RPC privileges: account sync is backend-only; public leaderboard exposes summary only');
