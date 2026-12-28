import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { env } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.js';
import { logLine } from '../lib/log.js';

/**
 * Pool settings from DATABASE_URL (mysql://user:password@host:3306/database). Prisma's CLI uses the
 * same URL. Short timeouts so a database outage answers "try again" in seconds, not after 20.
 */
function poolConfig(url: string) {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    connectionLimit: Number(u.searchParams.get('connection_limit') ?? 10),
    connectTimeout: 3_000,
    acquireTimeout: 5_000,
  };
}

type QueryEvent = { duration: number; query: string; params: string };
/** Extra listeners on every query (scripts/check-indexes.ts records them). */
export const queryListeners = new Set<(q: QueryEvent) => void>();
const watchQueries = env.NODE_ENV !== 'test' && (env.SLOW_QUERY_MS > 0 || process.env.RECORD_QUERIES === 'true');

/** One shared client (connection pool) for the whole server. Slow queries are logged (SLOW_QUERY_MS). */
export const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(poolConfig(env.DATABASE_URL)),
  ...(watchQueries ? { log: [{ emit: 'event' as const, level: 'query' as const }] } : {}),
});

if (watchQueries) {
  (prisma as unknown as { $on: (e: 'query', cb: (q: QueryEvent) => void) => void }).$on('query', q => {
    if (env.SLOW_QUERY_MS > 0 && q.duration >= env.SLOW_QUERY_MS) logLine('warn', 'slow_query', { ms: Math.round(q.duration), query: q.query.slice(0, 500) });
    queryListeners.forEach(l => l(q));
  });
}

export type Db = typeof prisma;
