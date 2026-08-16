import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/for_mehuu',
  clientOrigin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(','),
  secretCode: process.env.SECRET_CODE || '',

  // Entry gate: signed short-lived token (JWT)
  jwtSecret: process.env.JWT_SECRET || process.env.SECRET_CODE || 'dev-only-change-me',
  unlockTokenTtlSec: parseInt(process.env.UNLOCK_TOKEN_TTL_SEC || '43200', 10), // 12h
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  // 'lax' works same-origin (dev, or client served by the same host). 'none'
  // is required when the frontend is on a different origin (Vercel/Netlify +
  // Render) and MUST be paired with COOKIE_SECURE=true.
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',

  // Admin edit mode: a separate password + JWT so editing content never uses
  // the entry-gate secret. Cookie: mehuu_admin.
  adminCode: process.env.ADMIN_CODE || '',
  adminJwtSecret: process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || 'admin-dev-only-change-me',
  adminTokenTtlSec: parseInt(process.env.ADMIN_TOKEN_TTL_SEC || '43200', 10), // 12h

  // Compliment jar: mint a fresh AI compliment every N visits.
  complimentEvery: parseInt(process.env.COMPLIMENT_EVERY || '5', 10),

  // AI (OpenAI-compatible chat API; works with Groq, DeepSeek, etc.)
  aiApiKey: process.env.AI_API_KEY || '',
  aiBaseUrl: (process.env.AI_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, ''),
  aiModel: process.env.AI_MODEL || 'llama-3.3-70b-versatile',
  aiMaxTokens: parseInt(process.env.AI_MAX_TOKENS || '400', 10),

  // Anthropic (preferred for chat; falls back to the OpenAI-compatible API above)
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
  anthropicMaxTokens: parseInt(process.env.ANTHROPIC_MAX_TOKENS || '400', 10),
  anthropicMaxHistory: parseInt(process.env.ANTHROPIC_MAX_HISTORY || '12', 10),

  // Cloudinary (optional; falls back to local uploads when unset)
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
  },

  maxUploadMb: parseInt(process.env.MAX_UPLOAD_MB || '15', 10)
};

export const aiConfigured = Boolean(env.aiApiKey);
export const anthropicConfigured = Boolean(env.anthropicApiKey);
export const cloudinaryConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);
