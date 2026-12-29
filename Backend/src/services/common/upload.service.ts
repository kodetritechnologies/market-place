import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ObjectId } from 'mongodb';
import { env } from '../../config/env.js';
import { AppError } from '../../constants/messages.js';
import { PLATFORM_ROLES } from '../../constants/roles.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { signMediaToken, timingSafeEqualHex } from '../../helpers/token.helper.js';
import { col } from '../../models/collections.js';
import { MediaAssetDoc } from '../../models/types.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const UPLOAD_ROOT = isServerless
  ? '/tmp/sarthak-uploads'
  : path.resolve(__dirname, '../../../uploads');

const ALLOWED_MIME = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['video/mp4', '.mp4'],
  ['application/pdf', '.pdf'],
]);

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export async function saveUploadedMedia(
  auth: AuthContext,
  file: { originalName: string; mimeType: string; buffer: Buffer },
  options: {
    purpose?: MediaAssetDoc['purpose'];
    visibility?: 'public' | 'private';
    vendorId?: string;
  }
) {
  const ext = ALLOWED_MIME.get(file.mimeType);
  if (!ext) {
    throw AppError.badRequest('Unsupported file type. Allowed: JPEG, PNG, WEBP, MP4, PDF');
  }
  if (file.buffer.byteLength === 0 || file.buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw AppError.badRequest('File size must be between 1 byte and 15 MB');
  }

  const purpose = options.purpose ?? 'portfolio';
  const visibility: 'public' | 'private' =
    options.visibility ?? (purpose === 'verification_doc' || purpose === 'event_doc' ? 'private' : 'public');

  const safeFolder = visibility === 'private' ? 'private' : 'public';
  const fileKey = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const relativeStorageKey = `${safeFolder}/${fileKey}`;
  const targetDir = path.join(UPLOAD_ROOT, safeFolder);
  const fullPath = path.join(targetDir, fileKey);

  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(fullPath, file.buffer);

  const assetId = new ObjectId();
  const doc: MediaAssetDoc = {
    _id: assetId,
    owner_user_id: auth.userId,
    vendor_id: options.vendorId && ObjectId.isValid(options.vendorId) ? new ObjectId(options.vendorId) : null,
    visibility,
    purpose,
    original_name: path.basename(file.originalName).slice(0, 180),
    mime_type: file.mimeType,
    size_bytes: file.buffer.byteLength,
    storage_key: relativeStorageKey,
    created_at: new Date(),
  };

  await col('media_assets').insertOne(doc);

  const url =
    visibility === 'public'
      ? `/uploads/${relativeStorageKey}`
      : createSignedPrivateMediaUrl(assetId.toHexString(), relativeStorageKey);

  return {
    media_asset_id: assetId.toHexString(),
    visibility,
    purpose,
    mime_type: doc.mime_type,
    size_bytes: doc.size_bytes,
    file_reference: relativeStorageKey,
    url,
  };
}

export function createSignedPrivateMediaUrl(assetId: string, storageKey: string, ttlSeconds = 900): string {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = signMediaToken(storageKey, expiresAt, env.MEDIA_SIGNING_SECRET);
  return `${env.API_PREFIX}/uploads/private/${assetId}?expires=${expiresAt}&sig=${sig}`;
}

export async function resolvePrivateMediaStream(params: {
  assetId: string;
  expires?: string;
  sig?: string;
  auth?: AuthContext | null;
}) {
  const assetObjId = parseObjectId(params.assetId, 'assetId');
  const asset = await col('media_assets').findOne({ _id: assetObjId });
  if (!asset) throw AppError.notFound('Media asset not found');

  let authorized = false;

  if (params.expires && params.sig) {
    const expiresNum = Number(params.expires);
    if (Number.isFinite(expiresNum) && expiresNum >= Math.floor(Date.now() / 1000)) {
      const expected = signMediaToken(asset.storage_key, expiresNum, env.MEDIA_SIGNING_SECRET);
      if (timingSafeEqualHex(expected, params.sig)) {
        authorized = true;
      }
    }
  }

  if (!authorized && params.auth) {
    const isAdmin =
      params.auth.platformRole === PLATFORM_ROLES.SUPER_ADMIN ||
      params.auth.platformRole === PLATFORM_ROLES.PLATFORM_OPS;
    const isOwner = asset.owner_user_id.equals(params.auth.userId);
    if (isAdmin || isOwner) authorized = true;
  }

  if (!authorized) {
    throw AppError.forbidden('Valid signed URL or authorized session required for private asset');
  }

  const resolvedPath = path.resolve(UPLOAD_ROOT, asset.storage_key);
  if (!resolvedPath.startsWith(UPLOAD_ROOT + path.sep)) {
    throw AppError.badRequest('Invalid asset storage key');
  }

  const buffer = await fs.readFile(resolvedPath).catch(() => {
    throw AppError.notFound('Media file missing on disk');
  });

  return { buffer, mimeType: asset.mime_type, fileName: asset.original_name };
}
