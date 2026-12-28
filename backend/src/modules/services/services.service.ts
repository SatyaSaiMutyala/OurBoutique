import { prisma } from '../../db/prisma.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DesignKind } from '../../generated/prisma/enums.js';
import type { ServiceDef } from '../../contract/index.js';
import { conflict, notFound } from '../../lib/ApiError.js';
import { Messages } from '../../lib/messages.js';

/** What the apps and the admin panel get: the contract's ServiceDef plus the photo. */
export type ServiceView = ServiceDef & { image: string | null };

const withChildren = {
  subServices: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
  designLevels: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
} satisfies Prisma.ServiceInclude;

type Row = NonNullable<Awaited<ReturnType<typeof findRow>>>;

const findRow = (id: string) => prisma.service.findUnique({ where: { id }, include: withChildren });

export function view(row: Row): ServiceView {
  return {
    id: row.id,
    name: row.name,
    image: row.image,
    active: row.active,
    subServices: row.subServices.map(s => ({ id: s.id, name: s.name, image: s.image })),
    designLevels: row.designLevels.map(l => ({ id: l.key, name: l.name, description: l.description, kind: l.kind })),
  };
}

/** Customers see active services only; the admin panel sees all. Both in the admin's order. */
export async function listServices(opts: { activeOnly: boolean; search?: string }) {
  const rows = await prisma.service.findMany({
    where: {
      ...(opts.activeOnly ? { active: true } : {}),
      ...(opts.search
        ? { OR: [{ name: { contains: opts.search } }, { subServices: { some: { name: { contains: opts.search } } } }] }
        : {}),
    },
    include: withChildren,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return rows.map(view);
}

export async function getService(id: string) {
  const row = await findRow(id);
  if (!row) throw notFound(Messages.serviceNotFound);
  return row;
}

export const getServiceView = async (id: string) => view(await getService(id));

export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'item';

/**
 * A new id for a service or a type. Booked items use these ids, so a service id and a type id
 * never repeat anywhere: blouse, kurthi, anarkali, … then anarkali-2.
 */
export async function freeItemId(name: string) {
  const base = slugOf(name);
  const [services, subs] = await Promise.all([
    prisma.service.findMany({ where: { id: { startsWith: base } }, select: { id: true } }),
    prisma.subService.findMany({ where: { id: { startsWith: base } }, select: { id: true } }),
  ]);
  const taken = new Set([...services, ...subs].map(r => r.id));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export async function assertServiceNameFree(name: string, exceptId?: string) {
  const all = await prisma.service.findMany({ select: { id: true, name: true } });
  if (all.some(s => s.id !== exceptId && same(s.name, name))) throw conflict(Messages.serviceNameTaken(name), 'service_name_taken');
}

export function assertTypeNameFree(row: Row, name: string, exceptId?: string) {
  if (row.subServices.some(s => s.id !== exceptId && same(s.name, name))) throw conflict(Messages.typeNameTaken(name), 'type_name_taken');
}

export function assertLevelNameFree(row: Row, name: string, exceptKey?: string) {
  if (row.designLevels.some(l => l.key !== exceptKey && same(l.name, name))) throw conflict(Messages.levelNameTaken(name), 'level_name_taken');
}

/** A design level key, unique within its service: basic, medium, heavy, … */
export function freeLevelKey(row: Row, name: string) {
  const base = slugOf(name);
  const taken = new Set(row.designLevels.map(l => l.key));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

export const nextOrder = (items: { sortOrder: number }[]) => items.reduce((m, i) => Math.max(m, i.sortOrder), -1) + 1;

export type LevelInput = { name: string; description: string; kind: DesignKind };
