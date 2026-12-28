import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const arena = read("../js/vaani-arena.js");
const index = read("../index.html");
const serviceWorker = read("../sw.js");

function section(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, `Missing section start: ${start}`);
  const to = source.indexOf(end, from + start.length);
  assert.notEqual(to, -1, `Missing section end: ${end}`);
  return source.slice(from, to);
}

const createFlow = section(arena, "function screenCreateV2(w)", "function screenShareV2(w)");
assert.match(createFlow, /registerSharedMatchMetadata\(pendingMatch\)\.then/);
assert.match(createFlow, /if\(!saved\) throw new Error/);
assert.ok(
  createFlow.indexOf("registerSharedMatchMetadata(pendingMatch).then") < createFlow.indexOf("go('share')"),
  "The invite screen must only open after Supabase confirms match registration"
);

const shareFlow = section(arena, "function screenShareV2(w)", "function screenHostAnswers(w)");
assert.doesNotMatch(shareFlow, /registerSharedMatchMetadata\(m\);/,
  "The share screen must not fire-and-forget a second match registration");

const verifyFlow = section(arena, "function ensureSharedMatchRegistered(m)", "function fetchSharedMatchMetadata(m)");
assert.match(verifyFlow, /registerSharedMatchMetadata\(m\)/);
assert.match(verifyFlow, /A\.sync\.getMatchMetadata\(m\.code\)/);
assert.match(verifyFlow, /applySharedMatchMetadata\(m, meta\)/);

const briefingFlow = section(arena, "function screenBriefing(w)", "/* ---------------------------------------------------------\n     RUN");
assert.match(briefingFlow, /ensureSharedMatchRegistered\(m\)/);
assert.match(briefingFlow, /beginRun\(verifiedQuestions\)/);

const finishFlow = section(arena, "function finishRun(auto)", "/* ---------------------------------------------------------\n     RESULT \+ BOARD");
assert.match(finishFlow, /ensureSharedMatchRegistered\(m\)/);
assert.ok(
  finishFlow.indexOf("ensureSharedMatchRegistered(m)") < finishFlow.indexOf("A.sync.submit(m.code,entry)"),
  "A score must never be submitted before shared match verification"
);

const boardFlow = section(arena, "function loadBoard()", "function scheduleResultExpiry(match)");
assert.match(boardFlow, /ensureSharedMatchRegistered\(S\.match\)/);
assert.ok(
  boardFlow.indexOf("ensureSharedMatchRegistered(S.match)") < boardFlow.indexOf("A.sync.submit(S.match.code, own)"),
  "A recovered score must be submitted only after match verification"
);
assert.ok(
  boardFlow.indexOf("A.sync.submit(S.match.code, own)") < boardFlow.indexOf("A.sync.fetch(S.match.code)"),
  "The leaderboard must be fetched after score submission"
);

assert.match(index, /js\/vaani-arena\.js\?v=20261210-arena-sync2/);
assert.match(serviceWorker, /vaani-shell-v14-combined-security/);

console.log("PASS Arena client sync: invite gate, participant verification, serialized score submission, leaderboard refresh, and cache invalidation");
