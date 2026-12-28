# Order flow — customer web · customer app · partner app · admin panel

All four apps follow one contract: `shared/contract/` (lifecycle, pricing, services & design levels, platform settings, demo fixtures).
Each app keeps a generated copy in `src/contract/`; edit only `shared/contract/` and run
`node scripts/sync-contract.mjs` (CI/tests: `--check`). The backend must implement the same contract.

## Lifecycle

| # | Status (backend + partner app) | Customer sees | Who acts | Action |
|---|---|---|---|---|
| 1 | `request` | Requested — waiting for boutique | customer | books for **free** (web or app) |
| 2 | `accepted` / `rejected` | Visit scheduled / Cancelled | partner | accepts or rejects the request |
| — | `cancelled` | Cancelled (nothing charged) | customer | may cancel while `request` or `accepted` |
| 3 | `awaitingPayment` | Advance due | partner | checks visit code `TV<n>`, measures, collects fabric, prices any custom design → final bill |
| 4 | `fabricCollected` | Stitching | customer | pays the **40% advance** in the app/web |
| 5 | `cutting` → `stitching` → `qualityCheck` → `ready` | Stitching (with progress) | partner | updates work stage |
| 6 | `outForDelivery` | Out for delivery · balance due | partner → customer | hands over; the customer pays the **balance** online, or chooses cash to the delivery partner (only if the admin has cash on) |
| 7 | `delivered` | Delivered + rate | customer | confirms delivery — allowed only once the balance is settled (`canConfirmDelivery`) |

## Services, design levels and prices

- **Admin** (`shared/contract/services.ts`) sets the services, their sub-services (Kurthi → Kurthi Set, Anarkali,
  Straight, Printed, Designer) and each service's design levels: Basic (included), Medium, Heavy (extra charge),
  Custom / Bridal (quotation by the tailor at the visit).
- **Partner** sets a starting price per item and a design charge per service per extra level (`rateCardOf`).
  Partner app → *Pricing details*. A heavier level can't cost less than a lighter one.
- **Customer** picks a design level per item while booking (web and app). One piece costs `piecePrice` =
  starting price + design charge. A custom design is added to the bill by the tailor at the visit.

## Pricing (example: MB1024 · Blouse × 2)

| | |
|---|---|
| Stitching | ₹1,400 |
| Home visit | ₹100 (free to the customer when stitching ≥ ₹1,500 — platform-funded) |
| Fastrack | ₹300 (optional) |
| **Total bill** (no platform fee) | **₹1,500** |
| **Advance after measurements** (`advancePct`, 40%) | **₹600** |
| **Balance at delivery** (online, or cash if enabled) | **₹900** |
| Commission (`commissionPct`, 15%, admin-editable) | −₹225 |
| **Partner earns** | **₹1,275** |
| Wallet credit if the balance was paid **online** | ₹1,275 |
| Wallet credit if the balance was **cash** (partner already holds ₹900) | ₹375 (`walletCredit`) |

The partner withdraws the wallet to the bank at most `withdrawalsPerWeek` times a week (2, set by the admin).

## Platform settings (admin)

`shared/contract/settings.ts` → `PLATFORM_SETTINGS`: commission %, advance %, cash on delivery on/off, vendor
self-signup (approval still needed) on/off, dress approval on/off (default off), weekly withdrawals, default dress
commission % (per-boutique override `DRESS_COMMISSION_PCT`), service radius and visit slots. The admin panel
(`admin/`) edits all of them; until the backend exists the change shows only inside the admin panel.

## Identifiers

Order `MB<n>` everywhere; its home-visit code is `TV<n>`. New bookings start at `MB1045`.

## How the apps stay in step (Phase 4)

Every app reads and changes orders through the API (`backend/docs/API.md`); the demo timers are gone.
There is no push yet (Phase 8), so an app reloads the orders only when:
- it comes back to the foreground (the website: the tab gets focus);
- the user pulls to refresh;
- the user opens another screen or page and the orders are older than 30 s (or the last load failed).

Nothing polls. Online payments go through Razorpay checkout (Phase 5); with the server in test mode
(`PAYMENTS_DRIVER=test`) no checkout opens and a test payment is recorded instead.

Sample orders have the same identity (customer, boutique, items, prices, visit code) in every app —
see `shared/contract/fixtures.ts`. Each app's tests check its seed data against it.

## Measurements (tailor only)

The customer never enters measurements. Booking is: services → design → home-visit slot, and it is free.

The design step asks for a design level per item, an optional reference photo and notes for the tailor — no neck
or sleeve style questions (the tailor settles those with the customer at the visit). A new order's `design` is the
level plus "As per reference photo" when a photo was chosen, otherwise "Design discussed at home visit"
(e.g. "Basic Design · As per reference photo"). On the website,
both desktop and phone go services → design → visit → review (coupon, estimate, no platform fee) → confirm.

1. At the home visit the tailor checks the visit code `TV<n>`. In the partner app's **Collect fabric** screen, they record every person's 8 measurements (`MEASUREMENT_FIELDS`, in inches), plus the fabric.
2. `partnerSubmitMeasurements` stores an `OrderMeasurements` (`takenBy`, `takenOn`, `people[]`) on the order. That fixes the final bill and moves the order to `awaitingPayment`.
3. The customer (web and app) sees them:
   - on the order, under "Your measurements" (`hasMeasurements(status)`);
   - in Account → My measurements, read-only: the latest values per person across orders (`profileMeasurements(orders)`).

Source of truth: `shared/contract/measurements.ts`. The demo data is `CUSTOMER_MEASUREMENTS`. MB1031 has none yet because its visit is still pending.

## Ready-made dresses ("Shop Now")

A boutique sells its own finished dresses. Source of truth: `shared/contract/products.ts`.

**Uploading (partner app).** Home → *Sell ready-made dresses* (or Store → *My products*) → *Add product*: up to 5 photos
from the camera or gallery, name, category, sizes, **your price**, MRP, pieces in stock, fabric and description
(limits: `PRODUCT_LIMITS`). A product can be edited, hidden or deleted; 0 in stock shows as sold out.

| Status | Who acts | What happens |
|---|---|---|
| `placed` | customer | pays the customer price up front (free delivery, no platform fee) |
| `packed` | boutique | packs it and taps **Packed · Request pickup** |
| `shipped` | our delivery partner | collects the parcel from the boutique |
| `delivered` | our delivery partner | hands it to the customer; the boutique earns its own price (`shopEarning`) |

**Price.** Customers pay the boutique's price plus that boutique's dress commission (`dressPrice`, default 15%,
set per boutique by the admin): ₹600 → ₹690. The commission is ours; the boutique gets its ₹600.

Orders are numbered `SO<n>`. The partner sees the customer's name and area only, because we do the delivery.

**Demo behaviour (until the backend exists).** The apps do not share data yet, so a dress uploaded in the partner app
does not appear in the customer website or app.
- Customer web and app: a paid dress order moves one step every 8 s (`DEMO_SHOP_STEP_MS`).
- Partner app: 10 s after a dress is added, a sample customer orders one piece (`DEMO_DRESS_ORDER_MS`, orders from
  `SO2101`). After the partner packs an order, pickup and delivery follow 8 s apart.
