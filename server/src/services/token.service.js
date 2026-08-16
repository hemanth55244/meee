import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Short-lived signed token proving the user passed the entry gate.
// Signed with a server-only secret; the payload carries no sensitive data.
export function signUnlockToken() {
  return jwt.sign(
    {
      sub: 'mehuu',
      purpose: 'entry'
    },
    env.jwtSecret,
    { expiresIn: env.unlockTokenTtlSec }
  );
}

export function verifyUnlockToken(token) {
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return payload && payload.purpose === 'entry' ? payload : null;
  } catch {
    return null;
  }
}

// ---- Admin (edit mode) ----

// Signed with a separate admin-only secret so editing content is isolated
// from the entry gate. Payload carries no sensitive data.
export function signAdminToken() {
  return jwt.sign(
    {
      sub: 'admin',
      purpose: 'admin'
    },
    env.adminJwtSecret,
    { expiresIn: env.adminTokenTtlSec }
  );
}

export function verifyAdminToken(token) {
  try {
    const payload = jwt.verify(token, env.adminJwtSecret);
    return payload && payload.purpose === 'admin' ? payload : null;
  } catch {
    return null;
  }
}
