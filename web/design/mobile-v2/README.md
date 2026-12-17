# Phone redesign (website < 900px): "My Style Boutique" v2

Design references (from the client). Open them and match them exactly:

| File | Screen |
|---|---|
| `01-home.png` | Home (`/`) |
| `02-book-tailor.png` | Tailoring tab: Book Tailor, step 1 "Select Tailor" (`/tailoring`) |
| `03-home-shop.png` | Shop Dresses tab home (`/shop`): same layout as Home but with "Explore Now", the Shop Dresses card highlighted, and "Shop by Category" |
| `04-shop-category.png` | Product grid (`/shop/category/:id`, `all` = View All) |

**Scope:** only the phone UI (`web/src/mobile/**`). The desktop website (`src/pages`, `src/features`) is unchanged. Every screen that is not in the images must still be built in this same visual language, inside our existing flows.

## Measuring from the images

- `02` and `03` are 900px wide and represent a 390px phone: multiply sizes by about 0.433.
- `01` and `04` are 738px wide, with a status bar and black letterbox: multiply by about 0.528.

## Visual language

- **Pages:** white. Side gutter about 14px.
- **Header** (`AppHeader`, already built):
  - A logo bar: logo on the left; search icon and bag icon with a magenta count badge on the right.
  - Pushed screens add a "← Title" row underneath, with the title in bold sans and a plum-dark colour. An optional right action goes in that row (e.g. "View All").
  - Never use a gradient header.
- **Section titles:** serif (Lora 700) in dark plum, with a magenta "View All →" (`SectionTitle`).
- **Buttons:** plum pills (`PillButton` solid) and magenta-outline pills (`PillButton variant="outline"`, e.g. "Explore Store").
- **Cards:** soft lavender/pink tints (`app.brand.lavenderCard`, `pinkCard`, `chipTile`) with a 1px `cardBorder`, 14–16px radius and a very light shadow (`app.brand.cardShadow`).
- **Heroes:** peach (`heroPeach`) or pink (`heroPink`) cards with a photo on the right (`v2Images.heroModel`, `tailorBanner`, `promoMannequin`). The left edge of the photo fades out with `mask-image: linear-gradient(90deg, transparent, #000 25%)`. Hero titles are serif.
- **Tags:** pink pills (`TagChip`).
- **Rating and location lines:** `RatingLine` / `LocationLine`.
- **Steps:** `BrandStepper` with `TAILOR_STEPS`.
- **Icons:** stroke icons from `components/common` `Icon`. The cut-out glyph PNGs in `v2Images.icons` / `v2Images.chips` go on tinted tiles with `mixBlendMode: 'multiply'`.
- **Bottom tab bar:** already built. Home · Tailoring · Shop Dresses (always on a pink pill) · Boutiques · My Account. It shows on every screen except those with their own sticky bottom CTA (`showsTabBar` in `src/mobile/tabs.ts`).
- **Prices:** `rs(799)` → "Rs. 799" for selling prices; `inr()` → "₹1,599" for struck MRP / bills.
- **Animations:** keep subtle entrance animations using the CSS classes in `src/styles/global.css`: `fu d1…d9` fade-up, `shine` on primary CTAs, `pop`, `press`.

## Building blocks (read them, use them, don't fork them)

- `src/mobile/theme.ts` (`app.brand.*` = redesign tokens)
- `src/mobile/assetsV2.ts` (`v2Images`)
- `src/mobile/components` (AppHeader, BagButton, AppScreen, StickyFooter, AppText, AppButton, IconButton, BottomTabBar)
- `src/mobile/components/brand` (SectionTitle, PillButton, TagChip, RatingLine, LocationLine, BoutiqueLogo, CategoryTile, ProductCard, BrandStepper, `rs`/`inr`/`TAILOR_STEPS`)
- **Data:**
  - `src/data/shop.ts`: products, shop categories, cart/order types.
  - `src/data/boutiques.ts`: our partner boutiques. Keep their names; they are shared with the vendor app.
  - `src/data/categories.ts`: tailoring style ids such as `blouse`, `kurti-set`, `lehenga` and `gown`, used by `paths.tailoringFor(style)` and `paths.boutiquesFor(style)`.
- **State:** `src/store`.
  - `useCart` / `useShopOrders` cover the shop.
  - `useBooking` / `useOrders` / `useAuth` cover tailoring.
- **Routes:** `src/constants/routes.ts` `paths.*`:
  - `tailoring`, `tailoringFor`, `shop`, `shopCategory`, `product`, `cart`, `checkout`, `shopOrder`, `search`
  - plus the existing ones

## Flows

- **Tailoring:**
  1. Tailoring tab / "Book Tailor" → `/tailoring`. This is step 1, Select Tailor: the list of our boutiques with "Book Now".
  2. Book Now → `selectBoutique(id)` and go to `/boutiques/:id` to pick services (photos gallery first, services second).
  3. Continue → `/book` (step 2, Choose Design) → visit (step 3, Book Appointment) → confirm → `/orders/:id/confirmed`.
  - Booking is free. The tailor takes measurements at the home visit; the customer never enters them. Payment happens after measurements. There is no platform fee anywhere.
- **Shop Dresses:** `/shop` → category grid → product page → Add to bag / Buy now → `/cart` → `/checkout` (address + payment, paid now, free delivery, no platform fee) → `/shop/orders/:id` (confirmation + tracking). Shop orders also appear in Account → My orders.

## Rules

- Errors and info go in the bottom snackbar (`useSnackbar` from `src/components/feedback`), never `alert`.
- Accessibility:
  - use real `<button>` and `<Link>` elements;
  - give every icon-only button a label;
  - one `h1` per screen. AppHeader renders the title as `h1`; screens without a title need a visually hidden `h1`.
- Verify with `npx tsc -p tsconfig.app.json --noEmit`, `npx oxlint src` (0 warnings) and vitest. Don't run a dev server or browser.

## Desktop (≥ 900px)

The whole website uses the same redesign. Desktop tokens: `brand` in `src/theme/tokens.ts`.
Desktop brand kit: `src/components/brand` (SectionTitle and ProductTile are desktop-sized; pills, tags, rating lines, crest and stepper are shared with the phone).
The header nav has the same five destinations as the app tab bar (`mainNav` in `src/data/site.ts`).
Every redesign route has a desktop page:
- Tailoring
- Shop
- ShopCategory
- Product
- Search
- Cart
- Checkout
- ShopOrder
