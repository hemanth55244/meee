import { SITE } from '../config/site.config.js';

// ===========================================================================
// AI SERVICE
// Calls an OpenAI-compatible chat API using USER_LLM_* environment variables.
// If no key is configured, it degrades gracefully to curated fallbacks so the
// site never looks broken. Real keys are NEVER stored in code.
// ===========================================================================

const apiKey = process.env.USER_LLM_API_KEY || '';
const baseUrl = (process.env.USER_LLM_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/$/, '');
const model = process.env.USER_LLM_MODEL || 'deepseek-chat';

export const aiConfigured = Boolean(apiKey);

async function chat(messages, { temperature = 0.9, maxTokens = 300 } = {}) {
  if (!aiConfigured) return null;
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens
    })
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.warn('[ai] api error', res.status, body.slice(0, 200));
    return null;
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

// ---------------------------------------------------------------------------
// Reason generator
// ---------------------------------------------------------------------------
export async function generateReason() {
  const seed = SITE.reasons.seed;
  const fallback = seed[Math.floor(Math.random() * seed.length)];
  const sys = [
    'You are the voice of a man who adores his partner, Mehuu (real name Ujala).',
    'Write ONE short, heartfelt reason he loves her. Warm, specific, romantic, a touch playful.',
    'Never start with "because" if it reads awkwardly. 1-2 sentences max. No emojis, no hashtags, no quotes around the text.'
  ].join(' ');
  const content = await chat(
    [
      { role: 'system', content: sys },
      { role: 'user', content: 'Give me a new reason I love her. Keep it short and personal.' }
    ],
    { temperature: 1.0, maxTokens: 90 }
  );
  return content || fallback;
}

// ---------------------------------------------------------------------------
// Memory-to-story generator
// ---------------------------------------------------------------------------
export async function rewriteMemory(memoryLabel) {
  const fallback =
    'That memory is saved somewhere deep \u2014 where it keeps coming back to me at the best moments.';
  const sys = [
    'You are a tender, romantic storyteller writing little vignettes.',
    `Rewrite the memory called "${memoryLabel}" about Mehuu (Ujala) as a short 3-5 sentence love story.`,
    'Cinematic but intimate. Second person ("you"). Soft and warm. No emojis. No title line.'
  ].join(' ');
  const content = await chat(
    [
      { role: 'system', content: sys },
      { role: 'user', content: `Tell the memory "${memoryLabel}" back to me as a tiny love story.` }
    ],
    { temperature: 1.0, maxTokens: 200 }
  );
  return content || fallback;
}

// ---------------------------------------------------------------------------
// Ask-anything chat
// ---------------------------------------------------------------------------
export async function askAnything(history) {
  const fallback =
    'I\u2019m powered by your love story, but my brain is switched off right now \u2014 the key to turn me on lives in USER_LLM_API_KEY.';
  const sys = [
    'You are "MehuuOS", a tiny artificial heart built by a man for his partner Mehuu (Ujala).',
    'Answer her questions as a warm, playful, deeply romantic partner-voice. Sweet, funny, sincere.',
    'Keep replies to 2-3 sentences. No emojis, no hashtags, no markdown.',
    'If asked something technical, playfully answer like a machine in love.'
  ].join(' ');
  const messages = [
    { role: 'system', content: sys },
    ...history
  ];
  const content = await chat(messages, { temperature: 0.85, maxTokens: 200 });
  return content || fallback;
}
