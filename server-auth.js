const crypto = require('crypto');

function createAccountSessionManager({ now = Date.now, ttlMs = 12 * 60 * 60 * 1000, maxSessions = 10000 } = {}) {
  const sessions = new Map();
  const safeTtlMs = Number.isFinite(Number(ttlMs)) ? Math.max(1, Number(ttlMs)) : 12 * 60 * 60 * 1000;
  const safeMaxSessions = Number.isInteger(maxSessions) ? Math.max(1, maxSessions) : 10000;

  function pruneExpired() {
    const currentTime = now();
    for (const [token, session] of sessions) {
      if (session.expiresAt <= currentTime) sessions.delete(token);
    }
  }

  return {
    issue(code) {
      const cleanCode = String(code || '');
      if (!/^\d{6}$/.test(cleanCode)) return null;
      pruneExpired();
      while (sessions.size >= safeMaxSessions) {
        const oldestToken = sessions.keys().next().value;
        if (oldestToken === undefined) break;
        sessions.delete(oldestToken);
      }
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = now() + safeTtlMs;
      sessions.set(token, { code: cleanCode, expiresAt });
      return { token, expiresAt };
    },

    resolve(token) {
      if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
      const session = sessions.get(token);
      if (!session) return null;
      if (session.expiresAt <= now()) {
        sessions.delete(token);
        return null;
      }
      return { code: session.code, expiresAt: session.expiresAt };
    },

    revoke(token) {
      if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return false;
      return sessions.delete(token);
    },

    get size() {
      pruneExpired();
      return sessions.size;
    }
  };
}

function createSlidingWindowRateLimiter({ now = Date.now, windowMs = 60_000, maxRequests = 600, maxKeys = 10000 } = {}) {
  const buckets = new Map();
  const safeWindowMs = Number.isFinite(Number(windowMs)) ? Math.max(1, Number(windowMs)) : 60_000;
  const safeMaxRequests = Number.isInteger(maxRequests) ? Math.max(1, maxRequests) : 600;
  const safeMaxKeys = Number.isInteger(maxKeys) ? Math.max(1, maxKeys) : 10000;

  function pruneExpired(currentTime) {
    for (const [key, bucket] of buckets) {
      if (currentTime - bucket.windowStart >= safeWindowMs) buckets.delete(key);
    }
  }

  return {
    consume(rawKey) {
      const key = String(rawKey || '');
      const currentTime = now();
      pruneExpired(currentTime);
      let bucket = buckets.get(key);
      if (!bucket) {
        if (buckets.size >= safeMaxKeys) {
          const nextExpiry = Math.min(...Array.from(buckets.values(), value => value.windowStart + safeWindowMs));
          return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((nextExpiry - currentTime) / 1000)) };
        }
        bucket = { windowStart: currentTime, count: 0 };
        buckets.set(key, bucket);
      }
      if (bucket.count >= safeMaxRequests) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((bucket.windowStart + safeWindowMs - currentTime) / 1000))
        };
      }
      bucket.count++;
      return { allowed: true, retryAfterSeconds: 0 };
    },

    get size() {
      pruneExpired(now());
      return buckets.size;
    }
  };
}

module.exports = { createAccountSessionManager, createSlidingWindowRateLimiter };
