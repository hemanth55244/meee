import Memory from '../models/Memory.js';
import Photo from '../models/Photo.js';
import Reason from '../models/Reason.js';
import Letter from '../models/Letter.js';

// Admin-only CRUD for memories, photos, reasons and letters. Everything here
// is protected by requireAdmin (a separate password + JWT cookie) — these are
// the routes the hidden /admin editor calls instead of editing site.config.

function idOr404(doc, res) {
  if (!doc) return res.status(404).json({ error: 'Not found' });
  return null;
}

// ---- Memories ------------------------------------------------------------

export async function createMemory(req, res, next) {
  try {
    const { title, date, text, position = 0, imageUrl = '', glow = false, glowText = '', x = null, y = null } =
      req.body || {};
    const memory = await Memory.create({ title, date, text, position, imageUrl, glow, glowText, x, y });
    res.status(201).json(memory);
  } catch (e) {
    next(e);
  }
}

export async function updateMemory(req, res, next) {
  try {
    const doc = await Memory.findByIdAndUpdate(req.params.id, req.body ?? {}, { new: true, runValidators: true });
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function deleteMemory(req, res, next) {
  try {
    const doc = await Memory.findByIdAndDelete(req.params.id);
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

// ---- Photos --------------------------------------------------------------

export async function createPhoto(req, res, next) {
  try {
    const { url, caption = '', pinned = false, position = 0 } = req.body || {};
    const photo = await Photo.create({ url, caption, pinned, position });
    res.status(201).json(photo);
  } catch (e) {
    next(e);
  }
}

export async function updatePhoto(req, res, next) {
  try {
    const doc = await Photo.findByIdAndUpdate(req.params.id, req.body ?? {}, { new: true, runValidators: true });
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function deletePhoto(req, res, next) {
  try {
    const doc = await Photo.findByIdAndDelete(req.params.id);
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

// ---- Reasons -------------------------------------------------------------

export async function createReason(req, res, next) {
  try {
    const { text, position = 0 } = req.body || {};
    const reason = await Reason.create({ text, position });
    res.status(201).json(reason);
  } catch (e) {
    next(e);
  }
}

export async function updateReason(req, res, next) {
  try {
    const doc = await Reason.findByIdAndUpdate(req.params.id, req.body ?? {}, { new: true, runValidators: true });
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function deleteReason(req, res, next) {
  try {
    const doc = await Reason.findByIdAndDelete(req.params.id);
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}

// ---- Letters (admin writes, anyone reads) ----------------------------------

export async function adminCreateLetter(req, res, next) {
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

export async function adminDeleteLetter(req, res, next) {
  try {
    const doc = await Letter.findByIdAndDelete(req.params.id);
    const missing = idOr404(doc, res);
    if (missing) return missing;
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
}
