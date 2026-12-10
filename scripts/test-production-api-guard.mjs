import assert from 'node:assert/strict';

process.env.NODE_ENV = 'production';
const imported = await import('../server.js');
const app = imported.default?.app || imported.app || imported.default;
assert.ok(app, 'Express app must be exported for production guard tests');

const server = await new Promise(resolve => {
  const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
});

try {
  const base = 'http://127.0.0.1:' + server.address().port;
  const blocked = [
    ['GET', '/api/metrics'],
    ['GET', '/api/status'],
    ['GET', '/api/accounts/123456'],
    ['POST', '/api/accounts/register'],
    ['POST', '/api/accounts/login'],
    ['POST', '/api/pyq/solve'],
    ['POST', '/api/pyq/bookmark'],
    ['POST', '/api/pyq/drill'],
    ['POST', '/api/pyq/drill/test-session/submit'],
    ['POST', '/api/vocab/mastery'],
    ['POST', '/api/vocab/bookmark'],
    ['POST', '/api/leaderboard/sync'],
    ['POST', '/api/arena/submit'],
    ['POST', '/api/arena/register-match']
  ];

  for (const [method, pathname] of blocked) {
    const response = await fetch(base + pathname, {
      method,
      headers: { 'content-type': 'application/json' },
      body: method === 'POST' ? '{}' : undefined
    });
    const payload = await response.json();
    assert.equal(response.status, 503, method + ' ' + pathname + ' must be disabled without authenticated ownership');
    assert.equal(payload.code, 'AUTH_MIGRATION_REQUIRED');
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }

  const health = await fetch(base + '/api/health/live');
  assert.equal(health.status, 200, 'Health probes must remain available in production');

  const grammar = await fetch(base + '/api/grammar/topics');
  assert.equal(grammar.status, 200, 'Read-only public learning content must remain available');

  const leaderboard = await fetch(base + '/api/leaderboard/global');
  assert.equal(leaderboard.status, 200, 'Public leaderboard read must remain available');
  const board = await leaderboard.json();
  assert.ok(Array.isArray(board.rows));
  assert.ok(board.rows.every(row => row.codeHint === '••••••'), 'Leaderboard must not reveal account-code fragments');

  const codeSearch = await fetch(base + '/api/leaderboard/global?q=618274');
  const codeSearchPayload = await codeSearch.json();
  assert.equal(codeSearchPayload.rows.length, 0, 'Leaderboard search must not confirm or enumerate raw account codes');
} finally {
  await new Promise(resolve => server.close(resolve));
}

console.log('Production identity guard passed: legacy account, progress and Arena APIs fail closed while public read-only routes remain available.');
