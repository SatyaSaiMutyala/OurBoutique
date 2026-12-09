# My Style Boutique — customer website

React 19 + TypeScript + Vite + MUI (12-column Grid v2) + React Router.
Replicates the web designs 1:1 at desktop and reflows responsively down to 360px phones.
Dummy data only (no backend yet).

## Scripts

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build
npm run lint     # oxlint
```

## Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/boutiques` | Boutiques near you (filters: `?style=`, `?visit=today`, `?fastrack=1`) |
| `/boutiques/:id` | Boutique & services |
| `/festive` | Bridal & Festive campaign |
| `/book` | Measurements · design · schedule visit |
| `/book/review` | Review & confirm (free booking) |
| `/orders/:id/confirmed` | Booking request sent → confirmed once the boutique accepts |
| `/orders/:id` | Track order |
| `/orders/:id/pay` | Pay after measurements |
| `/orders/:id/delivered` | Confirm delivery & rate |
| `/track` | Opens the most relevant active order |
| `/account`, `/account/:section` | My account (orders, measurements, addresses, rewards, payments, help) |
| `/login` | Phone + OTP sign-in (demo OTP `1234`) |

## Order flow & payment rule

The web, the customer app and the partner app follow one contract — see
[../docs/ORDER_FLOW.md](../docs/ORDER_FLOW.md). The web's copy lives in `src/contract/` (generated,
never edit it; change `shared/contract/` and run `node scripts/sync-contract.mjs`).

- `Order.status` is the contract `OrderStatus`; the UI shows `toCustomerStage(status)`:
  requested → visit scheduled → payment due → stitching (with work progress) → out for delivery →
  delivered, or cancelled.
- Booking is free and creates a **request** (`MB1045`, visit code `TV1045`, …). Demo: the boutique
  accepts it after 4 s (`DEMO_PARTNER_ACCEPTS_AFTER_MS`, `store/DemoPartnerAcceptance.tsx`).
- The customer can cancel for free while the booking is requested or accepted.
- The tailor visits, measures and collects fabric; the customer then pays the final bill in full
  (`/orders/:id/pay`). Nothing is paid in advance or on delivery.
- Prices come from the contract's `quoteOrder` (Blouse × 2 → ₹1,400 + home visit ₹100 = ₹1,500).
  All state changes go through `nextStatus` (store actions return `false` when not allowed).

See [docs/UI_CONVENTIONS.md](docs/UI_CONVENTIONS.md) for structure, grid, animation and styling rules.

## Deploy (Render)

The repo root has a Render Blueprint, [`render.yaml`](../render.yaml): a **static site** built from `web/`.

1. Push to GitHub.
2. Render dashboard → **New → Blueprint** → select the repo → **Apply**.
3. Render runs `npm ci && npm run build` in `web/` (Node 22.12) and serves `web/dist`.

It rewrites every path to `index.html`, so deep links like `/orders/MB1024` work, and it caches
hashed `/assets/*` for a year. It only rebuilds when `web/` or `shared/` changes. No environment
variables are needed yet; when the backend is live, add `VITE_API_BASE_URL` in the Render dashboard.
