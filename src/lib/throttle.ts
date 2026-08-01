/**
 * In-memory sliding-window rate limiter (per server instance).
 * Fine for single-node / best-effort on serverless. Swap the store for
 * Upstash Redis when you need limits shared across instances.
 */

type Bucket = { timestamps: number[] };

const buckets = new Map<string, Bucket>();

const CLEANUP_EVERY_MS = 60_000;
let lastCleanup = 0;

function maybeCleanup(now: number) {
  if (now - lastCleanup < CLEANUP_EVERY_MS) return;
  lastCleanup = now;
  for (const [key, bucket] of buckets) {
    // Drop buckets with no recent hits (use a generous 2min horizon)
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < 120_000);
    if (bucket.timestamps.length === 0) buckets.delete(key);
  }
}

export type ThrottleResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
  limit: number;
};

/**
 * Sliding-window throttle.
 * Returns whether the request is allowed plus headers-friendly metadata.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): ThrottleResult {
  const now = Date.now();
  maybeCleanup(now);

  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= limit) {
    buckets.set(key, bucket);
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec,
      limit,
    };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);
  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    retryAfterSec: 0,
    limit,
  };
}

/** @deprecated Prefer checkRateLimit — kept for any stray callers */
export function allowRequest(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  return checkRateLimit(key, limit, windowMs).allowed;
}

export const RATE_LIMITS = {
  /** Costly Gemini recommend calls */
  recommend: { limit: 5, windowMs: 60_000 },
  /** Costly upload + extract */
  extract: { limit: 4, windowMs: 60_000 },
  /** Soft cap across all /api routes per IP */
  apiGlobal: { limit: 30, windowMs: 60_000 },
} as const;

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") || "unknown";
}
