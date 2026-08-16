import Memory from '../models/Memory.js';
import Photo from '../models/Photo.js';
import Reason from '../models/Reason.js';
import { SITE } from '../config/site.config.js';
import { starPosition } from '../utils/starPosition.js';

export async function getSite(_req, res, next) {
  try {
    const {
      hero,
      story,
      photos,
      magic,
      storyGen,
      reasons,
      chat,
      poem,
      translate,
      compliments,
      letters,
      mailbox,
      dictionary,
      wheel,
      streak,
      finale,
      footer,
      names
    } = SITE;
    res.json({
      hero,
      story,
      photos,
      magic,
      storyGen,
      reasons,
      chat,
      poem,
      translate,
      compliments,
      letters,
      mailbox,
      dictionary,
      wheel,
      streak,
      finale,
      footer,
      names
    });
  } catch (e) {
    next(e);
  }
}

export async function getMemories(_req, res, next) {
  try {
    const memories = await Memory.find().sort({ position: 1, createdAt: 1 }).lean();
    // Backfill constellation coordinates for any doc that predates them so
    // the map always has a stable position to render.
    const mapped = memories.map((m, i) => ({
      ...m,
      x: typeof m.x === 'number' ? m.x : starPosition(i, memories.length).x,
      y: typeof m.y === 'number' ? m.y : starPosition(i, memories.length).y
    }));
    res.json(mapped);
  } catch (e) {
    next(e);
  }
}

export async function getPhotos(_req, res, next) {
  try {
    const photos = await Photo.find().sort({ pinned: -1, position: 1, uploadedAt: -1 }).lean();
    res.json(photos);
  } catch (e) {
    next(e);
  }
}

export async function getReasons(_req, res, next) {
  try {
    const reasons = await Reason.find().sort({ position: 1, createdAt: 1 }).lean();
    res.json(reasons);
  } catch (e) {
    next(e);
  }
}

export async function createMemory(req, res, next) {
  try {
    const { title, date, text, position = 0, imageUrl = '', glow = false, glowText = '' } = req.body;
    const memory = await Memory.create({ title, date, text, position, imageUrl, glow, glowText });
    res.status(201).json(memory);
  } catch (e) {
    next(e);
  }
}

export async function createPhotoRecord(req, res, next) {
  try {
    const { url, caption = '', pinned = false, position = 0 } = req.body;
    const photo = await Photo.create({ url, caption, pinned, position });
    res.status(201).json(photo);
  } catch (e) {
    next(e);
  }
}

export async function createReason(req, res, next) {
  try {
    const { text, position = 0 } = req.body;
    const reason = await Reason.create({ text, position });
    res.status(201).json(reason);
  } catch (e) {
    next(e);
  }
}
