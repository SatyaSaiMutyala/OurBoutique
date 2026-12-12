# Partner (Vendor) App — UI conventions

The UI replicates the "My Style Boutique" partner-app design (390pt iPhone frames) and must stay responsive
from small phones to tablets. UI-only for now: **dummy data, no API calls**.

## Folder layout (`src/`)

| Folder | What goes there |
|---|---|
| `app/` | `App.tsx` — providers (SafeArea, Snackbar, Navigation) |
| `navigation/` | `RootNavigator` (stack), `MainTabs`, custom `BottomTabBar`, `routes.ts`, `types.ts` |
| `screens/<Name>/` | `<Name>Screen.tsx` + `index.ts`. Screen-only pieces go in `screens/<Name>/components/` |
| `components/common/` | Design-system primitives (AppText, Icon, Button, Chip, Tag, Section, ListRow, …) |
| `components/layout/` | `Screen`, `GradientHeader`, `StickyFooter`, `ResponsiveContainer`, `ResponsiveGrid` |
| `components/animations/` | `FadeInUp`, `Pulse`, `Float`, `Drive`, `Spin`, `Shine` |
| `components/feedback/` | `SnackbarProvider` / `useSnackbar()` — bottom-centre snackbar (backend errors go here) |
| `components/<domain>/` | Reusable pieces shared by a feature: `auth/`, `onboarding/`, `orders/`, `work/`, `money/`, `store/` |
| `data/` | Dummy data (one file per domain), re-exported from `data/index.ts` |
| `assets/images/` | Images from the design, accessed only through `assets/images/index.ts` (`images.*`) |
| `theme/` | Tokens (`colors`, `gradients`, `shadows`, `radius`) + responsive system |
| `types/` | Shared domain models |
| `store/` | `OrdersProvider` / `useOrders()` / `useOrder(id)` — in-memory orders, wallet, transactions |
| `utils/` | `formatINR`, `formatPhone`, order helpers (`orderValue`, `earningOf`, `WORK_STAGES`, …) |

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

## Order flow, pricing & sample data — cross-app contract

The customer web, the customer app and this app follow **one** order contract:
see [`docs/ORDER_FLOW.md`](../../../docs/ORDER_FLOW.md) (repo root). Its code lives in
`shared/contract/`; this app imports the generated copy in `src/contract/` — **never edit it here**
(change `shared/contract/` and run `node scripts/sync-contract.mjs`).

* `OrderStage` (`types/models.ts`) **is** the contract's `OrderStatus` (incl. `cancelled` — the customer
  cancelled a free booking before the visit). Every `switch` on `order.stage` must handle all statuses.
* Store actions (`OrdersProvider`) change status only through `nextStatus(status, event)`; an action that
  isn't allowed returns `false`, changes nothing, and the calling screen shows a snackbar error.
* Money comes from `quoteOrder` (`utils/orders.ts`: `quoteOf`, `orderValue`, `commissionOf`, `earningOf`,
  `customerPaysOf`, `orderExtras`). Seed orders list item prices only — never hand-type home visit /
  fastrack charges or commission.
* Seed ids, customers and statuses must equal `PARTNER_ORDERS`; MB1024 must equal its `CUSTOMER_ORDERS`
  fixture (`__tests__/contract.test.ts`).

## Payment rule (same as the user app)

Booking is **free** for the customer. The partner accepts the request, visits, verifies the visit
code, takes every person's measurements (customers never enter them while booking) and collects
the fabric (`submitMeasurements` stores an `OrderMeasurements` on the order). The customer then
pays the order amount in their app (`awaitingPayment` → `fabricCollected`). Only after payment does
stitching start. There is **no** advance and **no** balance to collect at delivery.
Until the backend exists, the customer's payment and delivery confirmation are simulated by
`OrdersProvider` after the contract's delays (`DEMO_CUSTOMER_*_AFTER_MS` in `src/contract`).
