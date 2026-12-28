import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/** Prisma CLI settings (migrate, seed, studio). The app itself connects in src/db/prisma.ts. */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Missing during `prisma generate` on a fresh checkout is fine; migrate commands need it.
    url: process.env.DATABASE_URL ?? '',
  },
});
