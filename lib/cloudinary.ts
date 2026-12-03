import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';

let configured = false;

function ensureConfigured() {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  configured = true;
}

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  width?: number;
  height?: number;
}

export async function uploadImageBuffer(
  buffer: Buffer,
  folder = 'moringa-store',
  mimeType = 'image/webp'
): Promise<UploadResult> {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '') || 'moringa-store';

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.CLOUDINARY_CLOUD_NAME === 'demo'
  ) {
    // Save locally as .webp when Cloudinary credentials are not set, served via /api/media/
    const ext = mimeType === 'image/svg+xml' ? 'svg' : 'webp';
    const fileName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeFolder);
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), buffer);

    return {
      url: `/api/media/${safeFolder}/${fileName}`,
      publicId: `local-${safeFolder}-${fileName}`,
      format: ext,
    };
  }

  ensureConfigured();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: safeFolder,
        resource_type: 'image',
        format: 'webp',
        quality: 'auto:good',
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error('Cloudinary upload failed'));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format || 'webp',
          width: result.width,
          height: result.height,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  if (
    !publicId ||
    publicId.startsWith('local-') ||
    !process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.CLOUDINARY_CLOUD_NAME === 'demo'
  ) {
    return;
  }
  ensureConfigured();
  await cloudinary.uploader.destroy(publicId);
}
