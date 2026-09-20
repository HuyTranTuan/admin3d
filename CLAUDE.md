# Artivox (admin3d) — CLAUDE.md

React Native (Expo, expo-router) mobile ops app for Artivox staff/admins — the mobile counterpart to the `admin` web dashboard. 100% TypeScript. See [../shop3d/be/CLAUDE.md](../../shop3d/be/CLAUDE.md) for the backend contract and [../shop3d/admin/CLAUDE.md](../../shop3d/admin/CLAUDE.md) for the web admin this app mirrors.

> Expo has changed — read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.

## Stack

- Expo SDK 54, React Native 0.81, React 19, expo-router 6 (file-based routing, `app/`)
- TypeScript everywhere — `.ts`/`.tsx` only, `allowJs: false`, `strict: true`, `@/*` → `src/*` path alias
- State: Zustand (+ AsyncStorage persistence) for auth/UI/toast; local component state for server data (no TanStack Query — kept simple per this app's smaller scope)
- Network: Axios (`src/api/api.ts`) with interceptor-based 401 refresh queue; Socket.IO client for chat + notifications
- Design: hand-rolled dark "ops" design system ported from a Claude Design mockup ("Vigo Workshop App") — tokens in `src/theme/tokens.ts`

## Structure

```
app/                        # expo-router routes (file-based)
├── _layout.tsx              # root: fonts, auth-store hydration gate, ToastHost
├── +not-found.tsx           # global 404
├── (auth)/
│   ├── _layout.tsx           # redirects to (app) if already signed in
│   └── sign-in.tsx
└── (app)/
    ├── _layout.tsx           # protected-route guard (redirect to sign-in) + Stack for child screens
    ├── index.tsx             # the app shell: Header + TabBar + Workspace/Showroom/Inventory/Chat + panels
    ├── forbidden.tsx         # 403 screen
    ├── orders/[orderNumber].tsx   # order detail — approve/reject
    ├── chat/[roomId].tsx          # chat thread (internal or support)
    ├── notifications/index.tsx    # full notification list
    └── product/[slug].tsx         # product detail

src/
├── api/            # api.ts (axios instance + GET/POST/PUT/PATCH/DEL), interceptors.ts (401 refresh queue)
├── components/      # shell/ (Header, TabBar, DropdownPanel, Notification/AccountPanel, DetailHeader),
│                     # workspace/, showroom/, inventory/, chat/, notifications/, ui/ (EmptyState, LoadingState, Pill, StatusChip)
├── config/          # env.ts — EXPO_PUBLIC_* resolution, throws if unset in a production build
├── hooks/            # useAuth, useDebounce, useTranslation, useToast, useRBAC, useTapOutsideClose,
│                     # useInfinityLoad, useNotificationSocket, useChatSocket, useShellData
├── i18n/language/    # en.json, vn.json — flat-key dicts consumed by useTranslation
├── screens/          # tab-body screens rendered inside (app)/index.tsx (Workspace/Showroom/Inventory/ChatList)
├── services/         # one file per API resource, thin wrappers over src/api/api.ts
├── store/            # authStore, uiStore, toastStore (Zustand)
├── theme/            # tokens.ts — colors/radius/spacing/fontFamily
├── types/            # models.ts — domain types mirrored from the backend Prisma schema
└── utils/            # format.ts (currency/date/relative-time/initials)
```

## Code conventions

- TypeScript only. No `.js`/`.jsx` in `app/` or `src/` — config files (`app.config.js`, `babel.config.js`, `eas.json`) stay CommonJS/JSON since Node/Metro load them directly, not the RN bundle.
- Import via the `@/*` alias (`@/hooks/useAuth`, `@/services/orderService`), never relative `../../..` chains.
- Data flow: Screen → hook/service → `src/api/api.ts` (never call axios directly from a component).
- Every hook here is a deliberate port of the matching hook in `admin/src/hooks/*.js` — same name, same call shape, so a dev familiar with the web admin can read this code immediately. Deviations (documented in each hook's file comment): `useTapOutsideClose` uses a full-screen `Pressable` overlay instead of DOM click-outside; `useInfinityLoad` returns `FlatList` props instead of an `IntersectionObserver` ref; `useToast` is backed by a Zustand store + `<ToastHost/>` instead of `react-toastify`.

## API client (`src/api/api.ts`)

- One axios instance, `baseURL` from `ENV.API_BASE_URL` (see Environment below).
- Exports `GET`, `POST`, `PUT`, `PATCH`, `DEL` — all unwrap the backend's `{status, message, data}` envelope (preserving `{data, pagination}` shape for paginated list endpoints).
- Centralized error handling: toasts the backend error message on failure (unless `{ hideToast: true }` passed), auto-signs-out and redirects to `/(auth)/sign-in` on a terminal 401, redirects to `/(app)/forbidden` on 403 (unless `{ hideForbiddenRedirect: true }`).
- `src/api/interceptors.ts` handles the 401 access-token refresh (single-flight queue, mirrors `admin/src/api/interceptors.js`).

## Environment / build-time API URL

- **Dev**: `.env` → `http://localhost:3600/api/v2` (backend's real dev port — see `be/server.js`, `APP_PORT`). The backend mounts only ONE API version at a time, selected by `APP_CURRENT_VERSION` in `be/.env` — it is currently `v2`, and the production backend (`api.artivox.shop`) only serves `/api/v2` (verified: `/api/v1/...` 404s there). Never point this app at `/api/v1`.
- **Production build**: `.env.production` + `eas.json`'s `env` blocks. Both are set so a build never silently falls back to localhost; `src/config/env.ts` also throws at runtime if `EXPO_PUBLIC_API_BASE_URL` is missing and `__DEV__` is false.
- Env vars **must** use the `EXPO_PUBLIC_` prefix and be referenced as `process.env.EXPO_PUBLIC_X` (dot notation only — Metro inlines them at build time, no destructuring).
- `.env` and `.env.production` are gitignored; `.env.example` is the checked-in template.

## Domain mapping (design → real backend)

The visual design (dark theme, 4-tab shell, approval-queue/detail pattern) came from a print-farm mockup with no backing domain in this codebase. Content was rewired to the real Artivox backend:

| Tab / screen  | Backing data                                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace     | `GET /admin/dashboard` (ADMIN) or `/admin/staff/dashboard`; approval queue = `PENDING` orders + unapproved articles, gated by `useRBAC` |
| Showroom      | `GET /catalog/products` — browse only, no POS/cart (none exists server-side)                                                            |
| Inventory     | `GET /catalog/products` filtered client-side by low stock                                                                               |
| Chat          | Merges `GET /chat/internal-rooms` (staff/admin) + `GET /chat/rooms` (customer support) into one filtered list                           |
| Order detail  | `GET /orders/number/:orderNumber`, approve via `PATCH /orders/:orderNumber/approve`, reject via `POST /orders/:orderNumber/cancel`      |
| Notifications | `GET /notifications` + `/notifications/unread-count`, live via Socket.IO `/notifications` namespace                                     |

Roles: backend `AdminRole` is `ADMIN | STAFF` only (no `MANAGER`). `useRBAC` gates UI by `isAdmin` plus per-resource `Permission` flags (e.g. `ORDER_APPROVED`) — enforcement is client-side UI-only, matching the web admin; the backend authorizes at the route layer (`ADMIN`/`STAFF`).

## Testing checklist before committing

- [ ] `npx tsc --noEmit` clean
- [ ] `npx expo export --platform android` bundles without Metro errors
- [ ] Backend running locally (`be/`, port 3600) and `.env` points at it for manual verification
- [ ] No new `.js`/`.jsx` files under `app/` or `src/`
- [ ] New API calls go through `src/api/api.ts`, not raw axios
