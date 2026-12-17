# Order flow — customer web · customer app · partner app

All three apps follow one contract: `shared/contract/` (lifecycle, pricing, demo fixtures).
Each app keeps a generated copy in `src/contract/`; edit only `shared/contract/` and run
`node scripts/sync-contract.mjs` (CI/tests: `--check`). The backend must implement the same contract.

## Lifecycle

| # | Status (backend + partner app) | Customer sees | Who acts | Action |
|---|---|---|---|---|
| 1 | `request` | Requested — waiting for boutique | customer | books for **free** (web or app) |
| 2 | `accepted` / `rejected` | Visit scheduled / Cancelled | partner | accepts or rejects the request |
| — | `cancelled` | Cancelled (nothing charged) | customer | may cancel while `request` or `accepted` |
| 3 | `awaitingPayment` | Payment due | partner | checks visit code `TV<n>`, measures, collects fabric → final bill |
| 4 | `fabricCollected` | Stitching | customer | pays the **full** bill in the app/web |
| 5 | `cutting` → `stitching` → `qualityCheck` → `ready` | Stitching (with progress) | partner | updates work stage |
| 6 | `outForDelivery` | Out for delivery | partner | hands over (self or delivery partner) |
| 7 | `delivered` | Delivered + rate | customer | confirms delivery — **nothing is paid on delivery** |

## Pricing (example: Blouse × 2)

| | |
|---|---|
| Stitching | ₹1,400 |
| Home visit | ₹100 (free to the customer when stitching ≥ ₹1,500 — platform-funded) |
| Fastrack | ₹300 (optional) |
| **Customer pays after measurements** (= order value, no platform fee) | **₹1,500** |
| Commission 15% of order value (partner) | −₹225 |
| **Partner earns** | **₹1,275** |

## Identifiers

Order `MB<n>` everywhere; its home-visit code is `TV<n>`. New bookings start at `MB1045`.

## Demo behaviour (until the backend exists)

The apps cannot share live state yet, so each simulates the other side:
- customer apps: the boutique accepts a new booking after 4 s;
- partner app: the customer pays 5 s after measurements are submitted, and confirms delivery 4 s after handover.

Sample orders have the same identity (customer, boutique, items, prices, visit code) in every app —
see `shared/contract/fixtures.ts`. Each app's tests check its seed data against it.

## Measurements (tailor only)

The customer never enters measurements. Booking is: services → design → home-visit slot, and it is free.

The website's design step asks only for an optional reference photo and notes for the tailor — no neck or
sleeve style questions (the tailor settles those with the customer at the visit). A new order's `design` is
"As per reference photo" when a photo was chosen, otherwise "Design discussed at home visit". On the website,
both desktop and phone go services → design → visit → review (coupon, estimate, no platform fee) → confirm.

1. At the home visit the tailor checks the visit code `TV<n>`. In the partner app's **Collect fabric** screen, they record every person's 8 measurements (`MEASUREMENT_FIELDS`, in inches), plus the fabric.
2. `partnerSubmitMeasurements` stores an `OrderMeasurements` (`takenBy`, `takenOn`, `people[]`) on the order. That fixes the final bill and moves the order to `awaitingPayment`.
3. The customer (web and app) sees them:
   - on the order, under "Your measurements" (`hasMeasurements(status)`);
   - in Account → My measurements, read-only: the latest values per person across orders (`profileMeasurements(orders)`).

Source of truth: `shared/contract/measurements.ts`. The demo data is `CUSTOMER_MEASUREMENTS`. MB1031 has none yet because its visit is still pending.
