import { createServer } from 'node:http';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';
import { errorFields, logLine } from '../lib/log.js';
import { createSiteApp } from './site.js';

/**
 * The website server (npm run site): the built website with each page's SEO head, robots.txt,
 * sitemap.xml and redirects. Runs beside the API (its own port); nginx / Render sends the website's
 * domain here. See docs/OPERATIONS.md → "Website server (SEO)".
 */
const { app } = createSiteApp({ distDir: env.SITE_DIST_DIR });
const server = createServer(app);
server.listen(env.SITE_PORT, () => {
  console.info(`OurBoutique website on http://localhost:${env.SITE_PORT} · serving ${env.SITE_DIST_DIR}`);
});

function shutdown(signal: string) {
  console.info(`${signal} received, shutting down the website server…`);
  server.close(async () => {
    await prisma.$disconnect().catch(() => undefined);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', err => logLine('error', 'unhandled_rejection', errorFields(err)));
process.on('uncaughtException', err => {
  logLine('error', 'uncaught_exception', errorFields(err));
  process.exit(1);
});
