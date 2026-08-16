import { Router } from 'express';
import { aiLimiter, uploadLimiter, unlockLimiter } from '../middleware/rateLimit.middleware.js';
import { requireSecretCode, requireUnlock, requireAdmin } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import * as content from '../controllers/content.controller.js';
import * as auth from '../controllers/auth.controller.js';
import * as ai from '../controllers/ai.controller.js';
import * as photo from '../controllers/photo.controller.js';
import * as chat from '../controllers/chat.controller.js';
import * as mood from '../controllers/mood.controller.js';
import * as letter from '../controllers/letter.controller.js';
import * as mailbox from '../controllers/mailbox.controller.js';
import * as term from '../controllers/term.controller.js';
import * as tracker from '../controllers/tracker.controller.js';
import * as admin from '../controllers/admin.controller.js';

const router = Router();

// health
router.get('/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }));

// entry gate
router.post('/unlock', unlockLimiter, auth.unlock);
router.get('/unlock/verify', auth.verifyUnlock);

// admin edit mode
router.post('/admin/login', unlockLimiter, auth.adminLogin);
router.get('/admin/verify', auth.adminVerify);
router.post('/admin/memories', requireAdmin, admin.createMemory);
router.patch('/admin/memories/:id', requireAdmin, admin.updateMemory);
router.delete('/admin/memories/:id', requireAdmin, admin.deleteMemory);
router.post('/admin/photos', requireAdmin, admin.createPhoto);
router.patch('/admin/photos/:id', requireAdmin, admin.updatePhoto);
router.delete('/admin/photos/:id', requireAdmin, admin.deletePhoto);
router.post('/admin/reasons', requireAdmin, admin.createReason);
router.patch('/admin/reasons/:id', requireAdmin, admin.updateReason);
router.delete('/admin/reasons/:id', requireAdmin, admin.deleteReason);
router.post('/admin/letters', requireAdmin, admin.adminCreateLetter);
router.delete('/admin/letters/:id', requireAdmin, admin.adminDeleteLetter);

// static copy from config
router.get('/site', content.getSite);

// content
router.get('/memories', content.getMemories);
router.get('/photos', content.getPhotos);
router.get('/reasons', content.getReasons);

// time-locked letters
router.get('/letters', letter.listLetters);

// reciprocal mailbox (two-way; posting requires the entry gate)
router.get('/mailbox', mailbox.listNotes);
router.post('/mailbox', requireUnlock, mailbox.createNote);

// "our language" dictionary
router.get('/terms', term.listTerms);
router.post('/terms', requireUnlock, aiLimiter, term.createTerm);

// ritual tracker + compliment jar
router.get('/streak', tracker.getStreak);
router.post('/streak/visit', requireUnlock, tracker.recordVisit);
router.get('/compliment', tracker.getCompliment);

// chat history
router.get('/messages', chat.getMessages);
router.post('/messages', chat.createMessage);
router.delete('/messages', chat.clearMessages);

// mood
router.get('/moods', mood.getMoods);
router.get('/moods/history', mood.getMoodHistory);
router.post('/moods', mood.createMood);
router.post('/moods/reply', aiLimiter, mood.replyToMood);

// AI (rate-limited)
router.get('/ai/status', ai.aiStatus);
router.post('/ai/reason', aiLimiter, ai.postReason);
router.post('/ai/story', aiLimiter, ai.postStory);
router.post('/ai/chat', aiLimiter, ai.postChat);
router.post('/ai/date-idea', aiLimiter, ai.postDateIdea);

// chat with server-owned history
router.post('/chat/generate', aiLimiter, ai.postChat);

// uploads (secret-code protected + rate-limited)
router.post('/photos/upload', uploadLimiter, requireSecretCode, upload.single('image'), photo.uploadPhoto);

// secret layer: verifies the shared code without doing anything else
router.get('/secret/verify', requireSecretCode, (_req, res) => res.json({ ok: true }));

export default router;
