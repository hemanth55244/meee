import { env } from '../config/env.js';
import { verifyUnlockToken, verifyAdminToken } from '../services/token.service.js';

// Simple secret-code gate for privileged routes (photo upload, mood notes).
// Header: x-secret-code  ->  SECRET_CODE from env.
export function requireSecretCode(req, res, next) {
  if (!env.secretCode) return next();
  const supplied = req.get('x-secret-code') || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (supplied && supplied === env.secretCode) return next();
  return res.status(401).json({ error: 'A secret code is needed for that.' });
}

// Requires a valid entry-gate token (HttpOnly cookie mehuu_unlock, or a Bearer
// token). Used by two-way features that only make sense once unlocked.
export function requireUnlock(req, res, next) {
  const token = req.cookies?.mehuu_unlock || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (token && verifyUnlockToken(token)) return next();
  return res.status(401).json({ error: 'Still locked.' });
}

// Requires a valid admin token (HttpOnly cookie mehuu_admin, or Bearer token).
export function requireAdmin(req, res, next) {
  const token = req.cookies?.mehuu_admin || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (token && verifyAdminToken(token)) return next();
  return res.status(401).json({ error: 'Admin access needed.' });
}
