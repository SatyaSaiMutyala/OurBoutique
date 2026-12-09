# User App — UI conventions

The UI replicates the "My Style Boutique" design (390pt iPhone frames) and must stay responsive
from small phones to tablets. UI-only for now: **dummy data, no API calls**.

## Folder layout (`src/`)

| Folder | What goes there |
|---|---|
| `app/` | `App.tsx` — providers (SafeArea, Keyboard, Snackbar, Orders, Booking, Navigation) |
| `navigation/` | `RootNavigator` (stack), `MainTabs`, custom `BottomTabBar`, `routes.ts`, `types.ts` |
| `screens/<Name>/` | `<Name>Screen.tsx` + `index.ts`. Screen-only pieces go in `screens/<Name>/components/` |
| `components/common/` | Design-system primitives (AppText, Icon, Button, Chip, Tag, Section, ListRow, …) |
| `components/layout/` | `Screen`, `GradientHeader`, `StickyFooter`, `ResponsiveContainer`, `ResponsiveGrid` |
| `components/animations/` | `FadeInUp`, `Pulse`, `Float`, `Drive`, `Spin`, `Shine` |
| `components/feedback/` | `SnackbarProvider` / `useSnackbar()` — bottom-centre snackbar (backend errors go here) |
| `components/<domain>/` | Reusable pieces shared by a feature: `auth/`, `booking/`, `orders/`, `account/` |
| `data/` | Dummy data (one file per domain), re-exported from `data/index.ts` |
| `assets/images/` | Images from the design, accessed only through `assets/images/index.ts` (`images.*`) |
| `theme/` | Tokens (`colors`, `gradients`, `shadows`, `radius`) + responsive system |
| `types/` | Shared domain models |
| `utils/` | `formatINR`, `formatPhone`, order helpers (`orderStage`, `orderStatusLabel`, …) |
| `store/` | `OrdersProvider` / `useOrders()` (orders + lifecycle actions), `BookingProvider` / `useBooking()` (booking draft) |
| `contract/` | **Generated** copy of `shared/contract` (lifecycle, pricing, fixtures) — never edit here |

## Responsive rules

* **Never** write raw pixel numbers in styles. Use `createStyles` and scale every design px:
  ```tsx
  const useStyles = createStyles(({ s, fs, colors, isTablet }) => ({
    card: { padding: s(16), borderRadius: s(14), backgroundColor: colors.surface },
  }));
  ```
  `s()` = spacing/sizes, `fs()` = font sizes (AppText already scales its `size` prop).
  Hairlines (`1`, `1.5`, `2` border widths) and `flex` values stay unscaled.
* Tablets get **more columns, not bigger components**: use `ResponsiveGrid`
  (`columns={{ phone: 4, tablet: 6, largeTablet: 8 }}`) or `useResponsive().select({...})`.
* `Screen` centres body content in a readable column on tablets (`constrain`, default on).
  `GradientHeader` and `StickyFooter` keep a full-bleed background with centred content.
* Never use `Dimensions.get` — use `useResponsive()` (re-renders on rotation/split view).

## Building screens

```tsx
<Screen
  header={<GradientHeader title="Schedule home visit" subtitle="Step 3 of 3 · tailor collects fabric" />}
  footer={<StickyFooter caption="Wed, 3 Dec" value="4:00 PM"><Button title="Review & Pay" onPress={…} /></StickyFooter>}
>
  <Section title="Date" actionLabel="December" first> … </Section>
  <Section title="Time slot" animateIndex={1}> … </Section>
</Screen>
```

* Text: only `<AppText size={design px} weight="bold" color="textMuted">`. No raw `<Text>`.
* Colours: only theme tokens (`colors.*` or token names like `color="primary"`). Add new tokens to `theme/colors.ts`.
* Icons: `<Icon name="scissors" size={22} color="primary" />` — paths are extracted from the design (`components/common/iconPaths.ts`).
* Gradients: `<GradientView gradient="button" />` with names from `theme/gradients.ts`.
* Press feedback: `PressableScale` (or components built on it) — never bare `TouchableOpacity`.
* Navigation: `Routes.*` constants and typed props (`RootStackScreenProps<'Measurements'>`, `MainTabScreenProps<'Home'>`).
  Tab screens are reached with `navigation.navigate(Routes.MainTabs, { screen: Routes.Orders })`.
* Errors / toasts: `useSnackbar().showSnackbar({ message, type: 'error' })` — never `Alert.alert`.
* The design's fake status bar ("9:41", signal, battery) is **not** rebuilt — the real status bar is used.

## Orders, booking & payment flow

The flow is shared with the customer web and the partner app — **[docs/ORDER_FLOW.md](../../../docs/ORDER_FLOW.md)**
is the source of truth, implemented by `src/contract/` (generated from `shared/contract`; change it there and run
`node scripts/sync-contract.mjs`).

* `Order.status` is the canonical `OrderStatus`; screens show `orderStage(order)` (= contract `toCustomerStage`):
  requested → visitScheduled → paymentDue → stitching (with `WORK_PROGRESS`) → outForDelivery → delivered, or cancelled.
* Every status change goes through `nextStatus` in `OrdersProvider` (`payForOrder`, `confirmDelivery`, `cancelOrder`);
  actions return `false` when not allowed and the caller shows a snackbar error.
* Booking is free and creates a `request` order from the `useBooking()` draft (cart, measurements, design, visit slot,
  speed). Every price comes from the contract's `quoteOrder` — there is no customer platform fee. The customer pays the
  full bill once, after measurements; nothing is paid on delivery.
* Demo: the boutique accepts a request after `DEMO_PARTNER_ACCEPTS_AFTER_MS` (snackbar). Sample orders are built from
  `CUSTOMER_ORDERS` + `CUSTOMER_SNAPSHOT`; `__tests__/contract.test.ts` keeps them in sync.
* Confirmations use the in-app `ConfirmSheet` (bottom sheet), never `Alert.alert`.

## Keyboard handling (iOS + Android)

Uses `react-native-keyboard-controller` (with Reanimated) so behaviour is identical on both
platforms, including Android edge-to-edge, where `adjustResize` alone doesn't resize the window.

- `KeyboardProvider` wraps the app in `src/app/App.tsx`.
- `Screen` handles the keyboard for every screen. **Never add your own `KeyboardAvoidingView`.**
  - The body is a `KeyboardAwareScrollView`: the focused input scrolls above the keyboard and
    the footer.
  - The `footer` (primary CTA) sticks to the top of the keyboard.
  - Tapping outside an input or dragging the content dismisses the keyboard.
  - `scroll={false}` screens use the library's `KeyboardAvoidingView` (padding).
- The snackbar rides above the keyboard, so form errors stay visible.
- In forms, chain fields: `returnKeyType="next"` + `onSubmitEditing={() => nextRef.current?.focus()}`.
  `TextField` forwards `ref`. The last field uses `returnKeyType="done"` and submits.
- Tests use the library's jest mock (`jest.setup.js`).
- After adding or removing native modules, run `cd ios && pod install`. Android autolinks.
