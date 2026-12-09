# Our Boutique

| Folder        | Stack                                   | Run |
|---------------|-----------------------------------------|-----|
| `mobile/user-app/`   | React Native (customer mobile app)      | `npm start`, then `npm run android` / `npm run ios` |
| `mobile/vendor-app/` | React Native (vendor mobile app)        | `npm start`, then `npm run android` / `npm run ios` |
| `web/`        | React + Vite + MUI (12-column Grid)     | `npm run dev` → http://localhost:5173 |
| `backend/`    | Node.js + Express                       | `npm run dev` → http://localhost:5000/api/health |
| `shared/contract/` | Plain TypeScript | Order lifecycle, pricing and demo fixtures shared by all apps |

## One order flow for all apps
The web, the customer app and the partner app follow one contract — see
[docs/ORDER_FLOW.md](docs/ORDER_FLOW.md). Edit only `shared/contract/`, then run
`node scripts/sync-contract.mjs` to copy it into each app (`--check` verifies the copies).

## First-time setup
- iOS: `cd mobile/user-app/ios && pod install` (same for `mobile/vendor-app`)
- Backend: copy `backend/.env.example` to `backend/.env`
- Web: copy `web/.env.example` to `web/.env`

## Web grid
Use `GridContainer` / `GridItem` from `web/src/components/layout/GridContainer.tsx`.
`size` is out of 12 columns, per breakpoint:

```tsx
<GridContainer spacing={3}>
  <GridItem size={{ xs: 12, md: 4 }}>Sidebar</GridItem>
  <GridItem size={{ xs: 12, md: 8 }}>Content</GridItem>
</GridContainer>
```
Breakpoints: xs 0, sm 600, md 900, lg 1200, xl 1536.
