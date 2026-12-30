import type { ApiRequest } from '../types/http.js';
import { AppError } from '../constants/messages.js';

const ALLOWED_UPLOAD_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'application/pdf',
]);

export async function parseMultipartUpload(request: ApiRequest): Promise<void> {
  const file = await request.file();
  if (!file) throw AppError.badRequest('No file uploaded');
  if (!ALLOWED_UPLOAD_MIME.has(file.mimetype)) {
    throw AppError.badRequest(`Unsupported file type: ${file.mimetype}`);
  }
  const buffer = await file.toBuffer();
  if (buffer.length > 15 * 1024 * 1024) {
    throw AppError.badRequest('File size exceeds 15MB limit');
  }
  request.uploadedFile = {
    originalName: file.filename,
    mimeType: file.mimetype,
    buffer,
  };
}
