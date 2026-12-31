/**
 * Rate limiter sliding-window em memória para rotas serverless sensíveis.
 * Em produção distribuída, pode ser complementado por Upstash/Redis ou WAF Vercel.
 */
const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  nowMs: number = Date.now()
): RateLimitResult {
  const cutoff = nowMs - windowMs;
  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    buckets.set(key, recent);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(nowMs);
  buckets.set(key, recent);
  return { allowed: true, remaining: Math.max(0, limit - recent.length), retryAfterSeconds: 0 };
}

export function resetRateLimitsForTests() {
  buckets.clear();
}
