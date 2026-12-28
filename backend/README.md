# OurBoutique backend

Node 22 + Express 5 + TypeScript + Prisma 7 + MySQL. One API for the admin panel, customer website,
customer app and partner app. Plan: [../docs/BACKEND_PLAN.md](../docs/BACKEND_PLAN.md) · API: [docs/API.md](docs/API.md).

## First-time setup (local)

1. Install **MySQL 8** (same as AWS later) and create a database and user:
   ```sql
   CREATE DATABASE ourboutique CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'ourboutique'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL ON ourboutique.* TO 'ourboutique'@'localhost';
   ```
   For the database tests, also create `ourboutique_test` (grant the same user) and set `TEST_DATABASE_URL`.
2. `cp .env.example .env` and fill in `DATABASE_URL` and a random `JWT_ACCESS_SECRET` (the command is in the file).
3. `npm install` (also generates the Prisma client).
4. `npm run db:migrate` — creates the tables.
5. `npm run db:seed` — settings, the starting services and design levels, sample admins, customers and boutique owners (same as the apps' sample data). Running it again keeps what the admin changed.
6. `npm run dev` — API on http://localhost:5000/api

The admin panel, website and apps call `http://localhost:5000/api` by default (Android emulator:
`10.0.2.2`). Admin panel and website: set `VITE_API_BASE_URL` in their `.env` for another address.

Sample logins after seeding:
- Admin panel: `admin@mystyleboutique.in` (super admin), `ops@…` (manager), `support@…` (support) — password `SEED_ADMIN_PASSWORD`.
- Customer app / web: `9876543210` (Priya Sharma) — OTP `1234`.
- Partner app: `9848012345` (Lakshmi Devi, Sri Vani Boutique) — OTP `1234`.

## Scripts

| | |
|---|---|
| `npm run dev` | Start with auto-reload |
| `npm run check` | Type check + lint + tests |
| `npm test` | Tests (database tests run when `TEST_DATABASE_URL` is set) |
| `npm run build` / `npm start` | Production bundle in `dist/` / run it |
| `npm run db:migrate` | New migration from schema changes (development) |
| `npm run db:deploy` | Apply migrations (servers, AWS) |
| `npm run db:seed` | Sample data (production: only the first super admin) |
| `npm run db:studio` | Browse the database |

## Layout

```
prisma/            schema.prisma, migrations/, seed.ts
src/
  app.ts           Express app (security headers, CORS, JSON, routes, errors)
  server.ts        starts the server, clean shutdown
  routes.ts        every module under /api
  config/env.ts    .env, checked at start-up
  contract/        copy of shared/contract (node scripts/sync-contract.mjs)
  db/prisma.ts     database client
  lib/             errors, friendly messages, validation, list params, phone, tokens, roles
  middlewares/     sign-in & permissions, error handler, rate limits
  services/        storage (local | s3), push (log | fcm), sms (test | provider), uploads, notify, activity, settings
  modules/<name>/  routes (+ service, schemas) per feature
tests/             unit, HTTP and database tests
```

## Local now → AWS later

Only `.env` changes: `STORAGE_DRIVER=s3` (+ `AWS_REGION`, `S3_BUCKET`), `PUSH_DRIVER=fcm`
(+ `FIREBASE_SERVICE_ACCOUNT_PATH`), `OTP_DRIVER=provider`, `TRUST_PROXY=true` behind nginx,
`NODE_ENV=production`, and the server's `DATABASE_URL`. Run `npm run db:deploy` on the server.
