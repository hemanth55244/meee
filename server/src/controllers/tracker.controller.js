import Tracker from '../models/Tracker.js';
import { env } from '../config/env.js';
import { freshCompliment, complimentSeed } from '../services/ai.service.js';

// Server-side ritual tracker: streak + compliment jar counter. The date
// comparison uses server time, so it can't be gamed from the browser.

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const today = () => dateKey(new Date());
const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
};

async function getTracker() {
  let tracker = await Tracker.findOne({ kind: 'main' }).lean();
  if (!tracker) {
    await Tracker.create({ kind: 'main' });
    tracker = await Tracker.findOne({ kind: 'main' }).lean();
  }
  return tracker;
}

export async function getStreak(_req, res, next) {
  try {
    const tracker = await getTracker();
    res.json({
      streak: tracker.streak,
      lastVisit: tracker.lastVisit,
      visitedToday: tracker.lastVisit === today(),
      jarCount: tracker.jarCount,
      jarNeeded: env.complimentEvery
    });
  } catch (e) {
    next(e);
  }
}

// Called once per session (page load). Server-side date math keeps the streak
// honest and increments the compliment-jar counter once per calendar day.
export async function recordVisit(_req, res, next) {
  try {
    const now = today();
    const tracker = await getTracker();

    let jarCount = tracker.jarCount;
    if (tracker.lastVisit !== now) {
      const streak = tracker.lastVisit === yesterday() ? tracker.streak + 1 : 1;
      jarCount = tracker.jarCount + 1;
      await Tracker.updateOne({ kind: 'main' }, { $set: { lastVisit: now, streak, jarCount } });
      return res.json({ streak, lastVisit: now, visitedToday: true, jarCount });
    }

    res.json({ streak: tracker.streak, lastVisit: now, visitedToday: true, jarCount: tracker.jarCount });
  } catch (e) {
    next(e);
  }
}

// Mint a fresh AI compliment when the jar counter crosses the threshold, then
// reset. Otherwise return a seeded line so it stays warm in between.
export async function getCompliment(_req, res, next) {
  try {
    const tracker = await getTracker();
    const threshold = env.complimentEvery;

    if (tracker.jarCount >= threshold) {
      const text = await freshCompliment();
      await Tracker.updateOne({ kind: 'main' }, { $set: { jarCount: 0 } });
      return res.json({ text, fresh: true, nextAt: threshold });
    }

    const text = complimentSeed[Math.floor(Math.random() * complimentSeed.length)];
    return res.json({ text, fresh: false, nextAt: threshold - tracker.jarCount });
  } catch (e) {
    next(e);
  }
}
