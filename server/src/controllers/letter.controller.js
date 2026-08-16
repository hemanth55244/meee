import Letter from '../models/Letter.js';

// Time-locked letters. Content is ONLY returned once the server clock passes
// unlockDate — the frontend can't peek, the sealed body never leaves the DB.

export async function listLetters(_req, res, next) {
  try {
    const letters = await Letter.find().sort({ unlockDate: 1, createdAt: 1 }).lean();
    const now = Date.now();
    res.json(
      letters.map((l) => ({
        _id: l._id,
        title: l.title,
        unlockDate: l.unlockDate,
        unlocked: now >= new Date(l.unlockDate).getTime(),
        position: l.position,
        body: now >= new Date(l.unlockDate).getTime() ? l.body : undefined,
        createdAt: l.createdAt
      }))
    );
  } catch (e) {
    next(e);
  }
}

export async function createLetter(req, res, next) {
  try {
    const { title, body, unlockDate, position = 0 } = req.body || {};
    if (!title || !body) return res.status(400).json({ error: 'title and body are required' });
    const when = new Date(unlockDate);
    if (Number.isNaN(when.getTime())) return res.status(400).json({ error: 'unlockDate must be a date' });
    const letter = await Letter.create({ title, body, unlockDate: when, position });
    res.status(201).json(letter);
  } catch (e) {
    next(e);
  }
}

export async function deleteLetter(req, res, next) {
  try {
    const { id } = req.params;
    const letter = await Letter.findByIdAndDelete(id);
    if (!letter) return res.status(404).json({ error: 'Letter not found' });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}
