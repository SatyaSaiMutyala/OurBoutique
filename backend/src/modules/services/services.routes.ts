import { Router, type Request } from 'express';
import { prisma } from '../../db/prisma.js';
import { badRequest, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';
import { created, ok } from '../../lib/respond.js';
import { parse } from '../../lib/validate.js';
import { z } from '../../lib/zod.js';
import { actor, authenticate, requireAccess } from '../../middlewares/auth.js';
import { logActivity } from '../../services/activity.js';
import { levelBody, levelPatch, listParams, serviceCreate, serviceOrder, servicePatch, typeCreate, typePatch } from './services.schemas.js';
import {
  assertLevelNameFree,
  assertServiceNameFree,
  assertTypeNameFree,
  freeItemId,
  freeLevelKey,
  getService,
  getServiceView,
  listServices,
  nextOrder,
} from './services.service.js';

const idParam = z.string().max(60);
const param = (req: Request, key: string) => parse(idParam, req.params[key]);

/** GET /api/services — what customers can book (active services, admin order). No login needed. ?search= */
export const servicesRoutes = Router();

servicesRoutes.get('/', async (req, res) => {
  const q = parse(listParams, req.query);
  ok(res, await listServices({ activeOnly: true, search: q.search }));
});

/** /api/admin/services — admin panel → Services & designs. */
export const adminServicesRoutes = Router();
// Every admin: the panel names services everywhere (the apps get the same list from /services).
const canView = [authenticate('admin')];
const canEdit = [authenticate('admin'), requireAccess('services', 'edit')];

const log = (req: Request, action: string, entityId: string, summary: string) =>
  logActivity(actor(req), { action, entityType: 'service', entityId, summary });

/** Every service, shown or hidden. ?search=&active=true|false */
adminServicesRoutes.get('/', ...canView, async (req, res) => {
  const q = parse(listParams, req.query);
  const list = await listServices({ activeOnly: false, search: q.search });
  ok(res, q.active ? list.filter(s => String(s.active) === q.active) : list);
});

adminServicesRoutes.get('/:id', ...canView, async (req, res) => {
  ok(res, await getServiceView(param(req, 'id')));
});

adminServicesRoutes.post('/', ...canEdit, async (req, res) => {
  const body = parse(serviceCreate, req.body);
  await assertServiceNameFree(body.name);
  const [id, last] = await Promise.all([freeItemId(body.name), prisma.service.aggregate({ _max: { sortOrder: true } })]);
  await prisma.service.create({
    data: { id, name: body.name, image: body.image ?? null, active: body.active ?? true, sortOrder: (last._max.sortOrder ?? -1) + 1 },
  });
  await log(req, 'service.create', id, `Added service ${body.name}`);
  created(res, await getServiceView(id), Messages.serviceAdded(body.name));
});

/** Saves the new order of all services: { ids: [every service id, top first] }. */
adminServicesRoutes.put('/order', ...canEdit, async (req, res) => {
  const { ids } = parse(serviceOrder, req.body);
  const all = await prisma.service.findMany({ select: { id: true } });
  const known = new Set(all.map(s => s.id));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || ids.some(id => !known.has(id))) {
    throw badRequest(Messages.serviceOrderMismatch, 'order_mismatch');
  }
  await prisma.$transaction(ids.map((id, sortOrder) => prisma.service.update({ where: { id }, data: { sortOrder } })));
  await logActivity(actor(req), { action: 'service.reorder', entityType: 'service', summary: 'Changed the order of services' });
  ok(res, await listServices({ activeOnly: false }), Messages.servicesReordered);
});

adminServicesRoutes.patch('/:id', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const body = parse(servicePatch, req.body);
  const row = await getService(id);
  if (body.name !== undefined) await assertServiceNameFree(body.name, id);
  await prisma.service.update({ where: { id }, data: body });
  const name = body.name ?? row.name;
  let message: string = Messages.serviceSaved(name);
  if (body.name !== undefined && body.name !== row.name) {
    message = Messages.serviceRenamed(name);
    await log(req, 'service.update', id, `Renamed service ${row.name} to ${name}`);
  }
  if (body.active !== undefined && body.active !== row.active) {
    message = body.active ? Messages.serviceShown(name) : Messages.serviceHidden(name);
    await log(req, body.active ? 'service.show' : 'service.hide', id, `${body.active ? 'Showed' : 'Hid'} service ${name}`);
  }
  if (body.image !== undefined && body.image !== row.image) await log(req, 'service.update', id, `Changed the photo of ${name}`);
  ok(res, await getServiceView(id), message);
});

adminServicesRoutes.delete('/:id', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const row = await getService(id);
  await prisma.service.delete({ where: { id } });
  await log(req, 'service.delete', id, `Deleted service ${row.name}`);
  ok(res, { id }, Messages.serviceDeleted(row.name));
});

/* ─── Types (sub-services) ─── */

adminServicesRoutes.post('/:id/types', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const { name, image } = parse(typeCreate, req.body);
  const row = await getService(id);
  assertTypeNameFree(row, name);
  const typeId = await freeItemId(name);
  await prisma.subService.create({ data: { id: typeId, serviceId: id, name, image: image ?? null, sortOrder: nextOrder(row.subServices) } });
  await log(req, 'service.type.create', id, `Added type ${name} to ${row.name}`);
  created(res, await getServiceView(id), Messages.typeAdded(name, row.name));
});

adminServicesRoutes.patch('/:id/types/:typeId', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const typeId = param(req, 'typeId');
  const body = parse(typePatch, req.body);
  const row = await getService(id);
  const type = row.subServices.find(s => s.id === typeId);
  if (!type) throw notFound(Messages.typeNotFound);
  const name = body.name ?? type.name;
  if (body.name !== undefined) assertTypeNameFree(row, name, typeId);
  const photoChanged = body.image !== undefined && body.image !== type.image;
  await prisma.subService.update({ where: { id: typeId }, data: { name, ...(body.image !== undefined ? { image: body.image } : {}) } });
  if (name !== type.name) await log(req, 'service.type.update', id, `Renamed type ${type.name} to ${name} in ${row.name}`);
  if (photoChanged) await log(req, 'service.type.update', id, `Changed the photo of ${name} in ${row.name}`);
  ok(res, await getServiceView(id), name !== type.name ? Messages.typeRenamed(name) : Messages.typeSaved(name));
});

adminServicesRoutes.delete('/:id/types/:typeId', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const typeId = param(req, 'typeId');
  const row = await getService(id);
  const type = row.subServices.find(s => s.id === typeId);
  if (!type) throw notFound(Messages.typeNotFound);
  await prisma.subService.delete({ where: { id: typeId } });
  await log(req, 'service.type.delete', id, `Removed type ${type.name} from ${row.name}`);
  ok(res, await getServiceView(id), Messages.typeRemoved(type.name, row.name));
});

/* ─── Design levels ─── */

adminServicesRoutes.post('/:id/design-levels', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const body = parse(levelBody, req.body);
  const row = await getService(id);
  assertLevelNameFree(row, body.name);
  await prisma.designLevel.create({ data: { serviceId: id, key: freeLevelKey(row, body.name), ...body, sortOrder: nextOrder(row.designLevels) } });
  await log(req, 'service.level.create', id, `Added design level ${body.name} to ${row.name}`);
  created(res, await getServiceView(id), Messages.levelSaved(row.name, body.name));
});

adminServicesRoutes.patch('/:id/design-levels/:levelId', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const key = param(req, 'levelId');
  const body = parse(levelPatch, req.body);
  const row = await getService(id);
  const level = row.designLevels.find(l => l.key === key);
  if (!level) throw notFound(Messages.levelNotFound);
  if (body.name !== undefined) assertLevelNameFree(row, body.name, key);
  await prisma.designLevel.update({ where: { id: level.id }, data: body });
  const name = body.name ?? level.name;
  await log(req, 'service.level.update', id, `Changed design level ${name} of ${row.name}`);
  ok(res, await getServiceView(id), Messages.levelSaved(row.name, name));
});

adminServicesRoutes.delete('/:id/design-levels/:levelId', ...canEdit, async (req, res) => {
  const id = param(req, 'id');
  const key = param(req, 'levelId');
  const row = await getService(id);
  const level = row.designLevels.find(l => l.key === key);
  if (!level) throw notFound(Messages.levelNotFound);
  await prisma.designLevel.delete({ where: { id: level.id } });
  await log(req, 'service.level.delete', id, `Removed design level ${level.name} from ${row.name}`);
  ok(res, await getServiceView(id), Messages.levelRemoved(level.name, row.name));
});
