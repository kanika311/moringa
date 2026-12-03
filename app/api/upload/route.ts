import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/lib/api';
import { getCurrentAdmin, getCurrentUser } from '@/lib/auth';
import { uploadImageBuffer } from '@/lib/cloudinary';

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    const user = admin ? null : await getCurrentUser();
    if (!admin && !user) {
      return apiError('Authentication required for upload', 401);
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'moringa-store');

    if (!(file instanceof File)) {
      return apiError('No file provided', 400);
    }
    if (file.size > 8 * 1024 * 1024) {
      return apiError('File size must be under 8MB', 400);
    }
    if (!file.type.startsWith('image/')) {
      return apiError('Only image uploads are allowed (WebP, JPG, PNG)', 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await uploadImageBuffer(buffer, folder, file.type);

    return apiSuccess(result, 'WebP image uploaded', 201);
  } catch (error) {
    console.error('[Upload Error]', error);
    return apiError('Image upload failed', 500);
  }
}
