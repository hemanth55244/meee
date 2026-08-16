import { aiConfigured } from '../config/env.js';
import { generateReason, rewriteMemory, chatReply, dateIdea } from '../services/ai.service.js';

export function aiStatus(_req, res) {
  res.json({ configured: aiConfigured });
}

export async function postReason(_req, res, next) {
  try {
    const text = await generateReason();
    res.json({ text });
  } catch (e) {
    next(e);
  }
}

export async function postStory(_req, res, next) {
  try {
    const title = String(_req.body?.memory || 'this memory').trim();
    const text = await rewriteMemory(title);
    res.json({ text });
  } catch (e) {
    next(e);
  }
}

// Spin-the-wheel: landing category triggers a backend AI call for the idea.
export async function postDateIdea(_req, res, next) {
  try {
    const category = String(_req.body?.category || 'simple').trim().slice(0, 40);
    const text = await dateIdea(category);
    res.json({ text });
  } catch (e) {
    next(e);
  }
}

// Chat: the server owns the conversation history (MongoDB) — the frontend
// only sends the new message. See services/ai.service.js for the persona.
export async function postChat(_req, res, next) {
  try {
    const message = String(_req.body?.message || '').trim().slice(0, 1000);
    if (!message) return res.status(400).json({ error: 'message is required' });
    const text = await chatReply(message);
    res.json({ text });
  } catch (e) {
    next(e);
  }
}
