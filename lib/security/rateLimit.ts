type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export function checkRateLimit(input: {
  key: string;
  limit: number;
  windowMs: number;
}) {
  const now = Date.now();
  const existing = buckets.get(input.key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(input.key, { count: 1, resetAt: now + input.windowMs });
    return { ok: true as const, remaining: input.limit - 1 };
  }

  if (existing.count >= input.limit) {
    return { ok: false as const, retryAfterMs: existing.resetAt - now };
  }

  existing.count += 1;
  buckets.set(input.key, existing);
  return { ok: true as const, remaining: input.limit - existing.count };
}

