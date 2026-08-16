import MoodEntry from '../models/MoodEntry.js';
import { moodNote } from '../services/ai.service.js';

export async function getMoods(_req, res, next) {
  try {
    const moods = await MoodEntry.find().sort({ createdAt: -1 }).lean();
    res.json(moods);
  } catch (e) {
    next(e);
  }
}

export async function createMood(req, res, next) {
  try {
    const { mood, note = '' } = req.body || {};
    if (!mood) return res.status(400).json({ error: 'mood is required' });
    const entry = await MoodEntry.create({ mood, note });
    res.status(201).json(entry);
  } catch (e) {
    next(e);
  }
}

export async function replyToMood(req, res, next) {
  try {
    const { mood, note = '' } = req.body || {};
    const text = await moodNote(mood || 'happy', note || '');
    res.json({ text });
  } catch (e) {
    next(e);
  }
}

// Mood journal history: one bucket per calendar day with per-mood counts, for
// the memory graph. Sorted oldest -> newest.
export async function getMoodHistory(_req, res, next) {
  try {
    const rows = await MoodEntry.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          moods: { $push: '$mood' },
          total: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    const MOODS = ['happy', 'missing', 'tired', 'sad', 'grateful'];
    res.json(
      rows.map((r) => {
        const counts = Object.fromEntries(MOODS.map((m) => [m, 0]));
        r.moods.forEach((m) => {
          if (m in counts) counts[m] += 1;
        });
        return { date: r._id, total: r.total, ...counts };
      })
    );
  } catch (e) {
    next(e);
  }
}
