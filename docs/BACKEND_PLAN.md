# Backend plan — build locally, deploy to AWS later

Goal: one backend that the admin panel, customer website, customer app and partner app all use, with the
same live data. Everything is built and tested on this Mac first. Later it moves to AWS.

## Where things run

| | Local (now) | AWS (later) |
|---|---|---|
| API | Node 22 + Express on `localhost:5000` | EC2 server (pm2 + nginx + HTTPS) |
| Database | MySQL on this Mac | MySQL on the same EC2 server |
| Photos & files | `backend/uploads/` (same code path) | S3 bucket |
| Push notifications | logged to the console + saved in the DB | Firebase Cloud Messaging (FCM) |
| Payments | Razorpay **test** keys | Razorpay live keys |
| OTP | fixed test OTP | SMS provider (later) |

Switching from local to AWS is a change of `.env` values, not of code: storage, push and SMS each sit
behind one small service with a "local" and a "real" driver.

## Rules every phase follows

From the saved project rules:
- List APIs take query params (`?search=&status=&from=&to=&page=&limit=`) and do the filtering on the server. Default 15 a page.
- Every error comes back as `{ message }` in plain, friendly words, shown in the bottom-centre snackbar (admin, web, both apps).
- No polling and no timed API calls. Data loads when a screen opens, after the user's own action, or on pull-to-refresh. Other apps hear about changes through push.
- Redux Toolkit (RTK Query) in admin, web and both apps, with shimmer while loading. Its cache avoids repeat calls.
- The admin can see and change everything. Nothing the admin should control is hard-coded.
- Order of work in every phase: **API → admin panel → web → customer app → partner app**.
- The business rules live in `shared/contract` (lifecycle, pricing, settings). The backend uses the same file, so the server and the apps can't drift apart.

## Phase 0 — Foundation (backend only) · ✅ built 2026-12-25

1. Backend moves to TypeScript, so it imports `shared/contract` directly (lifecycle `nextStatus`, `quoteOrder`, `walletCredit`, …).
2. MySQL + Prisma: schema, migrations, and a seed that loads today's sample data (same boutiques, orders and customers the apps show now).
3. Response and error format, friendly messages, request validation (zod), and a shared list helper (search, filters, dates, 15 per page).
4. Login:
   - customers and partners: phone + test OTP → JWT (access + refresh token);
   - admins: email + password, with roles Super admin / Manager / Support;
   - a permission check on every route.
5. Services with local and real drivers: storage (disk / S3), push (log / FCM), SMS (test OTP / provider).
6. Activity log (who changed what) for admin actions.
7. Health check, request logging, rate limit on login and OTP.
8. API reference document.

Done when: the server starts, migrations and seed run, login works for all four kinds of user, and the tests pass.

## Phase 1 — Platform settings, admin users, services and design levels · ✅ built 2026-12-25

- **API:** settings (commission %, advance %, cash on delivery, vendor self-signup, dress approval, withdrawals per week, default dress commission, service radius, visit slots, **free bookings for new boutiques, commission on free bookings on/off, security deposit**); admin users and roles; services, sub-services and design levels (CRUD, on/off, order).
- **Admin:** Settings, Admin users and Services & designs pages use the API.
- **Web + apps:** read settings and the service list from the API instead of the built-in contract values.

## Phase 2 — Customers · ✅ built 2026-12-25

- **API:** OTP login, profile, addresses, saved boutiques; admin can list, search, add, edit and block customers.
- **Admin:** Customers list and detail.
- **Web + customer app:** login, profile, addresses and saved boutiques use the API.
- **Built:** tables `customer_addresses` and `saved_boutiques`; customers got `area`, `city` and `referralCode`. Website and app load the account once after login (shimmer on the website) and only call again when the customer changes something. A new number is asked for her name (website: a name step after the OTP; app: Set location). Orders, rewards and photos are still sample data, matched by mobile number, until Phases 4, 9 and uploads.
- **Customer app login:** kept in the phone's secure storage (react-native-keychain: iOS Keychain / Android Keystore, this device only), so a logged-in customer opens straight on Home; logout removes it.

## Phase 3 — Boutiques (partners) · ✅ built 2026-12-25

- **API:** partner sign-up (needs admin approval when self-signup is on; admin-only when it's off); admin creates, approves, rejects and blocks; boutique profile, timings, area; stitching prices and design charges (rate card); gallery photos (uploaded to S3); boutique list for customers with search and filters.
- **Admin:** Boutiques list, detail, approve/reject, Prices tab.
- **Web + customer app:** boutique list, detail, services and prices, gallery.
- **Partner app:** sign-up, login, profile, Pricing details, gallery upload.
- **Free bookings + security deposit (setup):** each boutique gets `bookingsDone`, `freeBookingsLeft` (copied from the setting when it is approved, so a later change of the setting doesn't take away what was promised; the admin can still change it per boutique), and a deposit record (`amount`, `status: not due · due · paid · waived · refunded`, `paidOn`, `method`). Admin boutique detail shows "Free bookings 2 of 3 left" and the deposit with **Mark paid / Waive / Refund** buttons; the Boutiques list filters by deposit status.
- **Built:** tables `boutiques`, `boutique_prices`, `boutique_design_charges`, `boutique_photos` (saved hearts now point at real boutiques). The seed adds the 8 sample boutiques with their prices, galleries and deposits (6 approved, 2 waiting). Photos are saved in the local uploads folder for now (S3 later); the apps' sample pictures are sent as `asset:<key>`. Website and customer app load the boutiques once at start (and when the app returns to the foreground or the customer pulls to refresh; the website re-checks on a page change after a minute) and each boutique's page when it opens. Partner app: real OTP login kept in secure storage, sign-up form → set-up checklist while waiting → Home once approved; Pricing details, gallery upload, the online switch and logout use the API. Bank, KYC and wallet are still sample data (Phases 5–6); orders are still sample data (Phase 4).

## Free bookings and security deposit — how it works (design)

| Setting (admin → Settings → New boutiques) | Default | Effect |
|---|---|---|
| Free bookings | 3 | A new boutique's first N delivered bookings |
| Take commission on free bookings | Off | Off: 0% on those N bookings. On: normal commission on them too |
| Security deposit | ₹2,000 | Due once the N free bookings are done (at approval when N = 0). 0 = no deposit |

1. **Phase 3** — boutique gets its free-booking count and deposit record (above).
2. **Phase 4** — when a boutique accepts a booking, the order stores `bookingNo` and its commission % from `commissionPctForBooking(bookingNo)` (shared/contract), so the bill never changes later. When the deposit is **due and not paid**, the boutique can finish orders it has but can't accept new ones; the partner app shows "Pay ₹2,000 security deposit to take new orders".
3. **Phase 5** — partner pays the deposit in the app with Razorpay (or the admin marks it paid in cash/bank); refund when a boutique leaves.
4. **Phase 6** — wallet credit uses the order's stored commission % (0 on free bookings); commission report shows "free booking" orders; the admin can also take the deposit from the wallet.
5. **Phase 8** — push to the partner: "1 free booking left", "Security deposit due", "Deposit received".

## Phase 4 — Tailoring booking and order lifecycle · ✅ built 2026-12-25

- **API:** book (free) with items, design levels, reference photo, notes, visit slot, coupon; accept/reject; cancel; reschedule; visit code check; measurements and fabric; custom design quote; work stages; handover; delivery confirmation; delivery partners for handover. Every status change goes through `shared/contract` `nextStatus`.
- **Admin:** Tailoring orders list and detail, step in on any order.
- **Web + customer app:** book, track, cancel, reschedule, see measurements.
- **Partner app:** incoming orders, accept, collect fabric and measurements, update stages, hand over.
- **Built:** tables `orders`, `order_items`, `order_events`, `delivery_agents`; the seed adds 2 delivery partners and the 18 sample orders. All four apps use the API: the demo timers are gone. No push yet (Phase 8), so each side sees the other's step when the app comes back to the foreground, on pull to refresh, or on a screen/page change when the orders are older than 30 s — never by polling. Payments are recorded as tests until Razorpay (Phase 5); the partner wallet stays sample data until Phase 6; coupons stay in shared/contract until Phase 9. The partner app never gets the customer's phone or visit code; the customer picks online or cash (cash only when the setting is on) for the balance in her app. Partner rejects need a reason.

## Phase 5 — Payments (Razorpay) · ✅ built 2026-12-27

- **API:** Razorpay order for the 40% advance and for the balance; signature check; Razorpay webhook as the final word; cash balance at delivery (only when cash is on); refunds on cancellation; payment records.
- **Admin:** Money → Payments, refunds.
- **Web + customer app:** Pay advance and Pay balance through Razorpay checkout (test mode).
- **Partner app:** sees advance paid and balance method; pays the security deposit in the app (Razorpay).
- **Built:** tables `payments` and `refunds`; `PAYMENTS_DRIVER=test|razorpay` (test = no keys, no money, the apps skip the checkout; production refuses it). Checkout → signature check → order moves on; the webhook finishes a payment the app couldn't, and tracks refunds. Cash at the door and admin-recorded payments are payment records too. Admin cancel refunds what was paid (advance first); Money → Payments lists every payment with Refund (super admins) and Try again for a failed refund; the Money cards "Collected online / Refunded / Cash collected" are live (commission, wallets and withdrawals stay sample until Phase 6). Website: Razorpay Standard Checkout (loaded only when paying). Customer app: `react-native-razorpay` 3 (needs `pod install` and a rebuild). Partner app: shows how the advance was paid, and a “Security deposit ₹2,000 due · Pay” card on Home and on a new request while it's due (`react-native-razorpay` 3 too — `pod install` and a rebuild); a double or late deposit payment is refunded by itself, and the admin can still mark it paid, waive or refund it. The seed adds payment records for the sample orders already paid.
- **To take real (test-mode) payments:** Razorpay Dashboard → API Keys → put `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `backend/.env` with `PAYMENTS_DRIVER=razorpay`; add the webhook (see backend/docs/API.md → Payments) and its secret in `RAZORPAY_WEBHOOK_SECRET`.

## Phase 6 — Commission, wallets and withdrawals · ✅ built 2026-12-28

- **API:** on delivery, credit the boutique wallet (`walletCredit`: online balance vs cash); commission records; withdrawal requests with the weekly limit; admin approve/pay/reject (money goes back on reject); wallet history.
- **Admin:** Money → Wallets, Withdrawals, Commission; Dashboard money cards.
- **Partner app:** Money screen, withdraw, history.
- **Built:** `boutiques.wallet_balance` and the bank account columns; tables `wallet_entries` (one per move, with the balance after it; one earning per order) and `withdrawals` (`WD1001`…, the bank account copied on). Every move goes through one function that locks the boutique's row, so two requests can't spend the same money. Delivery credits order value − commission (0 % on free bookings); a cash balance the boutique kept is taken off, so a wallet can go below 0 ("owes us"). Money leaves the wallet when the partner asks; the admin pays (records the UTR) or rejects (money back, doesn't count for the week). Weekly limit from Settings, week starts Monday (India time). The admin can adjust a wallet with a note and take the deposit from it (or refund it into it). Admin: Money → Overview cards, Withdrawals, Boutique wallets, Commission are live; the boutique page has a Wallet tab (requests, history, Adjust wallet) and the bank account in the edit form; Dashboard money cards and the Money menu badge come from the API. Partner app: Money screen (balance, chart, this month, withdraw, history 15 a page with Show more), a Bank account screen (also from Onboarding and Prices & bank). The wallet loads on opening, on pull to refresh, when an order is delivered and when the data is older than 30 s on a screen change — never by polling. The seed adds bank accounts for the approved boutiques, an opening balance (sample) and two sample withdrawals. Ready-made dress earnings joined the wallet in Phase 7; KYC stays sample.

## Phase 7 — Ready-made dresses · ✅ built 2026-12-25

- **API:** partner adds dresses (photos to S3, "your price"); customer price = price + that boutique's commission; dress approval when the setting is on; stock; dress orders (paid up front with Razorpay), pack → pickup → delivered; delivery partner assignment; boutique earning on delivery.
- **Admin:** Dresses, Dress orders, per-boutique dress commission.
- **Web + customer app:** Shop, cart, checkout, dress order tracking.
- **Partner app:** My products, dress orders, pack.
- **Built:** tables `dresses` (the boutique's price, MRP, sizes, stock, photos, approval, `live`), `dress_orders` (`SO2043`…, address and area copied on) and `dress_order_lines` (a copy of name, photo and both prices; `packed_at` per line); `payments.dress_order_id` and `wallet_entries.dress_order_id`. Customers pay the boutique's price + its dress commission (admin: per boutique, else the default in Settings). One order can hold several boutiques' dresses: each packs its own pieces; the admin assigns a delivery partner and records the pickup and the delivery, which puts each boutique's price × qty in its wallet. The stock is taken (row-locked) when the payment is confirmed; a dress that sold out meanwhile cancels and refunds the order by itself. Customers cancel while nothing is packed (full refund, stock back). Admin: Dresses (approve/reject with a reason, hide, edit, delete) and Dress orders (assign, packed, picked up, delivered, cancel + refund) are live, with menu badges; dress payments are in Money → Payments and dress earnings in the commission and wallet numbers; the customer list counts dress orders too. Website + customer app: the shop, bag, Buy Now and checkout (Razorpay) use the API; My orders shows dress orders with their steps and a Cancel button. Partner app: My products (photos uploaded first; add, edit, hide, delete; "Waiting for approval" / "Not approved" with the reason), Dress orders (only its own pieces) and Pack. Everything loads on opening, on pull to refresh, when the app comes back and on a screen change when older than 30 s — never by polling; the demo timers are gone. The seed adds the 10 sample dresses and 6 sample dress orders.

## Phase 8 — Push notifications (Firebase) · ✅ built 2026-12-25

- **API:** save each device's push token at login; send push on events (new booking, accepted, measurements done, advance due, out for delivery, delivered, withdrawal paid, new dress order, …); in-app notification list; admin broadcast ("Send notification" page).
- **Customer app + partner app:** Firebase setup for iOS and Android, permission prompt, open the right screen from a notification, refresh that screen's data.
- **Web + admin:** in-app notification list only (no browser push unless you ask).

- **Built:** `customers.push_on` and table `broadcasts`. Every event in Phases 4–7 now tells the other side (list in backend/docs/API.md → Devices); the message is written to the in-app list and pushed to the account's phones only after the request succeeded. Admin: a header bell (unread count, latest 15, opens the order / boutique / withdrawal) and Send notification (customers, boutiques or everyone, with the reach and the sent history) are live. Website: a bell next to the bag (desktop and phone) and a Notifications page (15 a page, mark read, "Order updates on my phone" switch). Customer app: asks permission after login, saves the phone's token, a push while open shows in the snackbar with "View", tapping one opens the order or dress order, and that data loads again; the Account switch is saved on the account. Partner app: the same, opening the order, the dress order to pack, My products, Money or Home. Logout removes the phone. Nothing polls: the count loads with the account and when the app/tab comes back.
- **To switch push on (once):**
  1. Firebase console → a project → add an Android app for each package (`android/app/build.gradle` → `applicationId`) and an iOS app for each bundle id. Put `google-services.json` in `mobile/<app>/android/app/` and `GoogleService-Info.plist` in `mobile/<app>/ios/<App>/` (add it to the app target in Xcode).
  2. iOS: Apple Developer → an APNs key (.p8) → upload it in Firebase → Project settings → Cloud Messaging. In Xcode → the app target → Signing & Capabilities → add **Push Notifications** (and Background Modes → Remote notifications is already in Info.plist). Then `cd ios && pod install` (the Podfile now uses dynamic frameworks, which React Native Firebase 27 needs).
  3. Server: Firebase → Project settings → Service accounts → Generate new private key; set `PUSH_DRIVER=fcm` and `FIREBASE_SERVICE_ACCOUNT_PATH=/path/to/that.json`.
  Without these files the apps build and run as before, without push.

## Phase 9 — Offers, content and reviews · ✅ built 2026-12-26

- **API:** coupons and rewards (scratch cards, referral); app content (banners, categories, FAQs, policies, support contacts, popular searches); ratings and reviews with admin hide/remove.
- **Admin:** Offers & rewards, App content, Reviews.
- **Web + apps:** read all of these from the API.
- **Built:** tables `coupons`, `app_content`, `scratch_cards`, `reward_entries`, `customers.rewardsBalance` and on `orders` the review state (`reviewHidden`, `reviewedAt`), `rewardsUsed` and `referrerId`. `/config` now carries the live coupons and the app content. Rewards (scratch cards, referrals, the team's adjustments) collect as a balance that comes off the stitching of her next booking as a "Rewards" line — paid by us, never from the boutique's earning — and come back if that booking is cancelled. A friend's referral code goes in the coupon box on a first booking; the friend is rewarded when it's delivered. A boutique's rating is the average of its visible reviews. Admin: Offers (coupons CRUD + reward settings), App content (all tabs saved to the API, photo uploads), Reviews (filters, hide/show, remove), a rewards card on the customer page. Website and customer app: coupons, Help FAQs, support contacts, policies, shop categories, popular searches and looks from the admin; the Rewards screen and scratch cards from the API; the Rewards line on bills; boutique reviews (15 a page, Show more). Partner app: Reviews from the API, partner support number from the admin. Banners are stored and served, but no app screen shows a banner slot yet.

## Phase 10 — Hardening · ✅ built 2026-12-26

Database indexes and slow-query check, response times, security review (auth, permissions, uploads, rate limits), backups, error monitoring, full end-to-end check of every flow in all four clients.

- **Built:** `npm run check:indexes` (EXPLAIN on every query the list APIs run: all 327 on big tables use an index; admin "contains" searches are listed as expected full reads) with response times (all lists under 20 ms on the seed). A request id (`X-Request-Id`) and `Server-Timing` on every answer; JSON logs in production with the id; slow-request and slow-query logs (`SLOW_REQUEST_MS`, `SLOW_QUERY_MS`); crash handlers. Security: `tests/security.test.ts` checks every one of the 166 routes for its login guard and the security headers; admin accounts lock for 15 minutes after 5 wrong passwords (table column `admin_users.failedLogins/lockedUntil`); uploads limited to 60 per 10 minutes per account; the server refuses unsafe production settings (example JWT secret, localhost/http CORS, http public URL); failed photo uploads now show their reason in the admin panel. Websites: Content-Security-Policy, HSTS and Permissions-Policy in render.yaml. Apps: release builds use the HTTPS API address. Backups: `npm run db:backup` (nightly cron, 14 days kept, optional S3 copy) and `npm run db:restore` (asks first), tested backup → restore with identical data. All four clients' test suites pass. See backend/docs/OPERATIONS.md.

## Phase 11 — Deploy to AWS (when you have the account)

1. EC2 server: Node 22, MySQL 8, nginx, pm2, HTTPS (Let's Encrypt), firewall.
2. S3 bucket for photos, with an IAM user that can only use that bucket.
3. Firebase project keys for production; Razorpay live keys; SMS provider for real OTP.
4. Migrate and seed the production database; daily database backups.
5. Admin panel and website builds pointed at the API URL (served from the same server, S3 + CloudFront, or Render).
6. Customer and partner app release builds pointed at the API URL (needs release signing).

## Before Phase 0 starts

- This Mac has the MariaDB 10.4 client (from XAMPP), not MySQL 8. AWS will run MySQL 8, so install **MySQL 8** locally to match it. MariaDB 10.4 would mostly work, but small differences show up later.
- Razorpay test keys (from a free Razorpay account) are needed by Phase 5.
- A Firebase project is needed by Phase 8.
- AWS is needed only in Phase 11. Until then, uploads go to the local folder.
