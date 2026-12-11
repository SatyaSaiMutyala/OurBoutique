# Web UI conventions

The website replicates the HTML designs 1:1 (1440px canvas = our `lg` layout) and reflows
responsively down to 360px phones. Dummy data only until the backend is wired.

## Folder structure

```
src/
  app/                 App + providers (Theme, Snackbar, Store, Router)
  assets/fonts/        DM Sans · Lora · Great Vibes (self-hosted woff2)
  assets/images/       design photos, renamed by content → `images.<group>.<name>`
  components/common/   Button, Card, Icon, RatingBadge/Stars, SectionHeader, Tag
  components/feedback/ SnackbarProvider + useSnackbar
  components/layout/   AppLayout, AnnouncementBar, SiteHeader (+drawer), SiteFooter,
                       Breadcrumbs, GridContainer/GridItem (12 columns)
  constants/routes.ts  ROUTES (patterns) + paths (link builders)
  data/                dummy data (boutiques, orders, user, looks, coupons, booking…)
  features/<feature>/components/  components used by one feature's pages
  pages/<Page>/        one folder per route; <Page>.tsx + index.ts
  routes/              AppRoutes, RequireAuth
  store/               AppStoreProvider + hooks: useAuth, useOrders, useBooking
  styles/              fonts.css, global.css (design keyframes + classes)
  theme/               tokens.ts (colors, gradients, shadows, fonts, radii) + MUI theme
  types/models.ts      domain types
  contract/            GENERATED copy of shared/contract (lifecycle, pricing, fixtures) — don't edit
  utils/               format (formatINR…), pricing (quote → contract quoteOrder), orders (customerStage…)
```

## Layout: 12-column grid

- Every multi-column layout uses `GridContainer` / `GridItem` (MUI Grid v2, `columns=12`):
  `<GridItem size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>`.
- Breakpoints: xs 0 · sm 600 · md 900 · lg 1200 · xl 1536. The design numbers apply at `lg`.
- Page width: `className="wrap"` (max 1240, 24px gutters; 16px below 600).
- Section rhythm, paddings, radii, font sizes, colours, shadows: copy the design's values.
  Scale big paddings/headings down on xs/sm (e.g. `pt: { xs: 6, md: 11.25 }`, `clamp()` font sizes).
- Nothing may overflow horizontally at 360px. Chip/tab rows scroll horizontally on phones
  (`overflowX: 'auto'` + `className="no-scrollbar"`). Sticky side panels only from `md` up.

## Animations

`styles/global.css` holds the design's exact keyframes and classes. Use them by class name,
exactly where the design uses them: `fu d1…d9`, `slidein`, `fade`, `float`, `shine`, `press`,
`lift`, `card-h`, `zoom`, `look` + `.ov`, `pop`, `ring/ring2`, `pulse`, `conf`, `draw`, `grow`,
`vfill`, `hfill`, `drive`, `spin`, `bob`, `petal`, `shake`, `dt/dt2/dt3`, `bounce`, `countdown`,
`wave`, `marquee`, `toast`, `navlink`. Reduced-motion users get them disabled automatically.

## Styling

- Colours/gradients/shadows/fonts come from `theme/tokens.ts`. A one-off design colour may be a
  local constant in the component file.
- Headings: Lora 600 (`fonts.heading`); body DM Sans; logo Great Vibes.
- Buttons: `<Button variant="primary|pink|outline|ghostLight|purple" size="sm|md|lg|xl" to=… endIcon=…>`.
- Images always from `assets/images` (`images.looks.redBlouse`). Alt text: the design's alt, or
  empty for decorative photos.

## Order flow & payment rule (same as the mobile apps)

Single source of truth: [docs/ORDER_FLOW.md](../../docs/ORDER_FLOW.md) and `src/contract/`
(generated copy of `shared/contract/` — never edit it here).

- Store `Order.status` (contract `OrderStatus`); derive what the customer sees with
  `customerStage(order)` / `toCustomerStage(status)` — never add a web-only stage type.
- Customer stages: `requested` (waiting for the boutique, pill "Awaiting boutique") →
  `visitScheduled` → `paymentDue` → `stitching` (show `WORK_PROGRESS`, e.g. "Cutting · 30%") →
  `outForDelivery` → `delivered`; or `cancelled` (pill "Cancelled", "Book again").
- Status changes only through `nextStatus(status, event)` (store: `payOrder`, `confirmDelivery`,
  `cancelOrder` return `false` when not allowed → show `useSnackbar().showError(...)`).
- Booking is **free**. Cancelling is free while `canCustomerCancel(status)` (requested / accepted).
  The tailor visits, measures and collects fabric; the final bill is then paid **in full** on the
  Payment page (`awaitingPayment`). No advance, no platform fee, nothing to pay on delivery.
- Prices: `utils/pricing.quote()` wraps the contract's `quoteOrder`; show `customerLines`,
  `discount` and `customerTotal` (a waived home visit, amount 0, shows "Free").

## Errors

Backend/validation errors are shown with `useSnackbar().showError(message)` — a bottom-centre
snackbar. Never `alert()`.

## Verify

```
npx tsc -p tsconfig.app.json --noEmit
npx oxlint src
npx vitest run
```
All must be clean (`src/test/contract.test.ts` checks the seed data against the contract fixtures). Do not start the dev server for checks.

## Phone UI (< 900px) = the customer mobile app

- `AppLayout` switches to `src/mobile/MobileShell.tsx` below 900px. The marquee, site header and footer are hidden. Each screen brings its own app header, and tab roots (`/`, `/account`, `/account/orders`, `/account/rewards`) get the app's bottom tab bar: Home · Orders · Book · Rewards · Account.
- Every route goes through `routes/Adaptive.tsx`, which renders the desktop page (`src/pages/*`) or the app screen (`src/mobile/screens/*`). Both are lazy chunks.
- Phone screens replicate `mobile/user-app/src/screens/*` 1:1 and use the app tokens (`src/mobile/theme.ts`), the app images (`src/mobile/assets.ts`) and the primitives in `src/mobile/components` (AppText, AppButton, IconButton, AppHeader, AppScreen, StickyFooter).
- State always comes from the shared web store (`src/store`), so desktop and phone stay in sync.
