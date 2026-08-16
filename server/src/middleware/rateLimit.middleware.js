import rateLimit from 'express-rate-limit';

// Protects AI endpoints so the key can't be abused if the URL leaks.
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Catch your breath for a second.' }
});

export const uploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many uploads. Slow down a little.' }
});

// Brute-force protection for the entry gate: 10 attempts per 15 minutes.
export const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'That\u2019s a lot of tries, love. Give it a few minutes and come back.',
    attempts: 10
  }
});
