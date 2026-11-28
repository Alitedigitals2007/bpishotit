type AttemptRecord = {
  count: number;
  resetAt: number;
};

const attempts = new Map<string, AttemptRecord>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function checkLoginLimit(identifier: string) {
  const now = Date.now();
  const record = attempts.get(identifier);

  if (!record || record.resetAt <= now) {
    attempts.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
  }

  record.count += 1;
  attempts.set(identifier, record);

  return {
    allowed: record.count <= MAX_ATTEMPTS,
    remaining: Math.max(0, MAX_ATTEMPTS - record.count),
  };
}

export function clearLoginLimit(identifier: string) {
  attempts.delete(identifier);
}
