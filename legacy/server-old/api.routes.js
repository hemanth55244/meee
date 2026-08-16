import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { SITE } from '../config/site.config.js';
import Memory from '../models/Memory.js';
import Photo from '../models/Photo.js';
import Reason from '../models/Reason.js';
import Message from '../models/Message.js';
import { generateReason, rewriteMemory, askAnything, aiConfigured } from '../services/ai.service.js';

const router = Router();

// --- static copy from config ---------------------------------------------
router.get('/site', (_req, res) => {
  const { hero, story, photos, magic, storyGen, reasons, chat, finale, footer, names } = SITE;
  res.json({ hero, story, photos, magic, storyGen, reasons, chat, finale, footer, names });
});

router.get('/ai/status', (_req, res) => {
  res.json({ configured: aiConfigured });
});

// --- content --------------------------------------------------------------
router.get('/memories', async (_req, res, next) => {
  try {
    const memories = await Memory.find().sort({ sortOrder: 1, createdAt: 1 }).lean();
    res.json(memories);
  } catch (e) {
    next(e);
  }
});

router.get('/photos', async (_req, res, next) => {
  try {
    const photos = await Photo.find().sort({ pinned: -1, sortOrder: 1 }).lean();
    res.json(photos);
  } catch (e) {
    next(e);
  }
});

router.get('/reasons', async (_req, res, next) => {
  try {
    const reasons = await Reason.find().sort({ sortOrder: 1, createdAt: 1 }).lean();
    res.json(reasons);
  } catch (e) {
    next(e);
  }
});

router.get('/messages', async (_req, res, next) => {
  try {
    const messages = await Message.find().sort({ createdAt: 1 }).lean();
    res.json(messages);
  } catch (e) {
    next(e);
  }
});

// --- photo upload ---------------------------------------------------------
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const base = path.basename(file.originalname, ext).toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
    cb(null, `${base}_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_UPLOAD_MB, 10) || 15) * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype);
    cb(ok ? null : new Error('Only image files are allowed'), ok);
  }
});

router.post('/photos/upload', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const caption = (req.body.caption || '').trim();
    const url = `/uploads/${req.file.filename}`;
    const photo = await Photo.create({
      file: req.file.filename,
      caption,
      pinned: false,
      source: url,
      sortOrder: Date.now()
    });
    res.status(201).json(photo);
  } catch (e) {
    next(e);
  }
});

// --- AI features ----------------------------------------------------------
router.post('/ai/reason', async (_req, res, next) => {
  try {
    const text = await generateReason();
    res.json({ text });
  } catch (e) {
    next(e);
  }
});

router.post('/ai/story', async (req, res, next) => {
  try {
    const label = String(req.body?.memory || 'this memory').trim();
    const text = await rewriteMemory(label);
    res.json({ text });
  } catch (e) {
    next(e);
  }
});

router.post('/ai/chat', async (req, res, next) => {
  try {
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : [];
    const text = await askAnything(history);
    res.json({ text });
  } catch (e) {
    next(e);
  }
});

export default router;
