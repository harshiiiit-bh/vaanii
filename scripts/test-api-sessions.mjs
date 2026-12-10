import assert from 'node:assert/strict';
import authModule from '../server-auth.js';

const { createAccountSessionManager, createSlidingWindowRateLimiter } = authModule;
assert.equal(typeof createAccountSessionManager, 'function');
assert.equal(typeof createSlidingWindowRateLimiter, 'function');

let now = 1_000;
const sessions = createAccountSessionManager({ now: () => now, ttlMs: 500, maxSessions: 2 });
const first = sessions.issue('123456');
assert.match(first.token, /^[a-f0-9]{64}$/);
assert.equal(first.expiresAt, 1_500);
assert.deepEqual(sessions.resolve(first.token), { code: '123456', expiresAt: 1_500 });
assert.equal(sessions.resolve('not-a-token'), null);
assert.equal(sessions.issue('12x456'), null);

const second = sessions.issue('654321');
assert.ok(sessions.resolve(first.token));
const third = sessions.issue('222222');
assert.equal(sessions.resolve(first.token), null, 'oldest session is evicted at the configured cap');
assert.ok(sessions.resolve(second.token));
assert.ok(sessions.resolve(third.token));
assert.equal(sessions.revoke(second.token), true);
assert.equal(sessions.resolve(second.token), null);

const expiring = sessions.issue('999999');
now = 1_501;
assert.equal(sessions.resolve(expiring.token), null, 'expired sessions are rejected and removed');

now = 5_000;
const limiter = createSlidingWindowRateLimiter({ now: () => now, windowMs: 1_000, maxRequests: 2, maxKeys: 2 });
assert.equal(limiter.consume('ip-a').allowed, true);
assert.equal(limiter.consume('ip-a').allowed, true);
const blocked = limiter.consume('ip-a');
assert.equal(blocked.allowed, false);
assert.ok(blocked.retryAfterSeconds > 0);
assert.equal(limiter.consume('ip-b').allowed, true);
assert.equal(limiter.consume('ip-c').allowed, false, 'full limiter refuses new keys instead of growing without bound');
now += 1_001;
assert.equal(limiter.consume('ip-c').allowed, true, 'expired buckets are reusable');

console.log('API session and bounded rate-limiter unit checks passed.');
