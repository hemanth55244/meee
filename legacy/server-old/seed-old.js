import 'dotenv/config';
import { connectDB, disconnectDB } from './db.js';
import { SITE } from './config/site.config.js';
import Memory from './models/Memory.js';
import Photo from './models/Photo.js';
import Reason from './models/Reason.js';
import Message from './models/Message.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/for_mehuu';

async function seed() {
  await connectDB(MONGO_URI);

  // memories
  await Memory.deleteMany({});
  await Memory.insertMany(
    SITE.story.entries.map((e, i) => ({ ...e, glow: false, sortOrder: i }))
  );
  console.log(`[seed] memories: ${SITE.story.entries.length}`);

  // photos
  await Photo.deleteMany({});
  await Photo.insertMany(
    SITE.photos.frames.map((p, i) => ({ ...p, sortOrder: i }))
  );
  console.log(`[seed] photos: ${SITE.photos.frames.length}`);

  // reasons
  await Reason.deleteMany({});
  await Reason.insertMany(
    SITE.reasons.seed.map((text, i) => ({ text, sortOrder: i }))
  );
  console.log(`[seed] reasons: ${SITE.reasons.seed.length}`);

  // chat seed messages
  await Message.deleteMany({});
  await Message.insertMany(SITE.chat.seed);
  console.log(`[seed] messages: ${SITE.chat.seed.length}`);

  await disconnectDB();
  console.log('[seed] done');
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
