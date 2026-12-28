import sharp from 'sharp';
import { prisma } from '../db/prisma.js';
import type { ActorType } from '../generated/prisma/enums.js';
import { badRequest, forbidden, notFound } from '../lib/ApiError.js';
import { HttpStatus } from '../lib/httpStatus.js';
import { ApiError } from '../lib/ApiError.js';
import { Messages } from '../lib/messages.js';
import { storage } from './storage/index.js';

export const MAX_UPLOAD_MB = 8;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

/** What a photo or file is for, and who may upload it. */
export const UPLOAD_PURPOSES = {
  avatar: { who: ['customer', 'partner', 'admin'], maxSide: 512, documents: false },
  'reference-photo': { who: ['customer', 'admin'], maxSide: 1600, documents: false },
  'boutique-gallery': { who: ['partner', 'admin'], maxSide: 1600, documents: false },
  'boutique-cover': { who: ['partner', 'admin'], maxSide: 1600, documents: false },
  'dress-photo': { who: ['partner', 'admin'], maxSide: 1600, documents: false },
  'fabric-photo': { who: ['partner', 'admin'], maxSide: 1600, documents: false },
  banner: { who: ['admin'], maxSide: 2000, documents: false },
  'service-photo': { who: ['admin'], maxSide: 1200, documents: false },
  document: { who: ['partner', 'admin'], maxSide: 2000, documents: true },
} as const satisfies Record<string, { who: readonly ActorType[]; maxSide: number; documents: boolean }>;

export type UploadPurpose = keyof typeof UPLOAD_PURPOSES;
export const UPLOAD_PURPOSE_NAMES = Object.keys(UPLOAD_PURPOSES) as [UploadPurpose, ...UploadPurpose[]];

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);

function datedKey(purpose: string, ext: string) {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const id = `${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${purpose}/${now.getUTCFullYear()}/${month}/${id}.${ext}`;
}

/**
 * Saves an upload. Photos are resized (longest side capped per purpose), rotated upright and
 * re-encoded as WebP so the apps load them fast. PDFs are kept as-is (documents only).
 */
export async function saveUpload(input: {
  purpose: UploadPurpose;
  owner: { type: ActorType; id: string };
  file: { buffer: Buffer; mimetype: string; size: number };
}) {
  const rule = UPLOAD_PURPOSES[input.purpose];
  if (!(rule.who as readonly ActorType[]).includes(input.owner.type)) throw forbidden(Messages.uploadPurpose, 'upload_not_allowed');

  let body: Buffer;
  let mime: string;
  let width: number | null = null;
  let height: number | null = null;
  let ext: string;

  if (input.file.mimetype === 'application/pdf') {
    if (!rule.documents) throw new ApiError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, Messages.uploadType, 'file_type');
    if (input.file.buffer.subarray(0, 5).toString('latin1') !== '%PDF-') throw badRequest(Messages.uploadUnreadable, 'file_unreadable');
    body = input.file.buffer;
    mime = 'application/pdf';
    ext = 'pdf';
  } else if (IMAGE_TYPES.has(input.file.mimetype)) {
    try {
      const out = await sharp(input.file.buffer, { failOn: 'error' })
        .rotate()
        .resize({ width: rule.maxSide, height: rule.maxSide, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });
      body = out.data;
      width = out.info.width;
      height = out.info.height;
    } catch {
      throw badRequest(Messages.uploadUnreadable, 'file_unreadable');
    }
    mime = 'image/webp';
    ext = 'webp';
  } else {
    throw new ApiError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, Messages.uploadType, 'file_type');
  }

  const key = datedKey(input.purpose, ext);
  const { url } = await storage.put({ key, body, contentType: mime });
  try {
    return await prisma.upload.create({
      data: { key, url, mime, size: body.length, width, height, purpose: input.purpose, ownerType: input.owner.type, ownerId: input.owner.id },
      select: { id: true, url: true, mime: true, size: true, width: true, height: true, purpose: true, createdAt: true },
    });
  } catch (err) {
    await storage.remove(key).catch(() => undefined);
    throw err;
  }
}

/** Owners remove their own files; admins remove any. */
export async function removeUpload(id: string, by: { type: ActorType; id: string }) {
  const upload = await prisma.upload.findUnique({ where: { id } });
  if (!upload) throw notFound();
  if (by.type !== 'admin' && (upload.ownerType !== by.type || upload.ownerId !== by.id)) throw forbidden();
  await prisma.upload.delete({ where: { id } });
  await storage.remove(upload.key).catch(err => console.error('[uploads] could not delete file', upload.key, err));
}
