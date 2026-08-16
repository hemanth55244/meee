// API client - all calls go through /api (proxied to the backend).
// The secret code is kept in localStorage (client-only) and sent only on
// privileged requests. The AI key never leaves the server.
//
// In dev the Vite proxy forwards relative /api to the backend. In production
// the frontend and backend live on different origins, so the backend origin is
// injected at build time via VITE_API_URL (e.g. https://mehuu-api.onrender.com).

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return API_BASE ? `${API_BASE}${path}` : path;
}

const SECRET_KEY = 'mehuu.secret';

export const secretStore = {
  get: (): string => window.localStorage.getItem(SECRET_KEY) || '',
  set: (code: string) => window.localStorage.setItem(SECRET_KEY, code),
  clear: () => window.localStorage.removeItem(SECRET_KEY)
};

export interface Memory {
  _id: string;
  title: string;
  date: string;
  text: string;
  position: number;
  imageUrl: string;
  glow: boolean;
  glowText: string;
  x: number;
  y: number;
}

export interface Photo {
  _id: string;
  url: string;
  caption: string;
  uploadedAt: string;
  pinned: boolean;
  position: number;
}

export interface Reason {
  _id: string;
  text: string;
  position: number;
}

export interface MoodEntry {
  _id: string;
  mood: string;
  note: string;
  createdAt: string;
}

export interface ChatRecord {
  _id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
}

export interface Letter {
  _id: string;
  title: string;
  unlockDate: string;
  unlocked: boolean;
  position: number;
  body?: string;
  createdAt: string;
}

export interface MailboxNote {
  _id: string;
  from: 'mehuu' | 'you';
  text: string;
  createdAt: string;
}

export interface Term {
  _id: string;
  term: string;
  roughMeaning: string;
  aiDefinition: string;
  position: number;
  createdAt: string;
}

export interface Streak {
  streak: number;
  lastVisit: string;
  visitedToday: boolean;
  jarCount: number;
  jarNeeded: number;
}

export interface Compliment {
  text: string;
  fresh: boolean;
  nextAt: number;
}

export type MoodHistoryPoint = {
  date: string;
  total: number;
  happy: number;
  missing: number;
  tired: number;
  sad: number;
  grateful: number;
};

export type AdminLogin = { success: boolean; token?: string };

export interface SiteContent {
  hero: Record<string, string>;
  story: {
    eyebrow: string;
    title: string;
    subtitle: string;
    glowDate: string;
    glowText: string;
    hint: string;
    entries: Array<{ date: string; file: string; body: string }>;
  };
  photos: Record<string, string> & { frames: Array<{ file: string; caption: string; pinned: boolean; source: string }> };
  magic: Record<string, string>;
  storyGen: Record<string, string> & { options: string[] };
  reasons: Record<string, string> & { seed: string[] };
  chat: Record<string, string> & { seed: Array<{ from: string; text: string }> };
  poem: Record<string, string>;
  translate: Record<string, string>;
  compliments: Record<string, string>;
  letters: Record<string, string>;
  mailbox: Record<string, string>;
  dictionary: Record<string, string>;
  wheel: Record<string, string>;
  streak: Record<string, string>;
  finale: Record<string, string>;
  footer: Record<string, string>;
  names: Record<string, string>;
}

interface AIResponse {
  text: string;
}

class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(status: number, data: Record<string, unknown>) {
    super((data.error as string) || `Request failed (${status})`);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function json<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(res.status, (data as Record<string, unknown>) ?? {});
  return data;
}

function authHeaders(): Record<string, string> {
  const code = secretStore.get();
  return code ? { 'x-secret-code': code } : {};
}

// When the frontend and backend are on different origins (production static
// host + Node host) the fetch must send cookies with credentials: 'include'.
// In dev, same-origin through the Vite proxy is enough.
const CREDENTIALS: RequestCredentials = API_BASE ? 'include' : 'same-origin';

export const api = {
  getSite: () => fetch(apiUrl('/api/site')).then((r) => json<SiteContent>(r)),

  getMemories: () => fetch(apiUrl('/api/memories')).then((r) => json<Memory[]>(r)),
  getPhotos: () => fetch(apiUrl('/api/photos')).then((r) => json<Photo[]>(r)),
  getReasons: () => fetch(apiUrl('/api/reasons')).then((r) => json<Reason[]>(r)),
  getMoods: () => fetch(apiUrl('/api/moods')).then((r) => json<MoodEntry[]>(r)),

  aiStatus: () => fetch(apiUrl('/api/ai/status')).then((r) => json<{ configured: boolean }>(r)),

  generateReason: () =>
    fetch(apiUrl('/api/ai/reason'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS
    }).then((r) => json<AIResponse>(r)),

  rewriteMemory: (memory: string) =>
    fetch(apiUrl('/api/ai/story'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ memory })
    }).then((r) => json<AIResponse>(r)),

  chat: (history: { role: string; content: string }[]) =>
    fetch(apiUrl('/api/ai/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ history })
    }).then((r) => json<AIResponse>(r)),

  // Chat with server-owned history: send only the new message; the backend
  // pulls recent turns from MongoDB and persists the exchange.
  chatGenerate: (message: string) =>
    fetch(apiUrl('/api/chat/generate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ message })
    }).then((r) => json<AIResponse>(r)),

  getMessages: () => fetch(apiUrl('/api/messages')).then((r) => json<ChatRecord[]>(r)),

  moodReply: (mood: string, note?: string) =>
    fetch(apiUrl('/api/moods/reply'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ mood, note })
    }).then((r) => json<AIResponse>(r)),

  createMood: (mood: string, note: string) =>
    fetch(apiUrl('/api/moods'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      credentials: CREDENTIALS,
      body: JSON.stringify({ mood, note })
    }).then((r) => json<MoodEntry>(r)),

  uploadPhoto: (file: File, caption: string) => {
    const form = new FormData();
    form.append('image', file);
    if (caption) form.append('caption', caption);
    return fetch(apiUrl('/api/photos/upload'), {
      method: 'POST',
      headers: authHeaders(),
      credentials: CREDENTIALS,
      body: form
    }).then((r) => json<Photo>(r));
  },

  verifySecret: () =>
    fetch(apiUrl('/api/secret/verify'), {
      headers: authHeaders(),
      credentials: CREDENTIALS
    }).then((r) => json<{ ok: boolean }>(r)),

  // ---- entry gate ----
  // The token is set as an HttpOnly cookie by the server, so the browser
  // sends it back automatically; we never read it from JS. In dev the cookie
  // flows same-origin through the Vite proxy; in production it crosses to the
  // backend origin with credentials: 'include'.
  unlock: (code: string) =>
    fetch(apiUrl('/api/unlock'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ code })
    }).then((r) => json<{ success: boolean; token?: string }>(r)),

  verifyUnlock: () =>
    fetch(apiUrl('/api/unlock/verify'), { credentials: CREDENTIALS }).then((r) => json<{ valid: boolean }>(r)),

  // ---- time-locked letters ----
  getLetters: () => fetch(apiUrl('/api/letters'), { credentials: CREDENTIALS }).then((r) => json<Letter[]>(r)),

  // ---- reciprocal mailbox ----
  getMailbox: () => fetch(apiUrl('/api/mailbox'), { credentials: CREDENTIALS }).then((r) => json<MailboxNote[]>(r)),
  leaveNote: (text: string) =>
    fetch(apiUrl('/api/mailbox'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ text, from: 'mehuu' })
    }).then((r) => json<MailboxNote>(r)),

  // ---- our language dictionary ----
  getTerms: () => fetch(apiUrl('/api/terms'), { credentials: CREDENTIALS }).then((r) => json<Term[]>(r)),
  createTerm: (term: string, roughMeaning: string) =>
    fetch(apiUrl('/api/terms'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ term, roughMeaning })
    }).then((r) => json<Term>(r)),

  // ---- ritual tracker + compliment jar ----
  getStreak: () => fetch(apiUrl('/api/streak'), { credentials: CREDENTIALS }).then((r) => json<Streak>(r)),
  recordVisit: () =>
    fetch(apiUrl('/api/streak/visit'), { method: 'POST', credentials: CREDENTIALS }).then((r) => json<Streak>(r)),
  getCompliment: () => fetch(apiUrl('/api/compliment'), { credentials: CREDENTIALS }).then((r) => json<Compliment>(r)),

  // ---- mood journal history (memory graph) ----
  getMoodHistory: () =>
    fetch(apiUrl('/api/moods/history'), { credentials: CREDENTIALS }).then((r) => json<MoodHistoryPoint[]>(r)),

  // ---- spin-the-wheel date idea ----
  dateIdea: (category: string) =>
    fetch(apiUrl('/api/ai/date-idea'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ category })
    }).then((r) => json<AIResponse>(r)),

  // ---- admin edit mode ----
  adminLogin: (code: string) =>
    fetch(apiUrl('/api/admin/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ code })
    }).then((r) => json<AdminLogin>(r)),

  adminVerify: () =>
    fetch(apiUrl('/api/admin/verify'), { credentials: CREDENTIALS }).then((r) => json<{ valid: boolean }>(r)),

  adminCreateMemory: (data: Partial<Memory>) =>
    fetch(apiUrl('/api/admin/memories'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify(data)
    }).then((r) => json<Memory>(r)),

  adminUpdateMemory: (id: string, data: Partial<Memory>) =>
    fetch(apiUrl(`/api/admin/memories/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify(data)
    }).then((r) => json<Memory>(r)),

  adminDeleteMemory: (id: string) =>
    fetch(apiUrl(`/api/admin/memories/${id}`), { method: 'DELETE', credentials: CREDENTIALS }).then((r) =>
      json<{ ok: boolean }>(r)
    ),

  adminCreatePhoto: (data: Partial<Photo>) =>
    fetch(apiUrl('/api/admin/photos'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify(data)
    }).then((r) => json<Photo>(r)),

  adminUpdatePhoto: (id: string, data: Partial<Photo>) =>
    fetch(apiUrl(`/api/admin/photos/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify(data)
    }).then((r) => json<Photo>(r)),

  adminDeletePhoto: (id: string) =>
    fetch(apiUrl(`/api/admin/photos/${id}`), { method: 'DELETE', credentials: CREDENTIALS }).then((r) =>
      json<{ ok: boolean }>(r)
    ),

  adminCreateReason: (text: string) =>
    fetch(apiUrl('/api/admin/reasons'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify({ text })
    }).then((r) => json<Reason>(r)),

  adminDeleteReason: (id: string) =>
    fetch(apiUrl(`/api/admin/reasons/${id}`), { method: 'DELETE', credentials: CREDENTIALS }).then((r) =>
      json<{ ok: boolean }>(r)
    ),

  adminCreateLetter: (data: { title: string; body: string; unlockDate: string; position?: number }) =>
    fetch(apiUrl('/api/admin/letters'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: CREDENTIALS,
      body: JSON.stringify(data)
    }).then((r) => json<Letter>(r)),

  adminDeleteLetter: (id: string) =>
    fetch(apiUrl(`/api/admin/letters/${id}`), { method: 'DELETE', credentials: CREDENTIALS }).then((r) =>
      json<{ ok: boolean }>(r)
    )
};
