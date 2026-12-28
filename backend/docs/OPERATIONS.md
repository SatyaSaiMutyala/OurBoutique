# Running the API safely (Phase 10)

How to keep the live server healthy: backups, logs, slow requests, and the checks that guard it.
Phase 11 (AWS) uses this as its checklist.

## Backups

**Every night** (database only — photos live in S3, which keeps its own copies when versioning is on):

```sh
# crontab -e on the server (02:30 India time = 21:00 UTC)
0 21 * * * cd /srv/ourboutique/backend && BACKUP_DIR=/var/backups/ourboutique BACKUP_KEEP_DAYS=14 BACKUP_S3_URI=s3://<backups-bucket>/db npm run db:backup >> /var/log/ourboutique-backup.log 2>&1
```

- `npm run db:backup` writes `backups/<database>-<UTC time>.sql.gz` (folder and files readable by the
  server user only), checks the file, copies it to S3 when `BACKUP_S3_URI` is set, and deletes local
  copies older than `BACKUP_KEEP_DAYS` (14).
- It uses `mysqldump --single-transaction`: a consistent copy, and customers can keep booking while it runs.
- The database password never appears on the command line (it goes through a private temp file).
- Keep the S3 backups bucket separate from the photos bucket, private, with a lifecycle rule (e.g. 90 days).

**Restore drill — once a month, and before you ever need it for real:**

```sh
# into a spare database, never the live one
DATABASE_URL=mysql://user:pass@host:3306/ourboutique_restore_test npm run db:restore -- backups/ourboutique-20270101-210000.sql.gz
```

It asks you to type the database name before replacing anything (`RESTORE_YES=yes` skips the
question in scripts). For a real restore: stop the API (`pm2 stop ourboutique-api`), restore, run
`npm run db:deploy` (applies any newer migrations), start the API.

## Logs and request ids

- Every answer carries **`X-Request-Id`** (nginx's id if it sends one). When someone reports a
  problem, ask for the time and, if possible, that id; search the logs for it.
- Production logs are one JSON object a line: `{"time":…,"level":"error","event":"request_failed","requestId":…,"path":…,"message":…,"stack":…}`.
  Events: `request_failed` (a 5xx), `database_unreachable`, `slow_request`, `slow_query`,
  `unhandled_rejection`, `uncaught_exception` (the process then exits and pm2 starts it again).
- The access log line has the request id and time: `1.2.3.4 <id> "GET /api/..." 200 512 34.1 ms "<agent>"`.
- Request bodies are never logged (they can hold OTPs and passwords).
- **Alert on** any `request_failed`, `database_unreachable` or `uncaught_exception` line
  (CloudWatch metric filter → email/SMS in Phase 11), and on `/api/health/ready` failing.

## Speed

- `SLOW_REQUEST_MS` (1000) and `SLOW_QUERY_MS` (300) log anything slower, with the request id.
- Every answer has `Server-Timing: app;dur=<ms>` (visible in the browser's Network tab).
- **Index check** — after a schema change, on a copy of the database with real-looking data:

  ```sh
  DATABASE_URL=mysql://…/copy SEED_ADMIN_PASSWORD=… npm run check:indexes
  ```

  It signs in as the seeded admin, customer and partner, calls every list in the API (plain, with a
  search, with filters), runs `EXPLAIN` on each SQL query and fails if one reads a big table with no
  usable index. Admin search boxes (“contains”) always read the whole table; that's listed, not failed,
  and is fine until a table has ~100k rows (then add MySQL full-text search).
  Last run (Phase 10): 327 different queries from 51 list routes — every one on a big table uses an index.

## Health

- `GET /api/health` — the process is up (for the load balancer).
- `GET /api/health/ready` — the database answers (503 otherwise). Use it for alerts.

## Security checks that run with the tests

`tests/security.test.ts` lists every route from the router itself and checks that:
- nothing outside the public list (health, login, config, services, boutiques, dresses) answers without a login;
- every `/admin` route refuses customer and partner tokens; `/me` refuses partners and admins; `/partner` refuses customers and admins;
- security headers are sent (no `X-Powered-By`; HSTS, CSP, nosniff);
- production settings are refused when unsafe (example JWT secret, localhost or http CORS sites, http public URL).

A new route that forgets its login check fails `npm test`.

## Limits

| What | Limit |
|---|---|
| All API calls | 300 a minute per IP |
| Login, OTP, refresh | 20 per 15 minutes per IP |
| OTP per phone | a new code every `OTP_RESEND_SECONDS`, `OTP_MAX_ATTEMPTS` tries per code |
| Admin password | 5 wrong in a row → the account waits 15 minutes (`login_locked`, `Retry-After`); a super admin setting a new password unlocks it |
| Uploads | 60 per 10 minutes per account; 8 MB a file; photos re-encoded (anything that isn't a real photo is refused) |
| JSON body | 1 MB |

## Websites (render.yaml)

Both static sites send a Content-Security-Policy (only their own scripts run; the website also allows
Razorpay checkout, Google Maps and Google Analytics; the admin panel Google Maps), HSTS,
`X-Frame-Options: DENY`, nosniff and a Permissions-Policy. The admin panel is also `noindex`.

## Website server (SEO)

`npm run site` (after `npm run build:site`, and `npm run build` in `web/`) serves the built website
with every page's `<head>` already filled in from admin → SEO: its own title, description, robots,
canonical address, the WhatsApp / Facebook preview (Open Graph) and Google's rich data (a boutique is a
ClothingStore with its address, hours and rating; a dress a Product with its price and stock). It also
answers `/robots.txt`, `/sitemap.xml` (live boutiques, dresses in the shop, categories, public pages)
and the admin's redirects (301 / 302, the query kept, visits counted). A boutique that isn't live, or a
page that doesn't exist, answers 404.

- **Env:** the API's own `.env` (the same database) plus `SITE_DIST_DIR` (default `../web/dist`) and
  `SITE_PORT` (default 4000). It runs beside the API as a second process (pm2: `pm2 start npm --name site -- run site`).
- **nginx:** the website's domain → `http://127.0.0.1:4000`; the API's domain stays on the API.
  ```
  server { server_name www.mystyleboutique.in; location / { proxy_pass http://127.0.0.1:4000; proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme; } }
  ```
- **Render:** the commented `my-style-boutique-site` service in `render.yaml`, instead of the static site.
- **Caching:** what it reads is kept for a minute after a visit asks for it (nothing on a timer), so an
  admin's change shows on the website within a minute; the sitemap for five minutes. Built
  `/assets/*` are cached for a year.
- **Database down:** pages still open with the website's built-in head (and the website loads as usual).
- **Without it** (the static Render site): everything works, but each page's head is set by the
  website's JavaScript, so WhatsApp / Facebook previews show the site's default text and there is no
  sitemap.
- **After going live:** admin → SEO → Website & Google tools: the website address, the Search Console
  code; then in Search Console send `https://<site>/sitemap.xml`.

## Mobile apps

- Login tokens are in the phone's secure storage (Keychain / Keystore).
- Release builds talk only to `https://` (Android release turns off plain http; iOS allows only local
  networking for development). `RELEASE_API_URL` in `mobile/*/src/config/env.ts` is the live API address.
- `android:allowBackup="false"`: the app's data isn't copied into phone backups.

## Maps and live tracking

The boutique's trip to the customer (home visit and delivery) is shared live, and addresses carry a
map pin. One Google key does all of it:

1. Google Cloud → APIs & Services → turn on **Maps SDK for Android**, **Maps JavaScript API**,
   **Places API (New)**, **Geocoding API** and **Routes API**; billing must be on (Google bills per
   call: routes when a live map opens and every 3 minutes while it stays open; places/geocoding only
   when she searches or drags the pin).
2. Credentials → create an API key. Restrict it: Android apps (`com.ourboutique.user`,
   `com.ourboutique.vendor` + the release SHA-1), iOS apps, and the two website addresses.
3. Admin panel → Settings → **Maps & live tracking** → paste the key. The apps get it from `/config`.
   Without a key everything still works: no map, typed addresses, the trip status without a map.
4. Android builds read the same key from `OB_MAPS_KEY` (a gradle property in
   `~/.gradle/gradle.properties`, or an environment variable). Never commit it.
5. After pulling: `cd mobile/user-app/ios && pod install`, and the same in `mobile/vendor-app/ios`
   (react-native-maps and geolocation were added).
6. Google Play: the partner app uses a **location foreground service** while a trip is on. In Play
   Console → App content → Sensitive permissions, declare it ("shares the boutique's location with the
   customer during a home visit or delivery trip, started by the partner") with a short video. No
   background-location permission is asked.
7. iPhone partner app: Background Modes → Location updates is on; App Store review needs the same
   reason in the review notes.

