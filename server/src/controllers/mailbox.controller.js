import MailboxNote from '../models/MailboxNote.js';

// Two-way mailbox: notes exchanged between the two of you, separate from the
// AI chat. Anyone unlocked can leave a note (defaults to "mehuu" writing back).

export async function listNotes(_req, res, next) {
  try {
    const notes = await MailboxNote.find().sort({ createdAt: 1 }).lean();
    res.json(notes);
  } catch (e) {
    next(e);
  }
}

export async function createNote(req, res, next) {
  try {
    const { text, from = 'mehuu' } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'note text is required' });
    if (!['mehuu', 'you'].includes(from)) return res.status(400).json({ error: 'from must be mehuu or you' });
    const note = await MailboxNote.create({ text: text.trim(), from });
    res.status(201).json(note);
  } catch (e) {
    next(e);
  }
}
