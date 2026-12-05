const buckets = new Map();

export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 10, message = "Demasiados intentos. Intenta más tarde." } = {}) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const entry = buckets.get(key);
    if (!entry || now > entry.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ ok: false, message });
    }
    next();
  };
}
