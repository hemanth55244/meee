import { env } from '../config/env.js';
import {
  signUnlockToken,
  verifyUnlockToken,
  signAdminToken,
  verifyAdminToken
} from '../services/token.service.js';

const COOKIE_NAME = 'mehuu_unlock';
const ADMIN_COOKIE = 'mehuu_admin';

// Per-session failed-attempt tracking (keyed by IP for this personal site).
// Used only to soften into a hint after repeated wrong tries — never to leak the code.
const failTracker = new Map();

const HINTS = [
  "it's a little phrase, not just a number.",
  "three words, and the last one is what you always hope i say.",
  "it starts with the nickname only i call you."
];

function hintFor(fails) {
  if (fails < 3) return undefined;
  if (fails >= 8) return HINTS[2];
  if (fails >= 5) return HINTS[1];
  return HINTS[0];
}

function attempts(req) {
  const key = req.ip || 'unknown';
  const entry = failTracker.get(key) || { fails: 0, at: Date.now() };
  return { key, entry };
}

export function unlock(req, res, next) {
  try {
    const { code } = req.body ?? {};
    const { key, entry } = attempts(req);

    if (typeof code === 'string' && code.trim() && code === env.secretCode) {
      failTracker.delete(key);
      const token = signUnlockToken();
      res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: env.cookieSameSite,
        secure: env.cookieSecure,
        maxAge: env.unlockTokenTtlSec * 1000,
        path: '/'
      });
      return res.json({ success: true, token });
    }

    entry.fails += 1;
    entry.at = Date.now();
    failTracker.set(key, entry);

    return res.status(401).json({
      success: false,
      attempts: entry.fails,
      hint: hintFor(entry.fails)
    });
  } catch (e) {
    next(e);
  }
}

export function verifyUnlock(req, res) {
  const token =
    req.cookies?.[COOKIE_NAME] || req.get('authorization')?.replace(/^Bearer\s+/i, '');

  if (token && verifyUnlockToken(token)) {
    return res.json({ valid: true });
  }
  return res.status(401).json({ valid: false });
}

// ---- Admin edit mode -----------------------------------------------------
// Separate password (ADMIN_CODE) minting its own JWT cookie, so editing
// content never shares credentials with the entry gate.

export function adminLogin(req, res, next) {
  try {
    const { code } = req.body ?? {};
    if (!env.adminCode) {
      return res.status(503).json({ error: 'Admin mode is not enabled on this server.' });
    }
    if (typeof code === 'string' && code.trim() && code === env.adminCode) {
      const token = signAdminToken();
      res.cookie(ADMIN_COOKIE, token, {
        httpOnly: true,
        sameSite: env.cookieSameSite,
        secure: env.cookieSecure,
        maxAge: env.adminTokenTtlSec * 1000,
        path: '/'
      });
      return res.json({ success: true, token });
    }
    return res.status(401).json({ success: false });
  } catch (e) {
    next(e);
  }
}

export function adminVerify(req, res) {
  const token = req.cookies?.[ADMIN_COOKIE] || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (token && verifyAdminToken(token)) {
    return res.json({ valid: true });
  }
  return res.status(401).json({ valid: false });
}
