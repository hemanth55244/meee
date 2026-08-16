import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { SITE } from './config/site.config.js';
import { starPosition } from './utils/starPosition.js';
import Memory from './models/Memory.js';
import Photo from './models/Photo.js';
import Reason from './models/Reason.js';
import ChatMessage from './models/ChatMessage.js';
import MoodEntry from './models/MoodEntry.js';
import Letter from './models/Letter.js';
import MailboxNote from './models/MailboxNote.js';
import Term from './models/Term.js';
import Tracker from './models/Tracker.js';

async function seed() {
  await connectDB(env.mongoUri);

  // memories -> new schema (title, date, text, position, imageUrl, glow, x, y)
  await Memory.deleteMany({});
  const memoryDocs = SITE.story.entries.map((e, i) => {
    const pos = typeof e.x === 'number' && typeof e.y === 'number' ? { x: e.x, y: e.y } : starPosition(i, SITE.story.entries.length);
    return {
      title: e.file,
      date: e.date,
      text: e.body,
      position: i,
      imageUrl: '',
      glow: Boolean(e.glow),
      glowText: e.glowText || '',
      ...pos
    };
  });
  await Memory.insertMany(memoryDocs);
  console.log(`[seed] memories: ${SITE.story.entries.length}`);

  // photos -> new schema (url, caption, uploadedAt, pinned, position)
  await Photo.deleteMany({});
  await Photo.insertMany(
    SITE.photos.frames.map((p, i) => ({
      url: p.source,
      caption: p.caption,
      uploadedAt: new Date(),
      pinned: Boolean(p.pinned),
      position: i
    }))
  );
  console.log(`[seed] photos: ${SITE.photos.frames.length}`);

  // reasons
  await Reason.deleteMany({});
  await Reason.insertMany(SITE.reasons.seed.map((text, i) => ({ text, position: i })));
  console.log(`[seed] reasons: ${SITE.reasons.seed.length}`);

  // chat seed -> role/content
  await ChatMessage.deleteMany({});
  await ChatMessage.insertMany(
    SITE.chat.seed.map((m) => ({
      role: m.from === 'you' ? 'assistant' : 'user',
      content: m.text
    }))
  );
  console.log(`[seed] chat messages: ${SITE.chat.seed.length}`);

  await MoodEntry.deleteMany({});
  console.log('[seed] mood entries cleared');

  // Seed letters — one unlocked now, one for the future, one far future
  await Letter.deleteMany({});
  const now = new Date();
  const pastDate = new Date(now.getTime() - 1000 * 60 * 60 * 24); // yesterday = unlocked
  const futureDate1 = new Date(now.getFullYear(), 11, 31); // Dec 31 this year
  const futureDate2 = new Date(now.getFullYear() + 1, 0, 28); // Jan 28 next year

  await Letter.insertMany([
    {
      title: 'the night we figured it out',
      body: `Mehuu,\n\nI am writing this now, in the quiet, because I want you to have something to hold when the days feel ordinary. Because even ordinary days with you are extraordinary.\n\nI chose you. Slowly at first, then all at once. And every day since, the choosing has only felt more right.\n\nForever yours.`,
      unlockDate: pastDate,
      position: 0
    },
    {
      title: 'for the end of this year',
      body: `Mehuu,\n\nIf you are reading this, we made it through another year. And I want you to know — every day of it, even the hard ones, was better because of you.\n\nHere is to the next one. May it be gentler, and fuller, and ours.\n\nAll my love.`,
      unlockDate: futureDate1,
      position: 1
    },
    {
      title: 'for the day it officially began — one year on',
      body: `Mehuu,\n\nA year ago at midnight, everything changed. I did not know yet how much. Now I do.\n\nThis letter is for you on that anniversary — a reminder that I would choose that midnight a thousand times over.\n\nAlways yours.`,
      unlockDate: futureDate2,
      position: 2
    }
  ]);
  console.log('[seed] letters: 3');
  await Term.deleteMany({});
  await Tracker.deleteMany({});
  await Tracker.create({ kind: 'main' });
  console.log('[seed] letters, mailbox, terms, tracker cleared');

  await disconnectDB();
  console.log('[seed] done');
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
