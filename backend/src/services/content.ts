import { CONTENT_SECTIONS, DEFAULT_CONTENT, type AppContent, type ContentSection } from '../contract/index.js';
import { prisma } from '../db/prisma.js';
import type { Prisma } from '../generated/prisma/client.js';

/**
 * App content (admin → App content): one row per section in `app_content`. A section the admin never
 * saved is the default from shared/contract. Kept in memory (sent with every GET /api/config) and
 * dropped on save, like the settings.
 */
let cached: AppContent | null = null;

export async function appContent(): Promise<AppContent> {
  if (cached) return cached;
  const rows = await prisma.appContentSection.findMany();
  const saved = new Map(rows.map(r => [r.section, r.value]));
  const content = JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as AppContent;
  for (const key of CONTENT_SECTIONS) if (saved.has(key)) (content as Record<ContentSection, unknown>)[key] = saved.get(key);
  cached = content;
  return content;
}

export async function saveContentSection<K extends ContentSection>(section: K, value: AppContent[K]): Promise<AppContent> {
  const json = value as unknown as Prisma.InputJsonValue;
  await prisma.appContentSection.upsert({ where: { section }, create: { section, value: json }, update: { value: json } });
  cached = null;
  return appContent();
}

/** Tests clear the tables between runs. */
export function forgetContent() {
  cached = null;
}
