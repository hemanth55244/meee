import ChatMessage from '../models/ChatMessage.js';

export async function getMessages(_req, res, next) {
  try {
    const messages = await ChatMessage.find().sort({ createdAt: 1 }).limit(100).lean();
    res.json(messages);
  } catch (e) {
    next(e);
  }
}

export async function createMessage(req, res, next) {
  try {
    const { role, content } = req.body || {};
    if (!role || !content) return res.status(400).json({ error: 'role and content are required' });
    const message = await ChatMessage.create({ role, content });
    res.status(201).json(message);
  } catch (e) {
    next(e);
  }
}

export async function clearMessages(_req, res, next) {
  try {
    await ChatMessage.deleteMany({});
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}
