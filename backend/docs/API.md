# OurBoutique API — Phases 0 to 10

Base URL: `http://localhost:5000/api` (local). All bodies are JSON unless noted.

## Response format

| | |
|---|---|
| One thing | `{ "data": { … }, "message"?: "Saved." }` |
| A list | `{ "data": [ … ], "meta": { "page": 1, "limit": 15, "total": 31, "totalPages": 3 } }` |
| An error | `{ "message": "Enter a valid 10-digit mobile number.", "code": "validation_failed", "fields"?: { "phone": "…" } }` |

Every answer has `X-Request-Id` (quote it when reporting a problem) and `Server-Timing: app;dur=<ms>`. A `429` has `Retry-After` (seconds); a locked admin login is `429 login_locked`. Running the server: see `docs/OPERATIONS.md`.

Show `message` in the snackbar as-is: it is always a plain, friendly sentence. Use `fields` to mark
form fields. `code` is stable and meant for app logic (e.g. `session_expired` → refresh or log in).

Common codes: `validation_failed` 422 · `unauthorized` 401 · `session_expired` 401 · `forbidden` 403 ·
`wrong_app` 403 · `account_blocked` 403 · `not_found` 404 · `already_exists` 409 · `too_many_requests` 429
(`Retry-After` header) · `unavailable` 503 · `internal_error` 500.

## List params (every list API)

`?search=priya&from=2026-12-01&to=2026-12-25&sort=-createdAt&page=2&limit=15` plus each list's own
filters (e.g. `status=pending`). Dates are whole days in India time; `to` is included. Default 15 a
page, at most 100. All filtering happens on the server.

## Sign-in

Send `Authorization: Bearer <accessToken>`. Access tokens last 15 minutes; when an API answers
`session_expired`, call `/auth/refresh` once with the refresh token, then retry. If that fails too,
show the login screen. Refresh tokens rotate: always store the new one.

| Method | Path | Who | Body → `data` |
|---|---|---|---|
| POST | `/auth/otp/request` | customer & partner apps | `{ phone, app: "customer" \| "partner" }` → `{ phone, expiresInSeconds, resendInSeconds, testOtp? }` |
| POST | `/auth/otp/verify` | customer & partner apps | `{ phone, app, code }` → `{ accessToken, expiresIn, refreshToken, refreshExpiresAt, isNew, account }` |
| POST | `/auth/admin/login` | admin panel | `{ email, password }` → tokens + `account` (with `role`, `access`) |
| POST | `/auth/refresh` | all | `{ refreshToken }` → new tokens |
| POST | `/auth/logout` | all | `{ refreshToken?, deviceToken? }` → `null` |
| GET | `/auth/me` | all | → `account` |

- Phone numbers may be typed any common way (`98765 43210`, `+91-98765-43210`); stored as `+919876543210`.
- OTP: 4 digits, valid 5 minutes, 30 s between requests, 5 per hour, 5 wrong tries. `testOtp` is only sent with the test OTP outside production.
- Partner app: a new number becomes a `pending` boutique account (admin approval needed) when self-signup is on; otherwise it is refused.
- Blocked customers, blocked/rejected boutiques and switched-off admins are stopped at once, even with an old token.

Admin access is per module, None / View / Edit (`shared/contract/adminAccess.ts`); `account.access`
is the signed-in admin's, re-read on every request. The role is the starting template: `manager`
(everything Edit; money and settings View; no admin users or activity log), `support` (View, reviews
Edit; no admin users or activity log). A super admin can change any module for any admin; a
`superAdmin` always has everything, and Admin users is at most View for anyone else.

## Devices (push notifications)

| Method | Path | Body |
|---|---|---|
| POST | `/devices` | `{ token, platform: "ios" \| "android" \| "web" }` — after login and whenever Firebase gives a new token |
| DELETE | `/devices/:token` | stop push on this device |

Logout (`POST /auth/logout`) also takes `deviceToken`: the phone stops getting that account's pushes
(the refresh token names the account, so it works without the access token too).

**Push (Phase 8).** `PUSH_DRIVER=log` (default; nothing leaves the server, the last 100 are kept for
tests) or `fcm` with `FIREBASE_SERVICE_ACCOUNT_PATH` (the Firebase service-account JSON). Every push is
also a row in the in-app list. Pushes go out only after the request has succeeded, so a failed or
rolled-back action tells nobody. A customer can turn phone pushes off (`PATCH /me/profile { pushOn }`);
the in-app list still fills. `data` is `{ kind, id? }` (`PushData` in shared/contract): `order`,
`dressOrder`, `dress`, `wallet`, `boutique`, `broadcast`.

| Event | Who hears |
|---|---|
| New booking | the boutique |
| Accepted / not accepted, measurements done (pay the advance), each work stage, ready, out for delivery | the customer |
| Advance paid, delivered (earning into the wallet), cancelled | the boutique (and the customer when she didn't do it) |
| Home visit moved (by the customer or the team) | the other side |
| Approved, rejected, 1 free booking left, deposit due / received / not needed | the boutique |
| New boutique to approve, withdrawal to pay, dress to approve | every active admin |
| Withdrawal paid / not paid; dress approved / not approved | the boutique |
| New dress order (each boutique its own pieces), packed, on the way, delivered, cancelled, sold out | the boutiques and the customer |
| Admin broadcast | customers, boutiques or everyone |

## Notifications (in-app list)

| Method | Path | |
|---|---|---|
| GET | `/notifications` | list params + `unread=true` |
| GET | `/notifications/unread-count` | `{ unread }` for the bell badge |
| POST | `/notifications/:id/read` | |
| POST | `/notifications/read-all` | |

Web + admin show this list behind the header bell; the unread count loads with the account and when
the tab comes back (never on a timer).

## Uploads (photos & files)

`POST /uploads` — `multipart/form-data` with `file` and `purpose`. Photos (JPG, PNG, WebP, HEIC, up to
8 MB) are turned upright, resized and saved as WebP. PDFs only for `document`.
→ `{ id, url, mime, size, width, height, purpose, createdAt }`. `DELETE /uploads/:id` (owner or admin).

| purpose | who |
|---|---|
| `avatar` | everyone |
| `reference-photo` | customers, admins |
| `boutique-gallery`, `boutique-cover`, `dress-photo`, `fabric-photo`, `document` | partners, admins |
| `banner` | admins |
| `service-photo` | admins (Services & designs: a service's or a type's photo) |

## Settings and services for the apps (Phase 1, no login)

| Method | Path | Returns |
|---|---|---|
| GET | `/config` | `{ settings, services, coupons, content, seo }` — what the website and apps load at start, on returning to them and on pull-to-refresh (never on a timer). `seo` = `{ settings, pages }` (admin → SEO) |
| GET | `/seo` | `{ settings, pages }` — the website's SEO (site name, default description, share picture, Google tools, each page's title / description). Cached 60 s by browsers |
| GET | `/settings` | the settings alone: `commissionPct`, `advancePct`, `homeVisitFee`, `freeVisitFrom`, `fastrackFee`, `designChangeFrom`, `cashOnDelivery`, `vendorSelfSignup`, `dressApproval`, `withdrawalsPerWeek`, `defaultDressCommissionPct`, `serviceRadiusKm`, `visitSlots`, `referralReward`, `scratchMin`, `scratchMax` |
| GET | `/services?search=` | active services in the admin's order: `{ id, name, image, active, subServices: [{ id, name }], designLevels: [{ id, name, description, kind }] }` — `kind` is `included`, `extra` or `quote` |

The apps put the answer into `shared/contract` with `applyAppConfig`, so every price helper uses the admin's values.
`coupons` are the ones customers can use now (on, not expired); `content` is the App content below (Phase 9).

## The customer's account (Phase 2, customer login)

Website + customer app. Every call needs a customer token (`Authorization: Bearer …`); another kind of account gets 403 "This account can’t use this app."

| Method | Path | Body / returns |
|---|---|---|
| GET | `/me/profile` | `{ id, phone, name, email, area, city, referralCode, joinedOn }` — `phone` is 10 digits; `name` is `null` until she adds it (first login) |
| PATCH | `/me/profile` | `{ name?, email?, area?, city? }` — `email: ""` removes it; the phone can't be changed here. Her first name gives her referral code ("PRIYA123") the first time she saves it. |
| GET | `/me/addresses` | her addresses, default first: `{ id, label: Home\|Work\|Other, flat, line1, area, city, pincode, isDefault }` |
| POST | `/me/addresses` | `{ label?, flat?, line1, area, city, pincode (6 digits), isDefault? }` → 201. The first one is the default; `isDefault: true` moves the default. At most 10 (409). |
| PATCH | `/me/addresses/:id` | any of the fields. `isDefault: false` on the default is ignored (one address is always the default). |
| DELETE | `/me/addresses/:id` | removing the default makes the oldest other one the default |
| GET | `/me/saved-boutiques` | boutique ids, newest first |
| PUT / DELETE | `/me/saved-boutiques/:boutiqueId` | save / unsave (saving twice is fine); returns the ids. At most 200. |

A blocked customer gets 403 `account_blocked` on every call (and can't ask for an OTP); the apps sign her out with that message.

## Boutiques for customers (Phase 3, no login)

Only approved boutiques show. Photos are a URL, or `asset:<key>` for pictures bundled in the apps
(sample boutiques: `asset:cover/sri-vani`, `asset:gallery/redBlouse`, `asset:person/lakshmi`).

| | | |
|---|---|---|
| GET | `/boutiques?search=&styles=blouse,gown&ids=&fastrack=1&visitToday=1&topRated=1&offers=1&sort=recommended\|top\|nearest&lat=&lng=&page=&limit=` | 15 a page. `recommended` = taking orders first, then nearest; `top` = best rated; `nearest`. `styles` and `search` only count services the admin still offers. With `lat`/`lng` only boutiques within the service radius show; distances are from the city centre otherwise. Each item: `{ id, name, tagline, address, area, city, tags, styles, rating, reviewsCount, distanceKm, priceFrom, sameDayVisit, fastrack, offer, deliveryDays: { min, max }, image, online, ownerName, ownerAvatar, since, ordersDone, onTimePct, rateCard: { prices, designCharges } }` |
| GET | `/boutiques/:id` | the same plus `about`, `timings: { opensAt, closesAt, closedOn }` and `gallery: [{ id, url, caption }]`. Not approved (or removed) → 404 |

Saving a boutique that isn't live → 404.

## The partner's boutique (Phase 3, partner login)

A new number signs in with an OTP (`app: "partner"`) when self-signup is on (otherwise 403
`partner_not_registered`) and starts as `pending`. A rejected partner gets 403 `account_rejected`
with the reason; a blocked one `account_blocked`.

| | | |
|---|---|---|
| GET | `/partner/boutique` | `{ status: pending\|approved\|rejected\|blocked, boutique }` — `boutique` is null until the sign-up form is sent; otherwise everything the admin sees (code, phone, timings, rate card, gallery, free bookings, deposit) |
| POST | `/partner/boutique` | sign-up: `{ name, ownerName, address, area, pincode?, tagline?, about?, … }`. Waits for approval. Name already used → 422 on `name`; sent twice → 400 `boutique_exists` |
| PATCH | `/partner/boutique` | any profile field, plus `online`. `online: true` before approval → 400 `not_approved` |
| GET / PUT | `/partner/prices` | the whole rate card `{ prices: { itemId: ₹ }, designCharges: { serviceId: { levelId: ₹ } } }`; anything left out is no longer offered. Unknown items or levels → 422 |
| GET | `/partner/photos` | the gallery, in order |
| POST | `/partner/photos` | multipart `file` (JPEG, PNG, WebP or HEIC; at most 30 photos) + `caption?` |
| PATCH | `/partner/photos/:id` | `{ caption }` |
| PUT | `/partner/photos/order` | `{ ids: [...] }` the new order |
| DELETE | `/partner/photos/:id` | removes the photo and its file |

## Tailoring orders — customer (Phase 4, customer login)

Booking is free. Every status change follows `nextStatus` in shared/contract; a step that doesn't fit
the order's status → 409 `wrong_status` with a sentence for the snackbar. Payments are recorded as
tests until Razorpay (Phase 5).

| | | |
|---|---|---|
| GET | `/me/orders?status=a,b&search=` | her orders, newest first (list params; the apps ask for up to 100) |
| GET | `/me/orders/:id` | one order: items, bill, visit, visit code, measurements, boutique (name, owner, phone, picture), delivery, events |
| POST | `/me/orders/coupon` | `{ code, stitching }` → `{ code, discount }`; unknown or not allowed → 422 with the reason |
| POST | `/me/orders` | `{ boutiqueId, items: [{ itemId, person, designLevelId?, qty? }], visit: { date: YYYY-MM-DD, time: "5:00 PM" }, fastrack?, couponCode?, addressId, notes?, referencePhoto? }` (photo = an upload's url from `POST /uploads` with purpose `reference-photo`). Prices come from the boutique's rate card; an offline boutique → 400 `boutique_offline`; a slot outside the settings → 422 |
| POST | `/me/orders/:id/cancel` | `{ reason? }` — before the work starts |
| POST | `/me/orders/:id/reschedule` | `{ date, time }` — before the visit |
| POST | `/me/orders/:id/checkout` | `{ part: advance\|balance }` → `CheckoutView` (shared/contract payments.ts): a Razorpay order for what is due now (advance after measurements, balance once out for delivery). Opening it again within 30 min reuses the same Razorpay order. Nothing due → 409 |
| POST | `/me/orders/:id/checkout/verify` | `{ gatewayOrderId, gatewayPaymentId, signature, via? }` — what Razorpay checkout returned. The signature is checked first (wrong → 400 `payment_not_verified`); then the order moves on. Safe to send twice. A payment that lands after the order was cancelled is refunded by itself |
| POST | `/me/orders/:id/pay` | cash only: `{ part: "balance", method: "cash" }` (when the `cashOnDelivery` setting is on; it becomes a cash payment record on delivery). Anything online → 400 `use_checkout` |
| POST | `/me/orders/:id/confirm-delivery` | `{ rating?, review? }` — she has it; the order is delivered |
| POST | `/me/orders/:id/rate` | `{ rating 1–5, review? }` once delivered |

## Tailoring orders — partner (Phase 4, partner login)

All need an approved boutique (403 `partner_pending` while waiting). The partner never gets the
customer's phone or the visit code. Each order carries `earning { bookingNo, commissionPct,
commission, partnerEarning, freeBooking }` once accepted.

| | | |
|---|---|---|
| GET | `/partner/orders?status=a,b&search=` | the boutique's orders, newest first |
| GET | `/partner/orders/:id` | one order |
| POST | `/partner/orders/:id/accept` | stores `bookingNo` and the commission % for it (0 on a free booking unless `commissionOnFreeBookings`). Deposit due and not paid → 403 `deposit_due` "Pay your ₹2,000 security deposit to take new orders…" |
| POST | `/partner/orders/:id/reject` | `{ reason }` (at least 3 letters) |
| POST | `/partner/orders/:id/visit-code` | `{ code }` — checks the code the customer shows at the door; wrong → 422 |
| POST | `/partner/orders/:id/measurements` | `{ code, people: [{ person, values: (number\|null)[8] }], fabricNote?, quotes?: { itemId: ₹ } }` — the quotes price custom designs; the advance becomes due |
| POST | `/partner/orders/:id/stage` | `{ status: cutting\|stitching\|finishing\|ready }` — same stage → 400 `stage_same` |
| POST | `/partner/orders/:id/handover` | `{ by: "self" }` or `{ by: "agent", agentId }` (an inactive partner → 400 `agent_inactive`); out for delivery |
| GET | `/partner/delivery-agents` | our delivery partners on duty |
| POST | `/partner/deposit/checkout` | Razorpay checkout (`CheckoutView`) for the security deposit, once the free bookings are used up. Not due → 400 `deposit_not_due` |
| POST | `/partner/deposit/checkout/verify` | `{ gatewayOrderId, gatewayPaymentId, signature }` — signature checked, deposit marked paid (method razorpay); answers `{ status, boutique }` like GET `/partner/boutique`. Paid twice, or after the admin marked it paid → refunded by itself |
| POST | `/partner/orders/:id/trip` | "Start trip": the home visit (`accepted`) or the delivery (`outForDelivery`); answers `{ order, tripToken }`. Already going → the same trip, a new token, no second push. Not the time for one → 400 `trip_not_now` |
| POST | `/partner/orders/:id/trip/reached` | `{ lat, lng, accuracy }` — within 200 m of her pin (50 m accuracy credit) ends the trip as reached; farther → 400 `too_far` "You are 1.2 km from the customer…"; no reading → 400 `needs_location` |
| POST | `/partner/orders/:id/trip/stop` | ends the trip without reaching (location sharing stops) |
| POST | `/trips/location` | the Android background service: `Authorization: Bearer <tripToken>`, `{ lat, lng, accuracy }` → `{ active }`; `active: false` or 401 → the phone stops sending |

While `deliveryPartners` is off (Settings) the handover is always the boutique itself and
`/partner/delivery-agents` answers 403 `delivery_partners_off`.

## Payments (Phase 5)

Online payments go through **Razorpay**. `PAYMENTS_DRIVER` in `.env` picks how:

- `test` (default, local): no keys, no money. `checkout` answers `gateway: "test"`; the apps skip the
  checkout and send `testCheckoutResult(checkout)` (signature `"test"`). Refused in production.
- `razorpay`: `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` (use `rzp_test_…` keys until going live). The
  website opens Razorpay Standard Checkout; the customer app opens the native SDK (`react-native-razorpay`).

Each try is a payment record (`created` → `paid` or `failed`). Cash at the door and payments an admin
records are records too (`gateway: cash | manual`). Refunds go back through Razorpay (test payments are
refunded at once; cash and recorded payments are only recorded).

| | | |
|---|---|---|
| POST | `/payments/razorpay/webhook` | no login; `X-Razorpay-Signature` over the raw body with `RAZORPAY_WEBHOOK_SECRET`. Handles `payment.authorized` / `payment.captured` / `order.paid` (marks paid if the app never came back), `payment.failed`, `refund.processed`, `refund.failed` (the money is held back again so the admin can retry). Bad signature → 400 |

Razorpay Dashboard → Webhooks: URL `https://<api>/api/payments/razorpay/webhook`, the events above.
Locally, Razorpay can't reach `localhost`: the checkout's signature is enough to finish a payment; use a
tunnel (e.g. ngrok) only to try the webhook.

## Wallet and withdrawals (Phase 6)

A boutique has one wallet (₹, can go below 0). Every change is a history entry with the balance after it:
`earning` (a delivered order: order value − commission; a cash balance the boutique kept is taken off),
`withdrawal` (money leaves when the partner asks), `withdrawalReturned` (a rejected withdrawal),
`deposit` (security deposit taken from / refunded to the wallet) and `adjustment` (by the admin, with a note).
Each order is credited once. Withdrawals go to the boutique's own bank account (copied onto the request),
at most `withdrawalsPerWeek` (Settings) a week; the week starts Monday 00:00 India time and rejected ones
don't count.

| | | |
|---|---|---|
| GET | `/partner/wallet` | partner (approved) — `WalletSummary`: `balance`, `withdrawalsThisWeek`, `withdrawalsPerWeek`, `resetsOn`, `processing`, `bank`, `today`, `month`, `months` (last 6) |
| GET | `/partner/wallet/entries?kind=&page=&limit=` | partner (approved) — history, 15 a page, newest first |
| POST | `/partner/wallet/withdraw` | partner (approved) — `{ amount? }` (default: everything). `{ withdrawal, wallet }`. Empty wallet → 400 `wallet_empty`; no bank → 400 `bank_missing`; more than the balance → 400 `withdraw_too_much`; limit used → 400 `withdraw_limit` ("next from Mon, …") |
| GET / PUT | `/partner/bank` | partner (any status) — `{ holder, name, account (9–18 digits), ifsc (HDFC0001234) }`; spaces are removed and the IFSC upper-cased |

## Ready-made dresses (Phase 7)

A boutique sells its own dresses in "Shop Now". It sets **its price** (`vendorPrice`, what it receives);
customers pay that + the boutique's dress commission (`dressCommissionPct` on the boutique, else
`defaultDressCommissionPct` from Settings), rounded to the rupee. Free delivery, no platform fee. When
`dressApproval` is on, new dresses (and rejected ones that are changed) wait for the admin. A dress is
`pending`, `rejected`, `hidden` (the boutique's switch) or `live`; `soldOut` (live, stock 0) is a filter.
Photos: upload each first (`POST /uploads`, purpose `dress-photo`), then send their ids in `photos`
(or URLs the dress already has, to keep them). Sample dresses use `asset:product/<key>`.

One dress order (`SO2043`…) can hold dresses of several boutiques. It is paid in full up front
(Razorpay), then: `placed` → each boutique packs its own pieces → `packed` (all packed) → `shipped`
(our delivery partner picked it up) → `delivered` (each boutique's wallet gets its price × qty, an
`earning` entry with the order). The stock is taken when the payment is confirmed; a dress that sold out
meanwhile cancels the order and refunds it by itself. The customer can cancel while nothing is packed
(full refund, the stock goes back). A checkout she didn't finish (`unpaid`) is never listed.

| | | |
|---|---|---|
| GET | `/dresses?search=&categoryId=&boutiqueId=&ids=a,b&sizes=M,L&minPrice=&maxPrice=&inStock=true&sort=popular\|newest\|priceLow\|priceHigh\|rating` | no login — live dresses of live boutiques, sold-out last; `DressView` (price = what customers pay) |
| GET | `/dresses/:id` | no login |
| GET | `/me/dress-orders?status=active\|past` | customer — her paid orders, newest first |
| GET | `/me/dress-orders/:id` | customer |
| POST | `/me/dress-orders` | customer — `{ lines: [{ dressId, size, qty (1–10) }], addressId }`: priced by the server, then the checkout (`{ order, checkout }`). Gone / size gone / too few left → 400 with the dress named |
| POST | `/me/dress-orders/:id/checkout` | customer — the checkout again (closed without paying) |
| POST | `/me/dress-orders/:id/checkout/verify` | customer — `{ gatewayOrderId, gatewayPaymentId, signature }` → the placed order ("Payment successful · Order #SO2043 placed."), or cancelled + refunded when a dress sold out |
| POST | `/me/dress-orders/:id/cancel` | customer — `{ reason? }`; only while nothing is packed (400 `dress_order_cant_cancel`) |
| GET | `/partner/dresses?search=&status=live\|hidden\|pending\|rejected\|soldOut&categoryId=` | partner (approved) — `PartnerDressView`: `vendorPrice`, `commissionPct`, `status`, `live`, `rejectReason`, `sold` |
| GET / POST | `/partner/dresses[/:id]` | partner (approved) — `{ name, categoryId, vendorPrice, mrp?, sizes, stock, fabric?, description?, photos, live? }` (201) |
| PATCH | `/partner/dresses/:id` | partner (approved) — only what changed; `{ live }` alone shows or hides it |
| DELETE | `/partner/dresses/:id` | partner (approved) — orders keep their copy (name, photo, prices) |
| GET | `/partner/dress-orders?status=topack\|active\|past&search=` | partner (approved) — only its own pieces, their `total`, its `earning`, the customer's first name and area |
| GET | `/partner/dress-orders/:id` | partner (approved) |
| POST | `/partner/dress-orders/:id/pack` | partner (approved) — its pieces are packed ("…our delivery partner will pick it up." or "…once the other boutique packs its part.") |

## Offers, rewards, content and reviews (Phase 9)

**Coupons** are checked by the server when she books (`couponCode` on `POST /me/orders`, or `POST /me/orders/coupon`
to try one). A **friend's referral code** works in the same box on her **first booking only**: she gets
`referralReward` off; her own code → 422 ("That’s your own referral code…"); after a first booking → 422. The
friend gets the same amount into her rewards when that order is delivered (and a notification).

**Rewards** collect as `rewardsBalance` and come off the stitching of her next booking by themselves
(`bill.rewards`, after the coupon; at most the stitching left). We pay them, like coupons: the boutique's
earning doesn't change. A cancelled booking gives them back. Rating a delivered order gives one scratch card
(`scratchMin`–`scratchMax`, hidden until scratched).

| Method | Path | |
|---|---|---|
| GET | `/me/rewards` | customer — `{ balance, totalWon, cards: [{ id, orderId, amount (0 until scratched), scratched, createdAt }], referralCode, referralReward, referrals, entries }`; `entries` = her latest 20 moves, newest first: `{ id, kind: scratch\|referral\|used\|returned\|adjustment, amount (minus = used), orderId, note, createdAt }` |
| POST | `/me/rewards/cards/:id/scratch` | customer — the same view; "You won ₹75 · it comes off your next booking." Already scratched → 409 |
| GET | `/boutiques/:id/reviews?page=&limit=` | no login — the reviews customers see (hidden ones never), newest first, 15 a page: `{ orderId, boutique, customerName ("Priya S."), rating, text, title, hidden, createdAt }`; `meta.summary` = `{ rating, count, stars: { 1…5 } }` |
| GET | `/partner/reviews?page=&limit=` | partner — the same for her own boutique |

The boutique's `rating` and `reviewsCount` are the average and count of the visible reviews: they change when a
customer rates, and when the team hides or removes a review.

**App content** — `GET /config` → `content`: `banners`, `shopCategories`, `looks`, `popularSearches`, `faqs`
(`app: customer|partner`; answers may use `{advancePct}`-style settings), `support` (`phone`, `email`,
`whatsapp`, `partnerPhone`) and `policies` (`terms`, `privacy`, `refunds`). Limits: `CONTENT_LIMITS` in shared/contract.

## Live updates and trips (WebSocket)

One socket.io server at `/socket.io` beside the API (`contract/live.ts`, `contract/trips.ts`). The
handshake sends `auth: { token }` (the access token); expired → `connect_error` `session_expired`,
the apps renew once and connect again. Each account joins its own room.

- `changed` `{ tags, id?, everyone? }` — the server only says what changed (orders, wallet, config…);
  the apps ask the API again. Merged for 150 ms. `everyone` (an admin's save) → each phone asks within
  a few seconds of each other.
- Trips, only between Start trip and Reached / End (capped at 6 h):
  - `trip:send` `{ orderId, lat, lng, accuracy }` (iPhone partner app, every 4 s while moving, 12 s
    heartbeat standing still) → ack `{ ok, active }`. Android sends the same over POST `/trips/location`.
  - `trip:watch` `{ orderId }` — the customer for her own order, an admin for any → ack
    `{ ok, trip, pin }` with the newest point; then `trip:point` `{ orderId, lat, lng, accuracy, at }`
    to everyone watching. `trip:unwatch` leaves.
  - `trip:changed` `{ orderId }` — started, reached or ended: reload the order.
  - Saved to the database at most every 10 s; a point is "stale" after 35 s.
- Order views carry `visit.pin` (her address's map pin, or null) and `trip` (the open trip, or null).
- Addresses take `latitude` and `longitude` together (both or neither → 422).

## Admin

Access in the table below, by module (refused → 403 `no_access` "You don’t have access to this. Ask
a super admin if you need it."): `view` = View on that row's module (Customers, Boutiques, Tailoring
orders, Money for payments, refunds, wallets and withdrawals, …) and `*.manage` / `*.send` /
`reviews.moderate` = Edit on it. Exceptions: GET `/admin/settings` and `/admin/services` are open to
every admin (the panel needs them; the apps get the same publicly); order actions, reschedule
included, are Tailoring orders Edit; a customer's rewards adjustment is Money Edit; the delivery
partner list opens with Delivery partners View or Tailoring orders Edit (the handover picker);
`activity.view` = Activity log View.

| Method | Path | Permission |
|---|---|---|
| GET | `/admin/activity` | `activity.view` — list params + `actorType`, `actorId`, `entityType`, `entityId` |
| GET | `/admin/broadcasts` | `view` — sent notifications; list params + `audience`, `from`, `to` |
| GET | `/admin/broadcasts/reach` | `view` — `{ customers, boutiques, everyone }` (active accounts) |
| POST | `/admin/broadcasts` | `notifications.send` — `{ audience: customers\|boutiques\|everyone, title (3–60), body (5–200) }` → "Notification sent to N people." Nobody to send to → 400. Written to every account's list and pushed after the response, 1,000 at a time. |
| GET | `/admin/settings` | `view` |
| PATCH | `/admin/settings` | `settings.manage` — send only what changed. Limits are `SETTING_LIMITS` in shared/contract; slots look like `5:00 PM` (1–12, no repeats); `scratchMin ≤ scratchMax`. Nothing changed → 400. Writes the change to the activity log ("Advance after measurements 40% → 50%"). |
| GET | `/admin/services?search=&active=true\|false` | `view` — every service, shown or hidden, in order (not paged: the page reorders them) |
| GET | `/admin/services/:id` | `view` |
| POST | `/admin/services` | `services.manage` — `{ name, image?, active? }`. The id is made from the name (`salwar-suit`); service and type ids never repeat. Same name twice → 409. |
| PATCH | `/admin/services/:id` | `services.manage` — `{ name?, image?, active? }` (hide = `active: false`) |
| DELETE | `/admin/services/:id` | `services.manage` — removes its types and design levels too |
| PUT | `/admin/services/order` | `services.manage` — `{ ids: [every service id, top first] }` |
| POST / PATCH / DELETE | `/admin/services/:id/types[/:typeId]` | `services.manage` — `{ name, image? }` (PATCH: either or both; `image: null` removes the photo). A type without a photo shows its service's photo in the apps |
| POST / PATCH / DELETE | `/admin/services/:id/design-levels[/:levelId]` | `services.manage` — `{ name, description?, kind }` |
| GET | `/admin/customers?search=&status=active\|blocked&from=&to=&sort=` | `view` — 15 a page, newest first. `search` looks in name, email, area, city, referral code and her address areas; a number finds the mobile however it's typed ("+91 98765 43210"). `sort`: `name`, `createdAt`, `lastLoginAt` (`-` for newest first). Each row also has `tailoringOrders` (not cancelled or rejected), `dressOrders` (paid, not cancelled) and `paidOnline` (₹, both, minus refunds). |
| GET | `/admin/customers/:id` | `view` — the customer with `status`, `lastLoginAt` and `addresses` |
| POST | `/admin/customers` | `customers.manage` — `{ name, phone, email?, area?, city? }`. She then logs in with that number. Number already used → 409 `phone_taken`. |
| PATCH | `/admin/customers/:id` | `customers.manage` — `{ name?, phone?, email?, area?, city?, status? }`. `status: "blocked"` logs her out everywhere at once; a new number logs her out too. Each change goes to the activity log. |
| GET | `/admin/boutiques?search=&status=pending\|approved\|rejected\|blocked&deposit=notDue\|due\|paid\|waived\|refunded&online=yes\|no&from=&to=&sort=` | `view` — 15 a page, waiting ones first. A number finds the partner's mobile however it's typed |
| GET | `/admin/boutiques/pending-count` | `view` — `{ pending }` for the menu badge |
| GET | `/admin/boutiques/:id` | `view` — profile, status, rate card, gallery, `bookingsDone`, `freeBookingsLeft`, `deposit` |
| POST | `/admin/boutiques` | `boutiques.manage` — `{ phone, name, ownerName, address, area, … }`: live at once (free bookings and deposit from the settings). Number used → 409 |
| PATCH | `/admin/boutiques/:id` | `boutiques.manage` — any profile field, `phone` (logs the partner out), `online` (only once approved), `offer`, `dressCommissionPct`, `freeBookingsLeft`, `bank` (`{ holder, name, account, ifsc }` or null) |
| POST | `/admin/boutiques/:id/approve` · `/reject` `{ reason }` · `/block` · `/unblock` | `boutiques.manage` — approving copies the free bookings and deposit from the settings the first time (deposit due at once when free bookings are 0) and puts it online; reject and block log the partner out |
| PATCH | `/admin/boutiques/:id/prices` | `boutiques.manage` — `{ prices?: { itemId: ₹ \| null }, designCharges?: … }`: only what changes (null = not offered) |
| POST | `/admin/boutiques/:id/deposit` | `boutiques.manage` — `{ action: "paid", method: cash\|bank\|upi\|razorpay\|wallet, note? }` · `{ action: "waived", note? }` · `{ action: "refunded", method?, note? }`. `wallet` takes it from the boutique's wallet (too little → 400 `wallet_too_low`); a refund with `wallet` puts it back there |
| DELETE | `/admin/boutiques/:id/photos/:photoId` | `boutiques.manage` — removes a gallery photo |
| GET | `/admin/orders?status=a,b&boutiqueId=&customerId=&speed=standard\|fastrack&search=&from=&to=&sort=` | `view` — 15 a page, newest first. `search`: order id, customer name or number, boutique name |
| GET | `/admin/orders/open-count` | `view` — open orders for the menu badge |
| GET | `/admin/orders/:id` | `view` — everything, with the customer's phone, visit code, earning and events |
| POST | `/admin/orders/:id/actions` | `orders.manage` (`reschedule`: `orders.reschedule`) — the admin steps in, with the same rules as the apps: `{ action: accept }` · `reject {reason}` · `cancel {reason, refund?}` (refunds `refund` rupees, by default everything paid, advance first) · `reschedule {date, time}` · `stage {status}` · `handover {agentId \| null}` · `assignAgent {agentId}` · `advancePaid {via?}` · `balancePaid {method}` · `delivered` |
| GET | `/admin/delivery-agents?search=&active=yes\|no` | `view` — 15 a page |
| POST / PATCH | `/admin/delivery-agents[/:id]` | `orders.manage` — `{ name, phone, area, vehicle, active? }`; number used → 409 `phone_taken` |
| GET | `/admin/payments?search=&part=advance\|balance\|deposit&method=online\|cash&status=paid\|created\|failed\|refunded&orderId=&from=&to=&sort=` | `view` — 15 a page, newest first, with each payment's customer, boutique and refunds. A security deposit has `orderId: null` and its boutique. `search`: order id, customer, boutique, Razorpay id, method |
| GET | `/admin/payments/summary?from=&to=` | `view` — `{ gateway, online, onlineCount, cash, cashCount, refunded, refundsPending, refundsPendingCount, refundsFailed, checkoutsOpen }` for the Money cards |
| GET | `/admin/payments/:id` | `view` |
| POST | `/admin/payments/:id/refund` | `money.manage` — `{ amount, reason }`; at most what's left of it (400 otherwise). A Razorpay payment while Razorpay is off → 503 |
| POST | `/admin/refunds/:id/retry` | `money.manage` — a refund that didn't go through, once more |
| GET | `/admin/money/summary?from=&to=` | `view` — `{ commission, deliveredOrders, partnerEarnings, freeBookingOrders, wallets, owedByBoutiques, withdrawalsToPay, withdrawalsToPayCount, paidOut, paidOutCount }` for the Money cards, the Dashboard and the menu badge |
| GET | `/admin/money/commission?boutiqueId=&free=yes\|no&search=&from=&to=` | `view` — delivered orders, 15 a page: order value, commission %, commission, earning, how the balance was paid and what went to the wallet |
| GET | `/admin/withdrawals?status=requested\|paid\|rejected&boutiqueId=&search=&from=&to=` | `view` — 15 a page: to pay first, then paid, then rejected (newest first in each), with the bank account in full |
| GET | `/admin/withdrawals/:id` | `view` |
| POST | `/admin/withdrawals/:id/pay` | `money.manage` — `{ reference }` (the bank UTR, 6–40 characters). Already settled → 409 |
| POST | `/admin/withdrawals/:id/reject` | `money.manage` — `{ reason }` (the boutique sees it); the money goes back to the wallet |
| GET | `/admin/wallets?search=&balance=owed\|negative\|zero` | `view` — 15 a page, largest first: boutique, balance, withdrawals this week, being paid, bank |
| GET | `/admin/wallets/:boutiqueId` | `view` — the same `WalletSummary` the partner sees |
| GET | `/admin/wallets/:boutiqueId/entries?kind=` | `view` — the wallet history |
| POST | `/admin/wallets/:boutiqueId/adjust` | `money.manage` — `{ amount (≠ 0, minus takes off), note }` |
| GET | `/admin/dresses?search=&status=pending\|live\|hidden\|rejected\|soldOut&boutiqueId=&categoryId=&from=&to=&sort=` | `view` — 15 a page, waiting ones first |
| GET | `/admin/dresses/counts` | `view` — `{ pending, toPack, toPickUp }` for the menu badges |
| GET / PATCH / DELETE | `/admin/dresses/:id` | `dresses.manage` (GET: `view`) — any field, `live` |
| POST | `/admin/dresses/:id/approve` · `/reject` `{ reason }` | `dresses.manage` — the boutique sees the reason |
| GET | `/admin/dress-orders?status=placed,packed\|open&boutiqueId=&customerId=&search=&from=&to=&sort=` | `view` — 15 a page, newest first, with earning and commission |
| GET | `/admin/dress-orders/:id` | `view` — everything, with the customer's phone and the payments |
| POST | `/admin/dress-orders/:id/actions` | `dresses.manage` — `{ action: assignAgent {agentId} }` · `packed` (for every boutique) · `pickedUp` (needs an agent; all packed) · `delivered` (credits the wallets) · `cancel {reason, refund?}` (refunds, stock back) |
| GET | `/admin/coupons?search=&active=true\|false&sort=` | `view` — 15 a page, with `uses` (bookings not cancelled or rejected) |
| POST | `/admin/coupons` | `offers.manage` — `{ code (A–Z 0–9, 4–15), title, description, flat? \| percent + maxOff?, minOrder?, firstOrderOnly?, expiresOn?, active? }`; same code → 409 `coupon_exists` |
| PATCH / DELETE | `/admin/coupons/:code` | `offers.manage` — any field but the code (switching ₹ ↔ % clears the other) |
| GET | `/admin/content` | `view` — every section (the same shape as `content` in `/config`) |
| PUT | `/admin/content/:section` | `content.manage` — one section's whole value; nothing changed → 400 `no_change`; unknown section → 422; repeats (category ids, FAQ questions) → 422 |
| GET | `/admin/seo` | SEO View — `{ settings, pages }` |
| PATCH | `/admin/seo` | SEO Edit — `{ settings?: { siteName, titleSeparator, defaultDescription (50–300), shareImage (https), siteUrl (https://host, no path; a trailing / is dropped), allowIndexing, googleVerification, bingVerification (the code, or the whole `<meta …>` tag), analyticsId (G-…), robotsExtra (User-agent/Allow/Disallow/Crawl-delay/Sitemap/# lines) }, pages?: { home \| boutiques \| tailoring \| shop \| festive \| search: { title (≤70), description (≤300), image, noindex } } }`. Nothing changed → 400 `nothing_changed`; field errors are `settings.<field>` |
| GET | `/admin/seo/check` | SEO View — `{ issues: [{ level: error\|warning\|ok, area, text }], errors, warnings, sitemapUrl, robotsUrl }`, errors first |
| GET | `/admin/seo/redirects?search=` | SEO View — 15 a page; `{ id, from, to, permanent, hits, createdAt }` |
| POST | `/admin/seo/redirects` | SEO Edit — `{ from, to, permanent = true }`. `from` is saved lower case without a trailing / (a full old URL keeps only its path); not `/`, `/api`, `/assets`, `/uploads` or her own pages (422). `to` = `/page` or `https://…`. Same `from` → 409 `redirect_taken`; to itself → 400 `redirect_self`; a circle → 400 `redirect_loop`; at most 500 |
| PATCH / DELETE | `/admin/seo/redirects/:id` | SEO Edit — same checks |
| GET | `/admin/seo/boutiques?search=&status=custom\|auto\|hidden` · `/admin/seo/dresses?…` | SEO View — 15 a page; `{ id, name, subtitle, path, visible, hasPhoto, seoTitle, seoDescription, noindex, google: { title, description, indexed }, auto: {…} }` (`google` = what Google is sent now, `auto` = the text built from its details) |
| PATCH | `/admin/seo/boutiques/:id` · `/admin/seo/dresses/:id` | SEO Edit — `{ seoTitle?, seoDescription? (empty or null = built-in text), noindex? }`; nothing changed → 400 |
| GET | `/admin/reviews?search=&boutiqueId=&rating=1..5\|low\|high&hidden=true\|false&from=&to=` | `view` — every review, hidden ones too, with the full customer name. `low` = 3★ and below, `high` = 4★ and above |
| PATCH | `/admin/reviews/:orderId` | `reviews.moderate` — `{ hidden }`: hidden ones stop showing and counting. Same as now → 400 |
| DELETE | `/admin/reviews/:orderId` | `reviews.moderate` — clears the stars and words for good |
| POST | `/admin/customers/:id/rewards` | `money.manage` — `{ amount (≠ 0, at most ±₹10,000), note (she sees it) }`; never below ₹0 → 400 `rewards_below_zero` |
| GET | `/admin/admins?search=&role=&active=&sort=` | Admin users View — 15 a page; `{ id, name, email, role, access, customAccess, active, lastActive }` (`customAccess`: differs from the role's template) |
| POST | `/admin/admins` | super admin — `{ name, email, role, password, access? }` (password at least 10 characters; `access`: `{ money: "edit", offers: "none", … }`, modules left out keep the template; not for a `superAdmin` → 400 `super_admin_access`) |
| PATCH | `/admin/admins/:id` | super admin — `{ name?, email?, role?, active?, password?, access? }`. Turning off or a new password signs them out everywhere; new access applies at their next request. A new role starts from its own template unless `access` comes with it. Only the difference from the template is stored. You can't turn yourself off or change your own role or access; one super admin who can log in always stays. Each access change goes to the activity log ("Money & withdrawals: View → Edit"). |

Every change returns the saved item and a friendly `message` for the snackbar.

## Health

`GET /health` (process up) · `GET /health/ready` (database reachable, else 503).
