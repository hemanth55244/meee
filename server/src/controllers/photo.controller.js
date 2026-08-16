import Photo from '../models/Photo.js';
import { storeUpload } from '../services/upload.service.js';

export async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const { url, provider } = await storeUpload(req.file);
    const photo = await Photo.create({
      url,
      caption: (req.body?.caption || '').trim(),
      pinned: req.body?.pinned === 'true',
      position: Date.now()
    });
    res.status(201).json({ ...photo.toObject(), provider });
  } catch (e) {
    next(e);
  }
}

