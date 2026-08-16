import cloudinary from 'cloudinary';
import { env, cloudinaryConfigured } from '../config/env.js';

// ===========================================================================
// UPLOAD SERVICE
// If Cloudinary credentials are configured, images are uploaded to Cloudinary
// and a public URL is returned. Otherwise it falls back to local storage (the
// file is already on disk via multer; we just return the local URL).
// ===========================================================================

if (cloudinaryConfigured) {
  cloudinary.v2.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret
  });
}

/**
 * @param {Express.Multer.File} file - the uploaded file (on local disk)
 * @returns {Promise<{ url: string, provider: 'cloudinary'|'local' }>}
 */
export async function storeUpload(file) {
  if (cloudinaryConfigured) {
    const result = await cloudinary.v2.uploader.upload(file.path, {
      folder: 'for_mehuu',
      resource_type: 'image'
    });
    return { url: result.secure_url, provider: 'cloudinary' };
  }
  return { url: `/uploads/${file.filename}`, provider: 'local' };
}
