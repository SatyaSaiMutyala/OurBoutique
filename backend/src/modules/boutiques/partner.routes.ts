import { Router, type Request } from 'express';
import multer from 'multer';
import { prisma } from '../../db/prisma.js';
import { badRequest, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { created, done, ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { MAX_UPLOAD_BYTES, removeUpload, saveUpload } from '../../services/uploads.js';
import { captionBody, MAX_GALLERY_PHOTOS, partnerPatch, photoOrderBody, rateCardBody, signupBody } from './boutiques.schemas.js';
import {
  assertNameFree,
  assertRoomForPhoto,
  boutiqueStatus,
  findFull,
  freeBoutiqueId,
  liveMenu,
  newPartnerCode,
  nextPhotoOrder,
  partnerView,
  photoView,
  rateCardOf,
  saveRateCard,
} from './boutiques.service.js';
import { announceNewBoutique } from '../../services/announce.js';

/**
 * /api/partner — the partner app's own boutique. A new owner signs up here and waits for approval;
 * while waiting they can still fill in their profile, prices and gallery (the admin sees it all).
 */
export const partnerRoutes = Router();
partnerRoutes.use(authenticate('partner'));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 5 } });

const me = (req: Request) => actor(req).id;

async function myBoutique(req: Request) {
  const row = await prisma.boutique.findUnique({ where: { partnerId: me(req) }, select: { id: true, name: true } });
  if (!row) throw notFound(Messages.boutiqueMissing);
  return row;
}

const view = async (partnerId: string) => partnerView(await findFull({ partnerId }), await liveMenu());

/** The account's status and its boutique (null until the sign-up form is sent). */
partnerRoutes.get('/boutique', async (req, res) => {
  const account = await prisma.partnerAccount.findUniqueOrThrow({ where: { id: me(req) }, select: { status: true, boutique: { select: { id: true } } } });
  ok(res, { status: boutiqueStatus(account.status), boutique: account.boutique ? await view(me(req)) : null });
});

/** Sign-up: the boutique's details. It waits for the admin's approval. */
partnerRoutes.post('/boutique', async (req, res) => {
  const body = parse(signupBody, req.body);
  const partnerId = me(req);
  if (await prisma.boutique.findUnique({ where: { partnerId }, select: { id: true } })) throw badRequest(Messages.boutiqueExists, 'boutique_exists');
  await assertNameFree(body.name);
  const row = await prisma.$transaction(async tx => {
    const b = await tx.boutique.create({
      data: {
        ...body,
        id: await freeBoutiqueId(body.name),
        code: await newPartnerCode(),
        partnerId,
        tags: body.tags ?? [],
        closedOn: body.closedOn ?? [],
      },
      select: { id: true, name: true },
    });
    await tx.partnerAccount.update({ where: { id: partnerId }, data: { name: body.ownerName } });
    return b;
  });
  await logActivity({ ...actor(req), name: body.ownerName }, { action: 'boutique.signup', entityType: 'boutique', entityId: row.id, summary: `${row.name} signed up and is waiting for approval` });
  announceNewBoutique(row.id);
  created(res, await view(partnerId), Messages.boutiqueSubmitted(row.name));
});

partnerRoutes.patch('/boutique', async (req, res) => {
  const body = parse(partnerPatch, req.body);
  const { id } = await myBoutique(req);
  const account = await prisma.partnerAccount.findUniqueOrThrow({ where: { id: me(req) }, select: { status: true } });
  if (body.online === true && account.status !== 'active') throw badRequest(Messages.boutiqueOnlineNeedsApproval, 'not_approved');
  if (body.name !== undefined) await assertNameFree(body.name, id);
  const { tags, closedOn, ...rest } = body;
  await prisma.boutique.update({ where: { id }, data: { ...rest, ...(tags ? { tags } : {}), ...(closedOn ? { closedOn } : {}) } });
  if (body.ownerName !== undefined) await prisma.partnerAccount.update({ where: { id: me(req) }, data: { name: body.ownerName } });
  const onlyOnline = Object.keys(body).length === 1 && body.online !== undefined;
  ok(res, await view(me(req)), onlyOnline ? (body.online ? Messages.boutiqueOnline : Messages.boutiqueOffline) : Messages.boutiqueProfileSaved);
});

/* Prices (Pricing details) */

partnerRoutes.get('/prices', async (req, res) => {
  const { id } = await myBoutique(req);
  const [row, menu] = await Promise.all([findFull({ id }), liveMenu()]);
  ok(res, rateCardOf(row, menu));
});

/** The whole rate card: anything left out is no longer offered. */
partnerRoutes.put('/prices', async (req, res) => {
  const body = parse(rateCardBody, req.body);
  const { id, name } = await myBoutique(req);
  await saveRateCard(id, body, { replace: true });
  await logActivity(actor(req), { action: 'boutique.prices', entityType: 'boutique', entityId: id, summary: `${name} updated its prices` });
  const [row, menu] = await Promise.all([findFull({ id }), liveMenu()]);
  ok(res, rateCardOf(row, menu), Messages.pricesSaved);
});

/* Gallery */

const photoId = (req: Request) => parse(z.string().max(32), req.params.id);

partnerRoutes.get('/photos', async (req, res) => {
  const { id } = await myBoutique(req);
  const photos = await prisma.boutiquePhoto.findMany({ where: { boutiqueId: id }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  ok(res, photos.map(photoView));
});

/** multipart/form-data: file=<photo>, caption=<optional> */
partnerRoutes.post('/photos', upload.single('file'), async (req, res) => {
  const { id } = await myBoutique(req);
  const { caption } = parse(captionBody.partial(), req.body ?? {});
  if (!req.file) throw badRequest(Messages.uploadMissing, 'upload_missing');
  await assertRoomForPhoto(id, MAX_GALLERY_PHOTOS);
  const saved = await saveUpload({ purpose: 'boutique-gallery', owner: { type: 'partner', id: me(req) }, file: req.file });
  const photo = await prisma.boutiquePhoto.create({
    data: { boutiqueId: id, url: saved.url, uploadId: saved.id, caption: caption ?? '', sortOrder: await nextPhotoOrder(id) },
  });
  created(res, photoView(photo), Messages.photoAdded);
});

partnerRoutes.patch('/photos/:id', async (req, res) => {
  const { id: boutiqueId } = await myBoutique(req);
  const { caption } = parse(captionBody, req.body);
  const found = await prisma.boutiquePhoto.findFirst({ where: { id: photoId(req), boutiqueId }, select: { id: true } });
  if (!found) throw notFound(Messages.photoNotFound);
  ok(res, photoView(await prisma.boutiquePhoto.update({ where: { id: found.id }, data: { caption } })), Messages.photoCaptionSaved);
});

/** The new order of the gallery (ids it doesn't list keep their place at the end). */
partnerRoutes.put('/photos/order', async (req, res) => {
  const { id: boutiqueId } = await myBoutique(req);
  const { ids } = parse(photoOrderBody, req.body);
  const photos = await prisma.boutiquePhoto.findMany({ where: { boutiqueId }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], select: { id: true } });
  const known = new Set(photos.map(p => p.id));
  const order = [...ids.filter(i => known.has(i)), ...photos.map(p => p.id).filter(i => !ids.includes(i))];
  await prisma.$transaction(order.map((id, sortOrder) => prisma.boutiquePhoto.update({ where: { id }, data: { sortOrder } })));
  const after = await prisma.boutiquePhoto.findMany({ where: { boutiqueId }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  ok(res, after.map(photoView));
});

partnerRoutes.delete('/photos/:id', async (req, res) => {
  const { id: boutiqueId } = await myBoutique(req);
  const photo = await prisma.boutiquePhoto.findFirst({ where: { id: photoId(req), boutiqueId } });
  if (!photo) throw notFound(Messages.photoNotFound);
  await prisma.boutiquePhoto.delete({ where: { id: photo.id } });
  if (photo.uploadId) await removeUpload(photo.uploadId, { type: 'partner', id: me(req) }).catch(() => undefined);
  done(res, Messages.photoRemoved);
});
