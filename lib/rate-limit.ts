// Counts recent tries per key in memory. It is best-effort: on a serverless
// host each running copy has its own memory, and it resets when the copy stops.
// Nothing is written to the database, and keys are never stored anywhere else.
const attempts = new Map<string, number[]>();
const MAX_KEYS = 5000;

// Returns true when this key has used up its tries inside the time window.
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const recent = (attempts.get(key) ?? []).filter((time) => now - time < windowMs);

    if (recent.length >= limit) {
        attempts.set(key, recent);
        return true;
    }

    recent.push(now);
    attempts.set(key, recent);

    // Keeps memory from growing forever.
    if (attempts.size > MAX_KEYS) {
        for (const [storedKey, times] of attempts) {
            if (times.every((time) => now - time >= windowMs)) attempts.delete(storedKey);
        }
    }

    return false;
}