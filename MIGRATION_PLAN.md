# ParkEZ — Module-by-Module React Native Migration Plan

> **Purpose:** This document is a step-by-step engineering blueprint to migrate the ParkEZ web prototype (`frontend/`) into a scalable, production-ready React Native (Expo) application (`mobile/`).
>
> **Core Principle:** Treat `frontend/` strictly as an **MVP product reference—not the final UI or architecture**. Our goal in `mobile/` is a **production-grade iOS & Android app**. Every module, library, and folder below includes **What it does**, **Why we use it**, and **Where it fits in the whole app**—so every developer on the team understands the architecture and can build **one module at a time** without guesswork.

---

## 1. Current State of `mobile/` (What Already Exists)

Before writing any code, here is what is currently in `mobile/` after inspecting `mobile/package.json`, `mobile/assets/`, and `mobile/src/`:

1. **Dependencies Already Installed (`mobile/package.json`):**
   - **Core & Navigation:** `expo` (`~58.1.3`), `react-native` (`0.88.2`), `expo-router` (`~58.1.0`), `react-native-screens`, `react-native-safe-area-context`, `react-native-gesture-handler`, `react-native-reanimated`.
   - **State & Data:** `zustand` (`^5.1.0`), `@tanstack/react-query` (`^5.108.7`), `react-hook-form` (`^7.93.0`), `@hookform/resolvers`, `zod` (`^4.6.7`), `date-fns` (`^4.4.0`).
   - **Storage:** `react-native-mmkv` (`^4.3.2`), `expo-secure-store` (`~58.0.4`).
   - **Native Capabilities:** `react-native-maps` (`1.29.11`), `expo-location`, `expo-camera`, `expo-image-picker`, `expo-notifications`, `expo-linking`, `react-native-qrcode-svg`, `expo-glass-effect`, `expo-image`.
   - **UI & Icons:** `lucide-react-native`, `react-native-svg`, `@gorhom/bottom-sheet`.
   - **Testing:** `jest`, `jest-expo`, `@testing-library/react-native`.
2. **Assets Already Staged (`mobile/assets/images/spots/`):**
   - `covered-carport.png`, `greenwood-driveway.png`, `metro-commercial-deck.png`, `welcome-sedan.png`.
3. **Existing `mobile/src/` Structure:**
   - `src/constants/theme.ts` — Expo template light/dark colors, font helpers, spacing (`half`..`six`).
   - `src/hooks/use-theme.ts` & `use-color-scheme.ts` — Theme selector hook.
   - `src/components/themed-text.tsx` & `themed-view.tsx` — Base themed wrappers.
   - Empty scaffold folders ready to use: `src/types/`, `src/utils/`, `src/utils/__tests__/`, `src/__tests__/`.
   - **Broken template entry files:** `src/app/_layout.tsx` and `src/app/index.tsx` still import deleted template components (`animated-icon`, `app-tabs`, `hint-row`, `web-badge`). These will be cleanly replaced in **Module 3 (Priority 3 — Shared UI Kit & Navigation Shell)**.

---

## 2. The Big Picture: How ParkEZ Works

ParkEZ is a **3-role neighborhood parking marketplace** with **cash-only settlement** (`Cash at spot`):

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         PARKEZ MOBILE APP                               │
│                                                                         │
│  ┌──────────────┐   ┌──────────────────┐   ┌─────────────────────────┐  │
│  │ Driver/Rider │   │    Homeowner     │   │  Commercial Lot Owner   │  │
│  │              │   │  (Free Hosting)  │   │  (Subscription + Quota) │  │
│  ├──────────────┤   ├──────────────────┤   ├─────────────────────────┤  │
│  │ • Explore    │   │ • Dashboard      │   │ • Lot Dashboard         │  │
│  │ • Bookings   │   │ • Space/Pricing  │   │ • Lot Setup & Quota     │  │
│  │ • Vehicles   │   │ • Parking Log    │   │ • Parking Log           │  │
│  │ • Chat/Prof. │   │ • Chat/Profile   │   │ • Profile & Settings    │  │
│  └──────┬───────┘   └────────┬─────────┘   └────────────┬────────────┘  │
│         │                    │                          │               │
│         └────────────────────┼──────────────────────────┘               │
│                              ▼                                          │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │ Shared Core: Auth/OTP · Vehicle Fit Engine · Cash Pricing Engine  │  │
│  │              QR/PIN Check-In · 24h Disputes · Gov ID Verification │  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key Architectural Rules from `frontend/`
- **Source of truth for business logic:** `frontend/src/lib/parkez-model.ts` (vehicle fit check, cash total + overstay calculation, spot filtering, 4-tab-per-role rules).
- **Commercial Lots have NO chat:** Only Home Parking supports in-app chat (`chat` / `chat-thread`). Commercial lots use Instant Book + QR/PIN + phone call only.
- **28 screens + 3 modals** are implemented in `frontend/src/features/parkez/ParkEZApp.tsx` (1,997 lines). We will migrate those 28 screens + 3 modals first for 1:1 parity, then add the remaining 12 planned screens from `USER_FLOWS_AND_SCREENS.md`.

### Data Sources: Where Every Piece of Data Comes From

| Domain / Feature | Primary Source | External Web Service / SDK | Local Device / Cache |
| :--- | :--- | :--- | :--- |
| **Auth & Phone OTP** | ParkEZ Backend (`/api/v1/auth/*`) | Google Sign-In OAuth SDK + SMS OTP Gateway (via Backend) | `expo-secure-store` (JWT access/refresh tokens) |
| **Spots & Map Discovery** | ParkEZ Backend (`/api/v1/spots`, PostGIS geo-search) | Google Maps / Apple Maps SDK (`react-native-maps`), `expo-location` (GPS) | TanStack Query in-memory cache |
| **User Vehicles** | ParkEZ Backend (`/api/v1/vehicles`) | — | TanStack Query + `MMKV` (`selectedVehicleId`) |
| **Bookings & Live Timers** | ParkEZ Backend (`/api/v1/bookings`) + WebSocket (`booking.*`) | `expo-notifications` (FCM/APNs push alerts) | `MMKV` (offline QR/PIN ticket cache) + `serverClockOffset` |
| **Check-In / Gate QR** | ParkEZ Backend (`/api/v1/bookings/:id/check-in`, `/lots/:id/gate`) | `expo-camera` (QR scanner) | `react-native-qrcode-svg` (local QR rendering) |
| **Homeowner & Lot Ops** | ParkEZ Backend (`/api/v1/host/*`, `/api/v1/lots/*`) + WebSocket | `expo-image-picker` (space photos) → Object Storage (S3/GCS) | `MMKV` (active role & UI preferences) |
| **Home Parking Chat** | ParkEZ Backend (`/api/v1/chat/*`) + WebSocket (`chat.message`) | `expo-notifications` (new message push) + Apple/Google Maps (`Linking`) | TanStack Query cache |
| **Gov ID & Disputes** | ParkEZ Backend (`/api/v1/verifications`, `/api/v1/disputes`) | Pre-signed S3/GCS Object Storage (`PUT` upload) + `expo-camera`/`image-picker` | **Never cached on disk** (Gov ID PII) |
| **Calls & External Maps** | — | Native Phone Dialer (`tel:`), Apple Maps / Google Maps (`Linking`) | Device OS |

---

## 3. Target Folder Architecture (`mobile/src/`)

Each folder has a single clear responsibility so multiple developers can work in parallel without merge conflicts:

```text
mobile/src/
├── app/                # Expo Router routes ONLY (thin 5-15 line wrappers)
├── modules/            # Feature slices (each team member can own a module)
│   ├── auth/           # Onboarding, Google/Phone OTP, Terms, Role select, Sub
│   ├── explore/        # Map + List, SpotCard, Filter bottom sheet
│   ├── vehicles/       # My Vehicles, Add/Edit Vehicle, Fit check badge
│   ├── booking/        # Summary, Pending 15m tracker, Active Session, Receipt, Rating
│   ├── homeowner/      # Host Dashboard, Requests queue, Space & Pricing setup
│   ├── commercial/     # Lot Dashboard, Quota setup, Gate QR & manual entry/exit
│   ├── chat/           # Chat Inbox & Thread (Home Parking only)
│   ├── profile/        # Self/Public Profile, Gov ID Verification, Role Switcher
│   └── disputes/       # 24h Report Issue modal & evidence upload
├── components/         # Shared UI design-system primitives (AppButton, Card, Pill, etc.)
├── constants/          # SINGLE Constants & Messages Library (index.ts, theme.ts, parkez.ts, messages.ts)
├── hooks/              # Reusable hooks (timers, app-state sync, location permissions)
├── middlewares/        # Request/response interceptors & app lifecycle sync
├── services/           # API client + domain services (mock-first, backend-ready)
├── store/              # Zustand client state stores (one small store per domain)
├── types/              # Shared TypeScript domain & API DTO types
└── utils/              # Logging library (logger.ts) + pure business logic & formatters
```

### Standard Feature Folder Layout (`src/modules/<feature>/`)

Every feature module **must** follow this minimal, uniform structure—do **not** create unnecessary files or per-feature copies of shared layers:

```text
src/modules/<feature>/
├── screens/            # Screen components (e.g., ExploreScreen.tsx)
├── components/         # Feature-only UI subcomponents (e.g., SpotCard.tsx) — only if not reusable app-wide
├── hooks/              # Feature-only React Query / form hooks
└── index.ts            # Public barrel exporting screens for src/app/ route wrappers
```

---

## 4. Why Each Layer & Library Exists (Context & Rationale)

| Layer / Tool | What It Does | Why We Use It (Scaling & Collaboration) | Where It Fits in ParkEZ |
| :--- | :--- | :--- | :--- |
| **`utils/`** (`parkez-model` logic) | Pure TypeScript functions for vehicle fit, cash pricing, overstay, and spot filtering. | Zero React/RN dependencies—100% unit-testable with Jest and reusable across any screen. | Used by `explore`, `booking`, `vehicles`, `homeowner`, and `commercial`. |
| **`constants/`** (Constants & Messages Library) | Single centralized home for `theme.ts`, `parkez.ts` (roles, amenities, rules), and `messages.ts` (`logging`, `notFound`, `notExist`, `validation`, `network`, `booking` strings), re-exported from `constants/index.ts`. | Prevents developers from creating duplicate constants or hardcoding conflicting error/not-found strings across screens. | Imported via `@/constants` by `utils/logger.ts`, `services/`, `components/`, and all `modules/`. |
| **`utils/logger.ts`** (Logging Library) | Centralized structured logger (`logger.debug/info/warn/error(tag, message, meta)`) with `requestId` context and dev/Sentry sinks. | Bans scattered `console.log` calls, ensures consistent log formatting, and pairs with `MESSAGES.logging` for searchable diagnostics. | Used by `middlewares/`, `services/`, `store/`, and `modules/` error boundaries. |
| **`components/`** (UI Kit) | `AppButton`, `Card`, `Pill`, `SectionTitle`, `GlassContainer`, `ScreenHeader`, `NoticeBanner`. | Gives the whole team identical building blocks matching the web design system, preventing UI drift. | Composed by every screen in `modules/`. |
| **`zustand`** (`store/`) | Lightweight client-side global state split into small stores (`auth`, `role`, `exploreFilter`, `booking`, `ui`). | Unlike one giant `useState` file or nested React Contexts, separate stores prevent unnecessary re-renders and git merge conflicts. | Holds active role, selected vehicle, active filters, and UI notices. |
| **`@tanstack/react-query`** | Manages async data fetching, caching, loading/error states, and cache invalidation. | Standardizes how every developer fetches spots, bookings, and logs. Eliminates manual `isLoading`/`error` boilerplate. | Wraps all `services/` calls in `modules/*/hooks/`. |
| **`services/`** (Adapter Pattern) | Typed functions (`spots.service.ts`, `bookings.service.ts`) with a `USE_MOCK_API` toggle. | Unblocks mobile development while backend APIs are built. Swapping mocks for real HTTP calls touches only `services/`, never screens. | Sits between `middlewares/` (HTTP client) and React Query hooks. |
| **`middlewares/`** | Auth token attachment, 401 refresh, error normalization, dev logging, and `AppState` timer sync. | Keeps cross-cutting concerns out of feature code. `AppState` sync ensures 15m/20m/session countdowns stay accurate when the app is backgrounded. | Wraps `services/api/client.ts` and root `_layout.tsx`. |
| **`react-native-mmkv` & `expo-secure-store`** | Fast synchronous local storage (`MMKV`) + encrypted keychain/keystore (`SecureStore`). | `localStorage` does not exist in RN. `SecureStore` protects auth tokens/PINs; `MMKV` persists role & filters ~30x faster than AsyncStorage. | Wrapped behind `services/storage.service.ts`. |
| **`expo-router`** (`src/app/`) | File-based native navigation (Stack, Tabs, Modals, Deep Links). | Replaces `ParkEZApp.tsx`'s manual `screenStack` array with real native transitions, Android hardware back button support, and deep linking. | Thin route files in `src/app/` render screens from `src/modules/`. |
| **`react-hook-form` + `zod`** | Schema-driven form state and validation. | Prevents scattered `useState` + manual regex checks across Vehicle, Space, Setup, and Phone/OTP forms. | Used in `auth`, `vehicles`, `homeowner`, `commercial`, `disputes`. |

---

## 5. Module-by-Module Implementation Roadmap (Kanban & Priority Architecture)

To let every team member pick up a module and code with **minimum interdependency**, modules are designed around two rules:
1. **Strict Folder Ownership & Zero Cross-Module Imports:** Each feature module owns its own folder (`src/modules/<name>/`) and its own thin route files (`src/app/<group>/<route>.tsx`). Peer feature modules **never import from each other**—they navigate via `expo-router` route paths/params and share state only through `src/types/`, `src/utils/`, `src/services/`, `src/store/`, and `src/components/`.
2. **Kanban Priority Ordering (`Priority 1` = Highest / Do First):** Upload each module below as a card in **`goodOldKanBan`** with its assigned **Priority**. Team members always pick the lowest available Priority number first (`1` → `2` → `3` → `4` → `5`). All modules sharing the same Priority number have **zero dependency on each other** and can be built **in parallel** by different developers.

### Kanban Upload & Dependency Matrix

| Module | Kanban Priority | Depends On | Blocks | Owned Folder(s) | Parallelizable? |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Module 1: Foundation (Types, Constants, Theme & Pure Logic)** | **1** | None | Module 2 | `src/types/`, `src/constants/`, `src/utils/` | Start first |
| **Module 2: Core Infrastructure (Storage, Services, Middlewares & Stores)** | **2** | Priority 1 | Module 3 | `src/services/`, `src/middlewares/`, `src/store/` | Sequential after P1 |
| **Module 3: Shared UI Kit & Expo Router Navigation Shell** | **3** | Priority 1, 2 | All Priority 4+ | `src/components/`, `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/(auth\|driver\|homeowner\|commercial)/_layout.tsx` | Sequential after P2 |
| **Module 4A: Auth & Onboarding** | **4** | Priority 1–3 | None (routes into tabs) | `src/modules/auth/`, `src/app/(auth)/*` | Yes (with all P4) |
| **Module 4B: Driver Vehicles** | **4** | Priority 1–3 | Optional enhance for 4C/5A | `src/modules/vehicles/`, `src/app/(driver)/vehicles*` | Yes (with all P4) |
| **Module 4C: Driver Explore & Spot Discovery** | **4** | Priority 1–3 | 5A (entry point) | `src/modules/explore/`, `src/app/(driver)/explore*`, `spot/[id]` | Yes (with all P4) |
| **Module 4D: Homeowner Operations** | **4** | Priority 1–3 | 5A/5B (host session/chat) | `src/modules/homeowner/`, `src/app/(homeowner)/*` | Yes (with all P4) |
| **Module 4E: Commercial Lot Operations** | **4** | Priority 1–3 | None | `src/modules/commercial/`, `src/app/(commercial)/*` | Yes (with all P4) |
| **Module 4F: Profile & Gov ID Verification** | **4** | Priority 1–3 | None | `src/modules/profile/`, `src/app/*/profile*`, `verify` | Yes (with all P4) |
| **Module 5A: Booking Lifecycle, Check-In, Receipt & Rating** | **5** | Priority 1–3 (integrates with 4B/4C/4D routes) | 5B, 5C | `src/modules/booking/`, `src/app/(driver)/bookings*`, `booking/*` | Yes (with 5B/5C) |
| **Module 5B: Home Parking Chat** | **5** | Priority 1–3, 5A/4D route links | 5C (chat proof) | `src/modules/chat/`, `src/app/*/chat*` | Yes (with 5A/5C) |
| **Module 5C: 24h Disputes & Report Issue Modal** | **5** | Priority 1–3, 5A (Receipt) | None | `src/modules/disputes/`, `src/app/modals/report-issue.tsx` | Yes (with 5A/5B) |

---

### Module 1: Foundation — Common Types, Constants Library, Logging Library & Pure Logic
* **Kanban Priority:** `1` *(Pick up first)*
* **Depends On:** None
* **Blocks:** Module 2 (Priority 2)
* **Owned Folders:** `src/types/`, `src/constants/`, `src/utils/`
* **What it does:** Establishes the **single common place** for all shared TypeScript contracts, the **Constants & Messages Library**, the **Logging Library**, design tokens, and pure ParkEZ domain rules.
* **Why we do this first:** Building all common files first guarantees every team member uses the exact same types, constants, error/not-found messages, and logger—preventing duplicate `constants.ts` files, hardcoded strings, or inconsistent logs across modules.
* **Where it fits:** The bedrock layer imported by every other module.
* **Files to create (in order):**
  1. **Common Types (`src/types/`):**
     - `src/types/domain.ts` — `Role`, `VehicleType`, `ParkingType`, `TabId`, `Vehicle`, `Booking`, `BookingStatus`, `ParkingRecord`, `ChatMessage`, `RatingTarget`.
     - `src/types/api.ts` — Split `PublicSpotDTO` (Explore/Details) from `HostSpaceDTO` & `CommercialLotDTO` (Owner/Lot config); define cursor-paginated `PaginatedResponse<T>` (`{ items, nextCursor }`) and standard `ApiError` (`{ code, message, requestId, details }`).
  2. **Constants & Messages Library (`src/constants/`):**
     - `src/constants/theme.ts` — Convert `frontend/src/styles.css` `oklch` tokens (`cobalt`, `marine`, `alabaster`, `canvas`, `sage`, `terra`, `line`, `softBlue`, `mapGround`, `mapRoad`) to Hex/RGBA light & dark palettes, plus `tabular-nums` typography helpers and card radii (`20`).
     - `src/constants/parkez.ts` — `ROLE_TABS`, `ROLE_NAMES`, `SETTLEMENT_METHODS`, `AMENITY_CHOICES`, `ISSUE_REASONS`, `ISSUE_WINDOW_SECONDS` *(never store `CHECK_IN_PIN` here; keep mock PINs strictly inside `services/mockData.ts`)*.
     - `src/constants/messages.ts` — Centralized `MESSAGES` dictionary grouped by domain:
       - `logging`: standardized log templates/prefixes (`API_REQUEST`, `API_ERROR`, `AUTH_REFRESH`, `BOOKING_TRANSITION`, `STORAGE_ERROR`, `WS_RECONNECT`).
       - `notFound` / `notExist`: user-facing empty/missing states (`SPOT_NOT_FOUND`, `BOOKING_NOT_FOUND`, `VEHICLE_NOT_EXIST`, `USER_NOT_EXIST`, `CHAT_THREAD_NOT_FOUND`, `ROUTE_NOT_FOUND`).
       - `validation` / `auth` / `booking` / `network`: form validation errors, OTP/session expiry, `409 Conflict` / quota messages, offline & generic fallback errors.
     - `src/constants/index.ts` — Single barrel re-exporting `theme`, `parkez`, and `MESSAGES` so every module imports from `@/constants`.
  3. **Logging Library (`src/utils/logger.ts`):**
     - Structured `logger` (`debug`, `info`, `warn`, `error`) accepting `(scope: string, message: string, meta?: Record<string, unknown>)`; formats timestamps & `requestId`, suppresses `debug` in production, redacts PII/tokens/PINs, and forwards `error` events to crash reporting (Sentry).
  4. **Pure Business Logic (`src/utils/`):**
     - `src/utils/formatters.ts` — `formatMoney`, `formatClock`, `formatShortTime`, `formatDuration`.
     - `src/utils/vehicleFit.ts` — `checkVehicleFit()`.
     - `src/utils/pricing.ts` — `calculateCashTotal()` (for **pre-booking estimates & live UI previews only**; backend owns the final settlement ledger), `getSpotRate()`.
     - `src/utils/spotFilters.ts` — `filterSpots()`, `AMENITY_ALIASES`.
     - `src/utils/__tests__/parkezModel.test.ts` — Port all tests from `frontend/src/lib/parkez-model.test.ts`.
* **Done Check:** `npx tsc --noEmit` passes, `MESSAGES` & `logger` are exported from `@/constants` and `@/utils/logger`, and all Jest tests in `parkezModel.test.ts` pass.

---

### Module 2: Core Infrastructure — Storage, Services, Middlewares & Stores
* **Kanban Priority:** `2`
* **Depends On:** Module 1 (Priority 1)
* **Blocks:** Module 3 (Priority 3)
* **Owned Folders:** `src/services/`, `src/middlewares/`, `src/store/`
* **What it does:** Sets up persistent storage, mock-first API services, request/error middlewares, and Zustand state stores.
* **Why we do this before UI:** Screens should never hold raw mock arrays or `fetch` logic directly. Separating state and services early prevents building another 2,000-line `ParkEZApp.tsx` and lets all Priority 4+ feature developers code against stable service contracts and mock data independently.
* **Where it fits:** Data & state backbone connecting UI modules to local storage and future REST/WebSocket APIs.
* **Files to create:**
  - `src/services/storage.service.ts` — Typed wrappers around `react-native-mmkv` (preferences, active role) and `expo-secure-store` (auth token, PIN).
  - `src/services/api/client.ts` & `endpoints.ts` — Base HTTP client with `USE_MOCK_API` flag; attaches `X-Request-ID` (UUID), `X-App-Version`, `X-Platform`, and `Idempotency-Key` on mutations.
  - `src/middlewares/auth.interceptor.ts`, `error.interceptor.ts`, `logger.interceptor.ts` — Token injection with 401 refresh mutex, structured `ApiError` parsing (branching on `error.code` + logging `requestId`), dev logging.
  - `src/middlewares/appState.middleware.ts` — `AppState` & `NetInfo` reconnect listener: computes `serverClockOffset`, re-syncs timers, and triggers `queryClient.invalidateQueries()` to recover missed WebSocket events.
  - `src/services/mockData.ts` — `INITIAL_SPOTS`, `INITIAL_VEHICLES`, `INITIAL_DRIVER_RECORDS`, `INITIAL_HOME_RECORDS`, `INITIAL_LOT_RECORDS`, `REVIEW_ROWS`.
  - Domain services: `auth.service.ts`, `spots.service.ts`, `bookings.service.ts`, `vehicles.service.ts`, `chat.service.ts`, `disputes.service.ts`.
  - Zustand stores (`src/store/`): `auth.store.ts`, `role.store.ts`, `exploreFilter.store.ts`, `booking.store.ts`, `ui.store.ts`.
* **Done Check:** Store unit tests verify role switching, filter updates, and booking state transitions.

---

### Module 3: Shared UI Kit & Expo Router Navigation Shell
* **Kanban Priority:** `3`
* **Depends On:** Module 1 (Priority 1), Module 2 (Priority 2)
* **Blocks:** All Priority 4 & Priority 5 feature modules
* **Owned Folders:** `src/components/`, `src/app/_layout.tsx`, `src/app/index.tsx`, route group `_layout.tsx` files
* **What it does:** Builds reusable design-system components and replaces the broken template `src/app/` routes with ParkEZ's 3-role navigation architecture.
* **Why we do this next:** Once this module is done, the team fans out—every developer can build their Priority 4 feature screens in isolation inside `src/modules/` and plug them into thin route wrappers with zero merge conflicts.
* **Where it fits:** The visual and navigational skeleton of the entire app.
* **Files to create/update:**
  - `src/components/AppButton.tsx` (tones: `primary`, `secondary`, `soft`, `danger`), `Card.tsx`, `Pill.tsx` (`soft`, `good`, `warning`, `blue`), `SectionTitle.tsx`, `GlassContainer.tsx` (using `expo-glass-effect` / translucent fallback), `ScreenHeader.tsx`, `NoticeBanner.tsx`, `FloatingTabBar.tsx`, `QRCodeDisplay.tsx` (`react-native-qrcode-svg`).
  - `src/app/_layout.tsx` — Wrap app in `GestureHandlerRootView`, `SafeAreaProvider`, `QueryClientProvider`, `BottomSheetModalProvider`, `ThemeProvider`, and `NoticeBanner`.
  - `src/app/index.tsx` — Redirect to `/(auth)/welcome` if unauthenticated, or `/(driver)/explore`, `/(homeowner)/dashboard`, `/(commercial)/dashboard` based on `role.store`.
  - Route groups: `src/app/(auth)/_layout.tsx`, `src/app/(driver)/_layout.tsx`, `src/app/(homeowner)/_layout.tsx`, `src/app/(commercial)/_layout.tsx` (enforcing `ROLE_TABS` per role).
  - `src/app/modals/role-switcher.tsx` — Shared Role Switcher modal.
* **Done Check:** App boots cleanly on iOS/Android/Web with no missing imports; switching roles swaps the 4-tab bar accurately.

---

### Module 4A: Auth & Onboarding (`modules/auth/`)
* **Kanban Priority:** `4` *(Parallelizable with 4B–4F)*
* **Depends On:** Priority 1–3
* **Blocks:** None (ends by updating `auth.store` + `role.store` and routing via `expo-router`)
* **Owned Folders:** `src/modules/auth/`, `src/app/(auth)/*`
* **What it does:** Implements the 6 onboarding screens (`welcome`, `phone`, `otp`, `terms`, `roles`, `subscription`).
* **Why it's isolated:** Onboarding is a self-contained linear flow that ends by setting `auth.store` + `role.store` and routing into the chosen role's tab group.
* **Where it fits:** Entry point for new or signed-out users (Module A in `USER_FLOWS_AND_SCREENS.md`).
* **Screens & Components:**
  - `WelcomeScreen` (welcome-sedan hero, trust cards, Continue with Google button + `GoogleMark` SVG).
  - `PhoneScreen` (+91 country prefix, `react-hook-form` + `zod` phone validation).
  - `OtpScreen` (6-digit numeric input + server-driven `resendAvailableAt` / `Retry-After` countdown).
  - `TermsScreen` (4 cash-only & liability rules + mandatory agreement toggle).
  - `RoleSelectionScreen` (Driver / Homeowner / Commercial Lot cards).
  - `SubscriptionScreen` (Commercial Lot `Pro Lot ₹1,999/mo` tier).
  - Thin routes in `src/app/(auth)/`.
* **Data Sources:**
  - **Welcome / Google Auth:** Google OAuth SDK → `POST /api/v1/auth/google` (Backend) → tokens saved in `expo-secure-store`.
  - **Phone & OTP:** `POST /api/v1/auth/otp/send` & `/otp/verify` (Backend + external SMS Gateway) returning `resendAvailableAt` & user profile.
  - **Terms, Role & Subscription:** `POST /api/v1/users/me/terms`, `/role`, `/subscriptions` (Backend) + `MMKV` (`activeRole`). *(Mocked via `auth.service.ts` when `USE_MOCK_API=true`.)*
* **Done Check:** Complete onboarding flow for all 3 roles lands on the correct role dashboard/explore tab.

---

### Module 4B: Driver Vehicles (`modules/vehicles/`)
* **Kanban Priority:** `4` *(Parallelizable with 4A, 4C–4F)*
* **Depends On:** Priority 1–3
* **Blocks:** None (reads/writes `vehicles.service.ts` and `selectedVehicleId` in store; `Explore` & `Booking` consume that shared state)
* **Owned Folders:** `src/modules/vehicles/`, `src/app/(driver)/vehicles*`
* **What it does:** Lets drivers view, filter, add, edit, and select their default car/bike for Smart Vehicle Fit checks.
* **Why split from Explore:** Vehicles has its own CRUD screens and form validation (`react-hook-form` + `zod`). Splitting it lets one teammate build Vehicles while another builds Explore in parallel without touching the same files.
* **Where it fits:** Driver Tab 3 (`Vehicles`) + Add/Edit Vehicle form.
* **Screens & Components:**
  - `VehiclesListScreen`: Filter All/Car/Bike, set default vehicle (`selectedVehicleId` in `MMKV`/store) for fit checks.
  - `VehicleFormScreen`: Add/edit car or bike with plate, model, and dimensions (`length`, `width`, `height`).
  - Thin routes in `src/app/(driver)/`.
* **Data Sources:**
  - **Vehicles:** `GET/POST/PUT /api/v1/vehicles` (Backend) + `MMKV` for `selectedVehicleId`. *(Mocked via `vehicles.service.ts` when `USE_MOCK_API=true`.)*
* **Done Check:** Adding a vehicle and setting it as default persists in `MMKV`/store and updates `selectedVehicleId`.

---

### Module 4C: Driver Explore & Spot Discovery (`modules/explore/`)
* **Kanban Priority:** `4` *(Parallelizable with 4A, 4B, 4D–4F)*
* **Depends On:** Priority 1–3
* **Blocks:** Module 5A (Booking Summary entry point via `router.push`)
* **Owned Folders:** `src/modules/explore/`, `src/app/(driver)/explore*`, `src/app/(driver)/spot/[id].tsx`
* **What it does:** Lets drivers discover spots on a real map or list, filter by vehicle/radius/amenities, and inspect spot details & public profiles.
* **Why it's isolated:** Reads `selectedVehicleId` from the shared store and uses `checkVehicleFit()` from `utils/`—no direct imports from `modules/vehicles/` or `modules/booking/`.
* **Where it fits:** Core discovery experience for Drivers (Tab 1 + Spot Details + Host Public Profile).
* **Screens & Components:**
  - `ExploreScreen`: `react-native-maps` `MapView` with custom price-pill `Marker`s + `FlatList` (`useInfiniteQuery` cursor pagination) toggle, search bar, time-windowed geo-queries (`lat`, `lng`, `bbox`, `radiusMeters`, `startsAt`, `endsAt`), Car/Bike quick switch, `expo-location` current-location button.
  - `FilterBottomSheet` (`@gorhom/bottom-sheet`): Vehicle type, area picker, radius slider (`0.5–5 km`), parking type, Empty Now switch, amenities chips, duration pricing (`Hour`/`Day`/`Month`).
  - `SpotDetailsScreen`: Spot photo (`expo-image`), availability pill, Smart Vehicle Fit banner, Host/Lot card with `Linking.openURL('tel:...')`, amenities, cash pricing table, rules, and sticky bottom booking dock (routes to `/booking/summary?spotId=...`).
  - `PublicProfileScreen`: Host/Lot bio, reliability badges, sortable reviews (1-way for Lot, 2-way for Home).
* **Data Sources:**
  - **Map & Coordinates:** Device GPS (`expo-location`) + Google Maps / Apple Maps tile service (`react-native-maps`).
  - **Spots, Pricing & Availability:** `GET /api/v1/spots` & `GET /api/v1/spots/:id` (Backend PostGIS geo-query) cached in TanStack Query; phone calls open native dialer via `Linking.openURL('tel:...')`.
  - **Public Profile & Reviews:** `GET /api/v1/hosts/:id/public` & `GET /api/v1/reviews` (Backend).
* **Done Check:** Filtering by radius/EV/vehicle type updates map pins and list; selecting a spot shows accurate `checkVehicleFit` status.

---

### Module 4D: Homeowner Operations (`modules/homeowner/`)
* **Kanban Priority:** `4` *(Parallelizable with 4A–4C, 4E, 4F)*
* **Depends On:** Priority 1–3
* **Blocks:** Module 5A/5B (links to Host Active Session / Chat)
* **Owned Folders:** `src/modules/homeowner/`, `src/app/(homeowner)/*`
* **What it does:** Implements the Homeowner dashboard, space & pricing configuration, incoming request approval, and parking logs.
* **Why it's isolated:** Homeowner (1-bay driveway, manual accept/decline, arrival grace) has completely separate routes, services, and UI from Commercial Lots and Driver Explore.
* **Where it fits:** Complete workflow for the `homeowner` role (Tabs 1–3 + Incoming Requests).
* **Screens & Components:**
  - `HomeDashboardScreen`: Empty/Occupied availability toggle, incoming request alert card, listing preview, trust stats.
  - `IncomingRequestsScreen`: 15-min response countdown, driver verified badge + vehicle fit check, Accept/Decline actions.
  - `HomeSpaceScreen`: Pin preview, supported vehicles, bay dimensions, amenity switches, `expo-image-picker` photo slots, hourly Car/Bike cash rates, rules.
  - `ParkingLogScreen` (parameterized for Homeowner): Monthly cash total, All/Car/Bike filter, CSV export trigger.
* **Data Sources:**
  - **Homeowner Dashboard & Requests:** `GET /api/v1/host/dashboard`, `PATCH /api/v1/host/space/availability`, `POST /api/v1/bookings/:id/accept|decline` (Backend) + WebSocket/Push (`expo-notifications`) for incoming requests.
  - **Homeowner Space Photos:** `expo-image-picker` → pre-signed URL (`POST /api/v1/uploads/presign`) → direct `PUT` to S3/GCS Object Storage → `PUT /api/v1/host/space` (Backend).
  - **Parking Logs & CSV Export:** `GET /api/v1/logs` (Backend cursor-paginated) + `GET /api/v1/logs/export` (Backend CSV stream).
* **Done Check:** Availability toggle, space setup, and accepting/declining a home request work cleanly with mock/API services.

---

### Module 4E: Commercial Lot Operations (`modules/commercial/`)
* **Kanban Priority:** `4` *(Parallelizable with 4A–4D, 4F)*
* **Depends On:** Priority 1–3
* **Blocks:** None
* **Owned Folders:** `src/modules/commercial/`, `src/app/(commercial)/*`
* **What it does:** Implements the Commercial Lot operator dashboard, Car/Bike quota setup, gate QR terminal, and lot parking logs.
* **Why it's isolated:** Commercial Lot (multi-bay Car/Bike quotas, Instant Book, Gate QR terminal, no in-app chat) is completely independent of Homeowner and Driver modules.
* **Where it fits:** Complete workflow for the `commercial` role (Tabs 1–3 + Gate QR).
* **Screens & Components:**
  - `LotDashboardScreen`: Car & Bike quota progress bars (`occupied / total` & `free`), Scan QR / Manual Plate buttons, Instant Booking Feed.
  - `LotSetupScreen`: Quota +/- steppers (`carTotal`, `bikeTotal`), max height clearance warning, Instant Booking toggle, amenities, pricing tiers.
  - `LotGateScreen`: Printable/shareable `QRCodeDisplay` terminal code, Entry/Exit toggle, plate search, manual entry/exit confirmation.
  - `LotParkingLogScreen`: Monthly cash total, All/Car/Bike filter, CSV export trigger.
* **Data Sources:**
  - **Commercial Lot & Gate:** `GET/PUT /api/v1/lots/:id/setup`, `GET /api/v1/lots/:id/quota`, `POST /api/v1/lots/:id/gate/entry|exit` (Backend).
  - **Parking Logs & CSV Export:** `GET /api/v1/logs` & `GET /api/v1/logs/export` (Backend).
* **Done Check:** Lot setup updates Car/Bike quotas; gate entry/exit decrements/frees quota accurately.

---

### Module 4F: Profile & Gov ID Verification (`modules/profile/`)
* **Kanban Priority:** `4` *(Parallelizable with 4A–4E)*
* **Depends On:** Priority 1–3
* **Blocks:** None
* **Owned Folders:** `src/modules/profile/`, shared profile & verify routes
* **What it does:** Implements the shared Profile screen, Role Switcher trigger, and Gov ID Verification flow.
* **Why it's isolated:** Only reads `auth.store`, `role.store`, and `users/verifications` endpoints—does not depend on Booking, Explore, or Chat.
* **Where it fits:** Tab 4 (`Profile`) across Driver, Homeowner, and Commercial roles + `VerifyIdScreen`.
* **Screens & Components:**
  - `ProfileScreen`: User/Host/Lot card, Verified Badge status, registered vehicles summary, sortable Ratings Taken/Given, Switch Role section (opens `/modals/role-switcher`).
  - `VerifyIdScreen`: Document type selector (`Aadhaar`, `Driving License`, `Passport`), `expo-image-picker` / `expo-camera` front/back upload via pre-signed URLs (never cached in `expo-image` disk cache or `MMKV`) + selfie liveness check.
* **Data Sources:**
  - **Profile & Reviews:** `GET /api/v1/users/me` & `GET /api/v1/reviews` (Backend).
  - **Gov ID Verification:** Device Camera/Library (`expo-camera` / `expo-image-picker`) → pre-signed URL (`POST /api/v1/uploads/presign`) → direct `PUT` to S3/GCS Object Storage → `POST /api/v1/verifications` (Backend).
* **Done Check:** Gov ID verification updates `Verified` badge across Profile; role switching works from Profile.

---

### Module 5A: Booking Lifecycle, Check-In, Receipt & Rating (`modules/booking/`)
* **Kanban Priority:** `5` *(Parallelizable with 5B, 5C)*
* **Depends On:** Priority 1–3 (integrates navigation from `Explore` 4C, `Vehicles` 4B, and `Homeowner` 4D via route params)
* **Blocks:** Module 5B (active session chat link), Module 5C (24h dispute link on Receipt)
* **Owned Folders:** `src/modules/booking/`, `src/app/(driver)/bookings*`, `src/app/booking/*`
* **What it does:** Handles the full reservation lifecycle from Booking Summary → Pending Request / Instant Book → Active Session (QR/PIN) → Receipt → Rating.
* **Why Priority 5:** It contains the most complex state machine (`pending` → `confirmed` → `active` → `completed` / `cancelled` / `expired` / `no-show`), real-time countdown/elapsed timers, and receives navigation params from Explore/Homeowner.
* **Where it fits:** Shared transaction engine used by Drivers (Tab 2 + booking flow) and Homeowners (Host Active Session).
* **Screens & Components:**
  - `BookingSummaryScreen`: Vehicle selector, arrival/departure duration picker, Locked Agreed Cash Price card (estimate), free cancellation notice, and `409 Conflict` (`QUOTA_EXHAUSTED` / `SPOT_OCCUPIED`) recovery handling.
  - `PendingRequestScreen`: 15-minute live countdown (`useAppStateTimer` using `serverClockOffset`), Cancel Request (zero penalty), and cache invalidation when multi-requests auto-cancel.
  - `ActiveSessionScreen`: Elapsed clock, 15-min pre-expiry warning + Request Extension, Overstay cash preview, `expo-camera` QR scanner + server-verified 4-digit PIN (handles `429` lockout), Call & Chat (Home Parking only) actions, Complete Check-Out dock.
  - `MyBookingsScreen`: Active Parks vs. Previous Parks segmented tabs (`useInfiniteQuery` cursor pagination).
  - `ReceiptScreen`: Server-returned immutable settlement ledger (`baseAmount`, `overstayAmount`, `totalAmount`), 24-hour dispute window banner, Leave Rating CTA.
  - `RatingScreen`: 1–5 star selector, quick-tag chips, comment box (2-way for Home, 1-way for Lot).
* **Data Sources:**
  - **Bookings & Ledger:** `POST /api/v1/bookings`, `GET /api/v1/bookings`, `POST /api/v1/bookings/:id/check-in`, `/extend`, `/check-out` (Backend).
  - **Real-Time Updates & Timers:** Backend WebSocket (`booking.accepted`, `booking.auto_cancelled`, `booking.expired`) + `expo-notifications` (FCM/APNs push) + `serverClockOffset` (from Backend `/app-config`).
  - **QR Scanning & Offline Ticket:** `expo-camera` reads signed QR payload → Backend verifies; active ticket QR/PIN cached in `MMKV` for underground garages.
  - **Ratings:** `POST /api/v1/ratings` (Backend).
* **Done Check:** End-to-end Home Request and Commercial Instant Book flows work with accurate background-resilient timers.

---

### Module 5B: Home Parking Chat (`modules/chat/`)
* **Kanban Priority:** `5` *(Parallelizable with 5A, 5C)*
* **Depends On:** Priority 1–3, plus route links from active Home Parking sessions (4D / 5A)
* **Blocks:** Module 5C (optional chat screenshot proof)
* **Owned Folders:** `src/modules/chat/`, `src/app/*/chat*`
* **What it does:** Implements `ChatInboxScreen` and `ChatThreadScreen` for Driver ↔ Homeowner coordination.
* **Why Priority 5:** Attaches to active Home Parking bookings and enforces the Commercial Lot chat guard.
* **Where it fits:** Driver/Homeowner Tab 4 (`Chat`) + `chat-thread` screen.
* **Screens & Components:**
  - `ChatInboxScreen` & `ChatThreadScreen` (**strictly guarded for Home Parking only** — hidden/blocked for Commercial role): Anti-dispute safety banner, Share Live ETA, platform-aware Maps directions, message list + composer.
* **Data Sources:**
  - **Chat (Home Parking Only):** `GET /api/v1/chat/threads`, `GET/POST /api/v1/chat/threads/:id/messages` (Backend) + WebSocket (`chat.message`) + `expo-notifications` push; navigation link opens Apple Maps / Google Maps via `Linking`.
* **Done Check:** Commercial users cannot access Chat; Home Parking Driver & Homeowner can exchange messages and share ETA.

---

### Module 5C: 24h Disputes & Report Issue Modal (`modules/disputes/`)
* **Kanban Priority:** `5` *(Parallelizable with 5A, 5B)*
* **Depends On:** Priority 1–3, plus `bookingId` route param from completed `ReceiptScreen` (5A)
* **Blocks:** None
* **Owned Folders:** `src/modules/disputes/`, `src/app/modals/report-issue.tsx`
* **What it does:** Implements post-session 24-hour dispute reporting and evidence upload.
* **Why Priority 5:** Triggered from completed bookings/receipts within the 24-hour dispute window.
* **Where it fits:** Shared modal (`ReportIssueModal`) opened from `ReceiptScreen` or `MyBookingsScreen`.
* **Screens & Components:**
  - `ReportIssueModal`: 24-hour countdown badge, 5 dispute reasons, incident notes, photo/chat screenshot proof upload.
* **Data Sources:**
  - **24h Disputes:** Device Camera/Library (`expo-camera` / `expo-image-picker`) → pre-signed URL (`POST /api/v1/uploads/presign`) → direct `PUT` to S3/GCS Object Storage → `POST /api/v1/disputes` (Backend).
* **Done Check:** 24h dispute modal enforces the 24-hour window, attaches proof, and submits via `disputes.service.ts`.

---

## 6. Senior Architect's Production Blueprint (Beyond the Web MVP)

The `frontend/` app is an MVP prototype running on hardcoded local state. Taking ParkEZ to **production on iOS & Android** requires engineering practices that the web MVP did not need. Build these into the modules from day one:

### A. Production UX & Native Ergonomics (Not Web-in-a-Wrapper)
1. **Viewport-Based Map Queries & Pin Clustering:** The MVP renders 3 static pins. In production, fetch spots by map bounding box (`onRegionChangeComplete`, debounced 300ms) and cluster dense markers so the map stays at 60fps with thousands of spots.
2. **True Gesture-Driven Bottom Sheets:** Use `@gorhom/bottom-sheet` with snap points (e.g., `25%`, `55%`, `90%`) for Explore's spot list, Filters, Role Switcher, and Report Issue—instead of static overlaid views.
3. **Loading, Empty, Error & Offline States on Every Screen:** Every data-driven screen (`Explore`, `Bookings`, `Parking Log`, `Chat`) must implement **Skeleton loaders**, **Pull-to-Refresh (`RefreshControl`)**, **Retry error cards**, and **clear Empty states**.
4. **Haptics & Optimistic Updates:** Use `expo-haptics` on key confirmations (check-in, booking accepted, role switch). Apply optimistic UI on Homeowner's `Empty / Occupied` toggle and Chat message sending (with retry on failure).
5. **Keyboard & Accessibility Hygiene:** Wrap forms in `KeyboardAvoidingView` (or `react-native-keyboard-controller`), enforce `44×44pt` minimum touch targets, add `accessibilityLabel`/`accessibilityRole`, and test with iOS/Android Large Text scaling.

### B. Real-Time & Basement-Garage Reliability
1. **Server-Authoritative Timestamps (Never Trust Device Clock):** Do not rely on `setInterval` counting down local integers. Store `requestExpiresAt`, `graceEndsAt`, and `checkedInAt` as **server UTC ISO timestamps**, compute remaining/elapsed time against `Date.now() + serverClockOffset`, and re-sync on `AppState` foreground resume.
2. **Idempotency Keys on Financial/State Mutations:** Parking garages often have weak 3G/4G. Send an `Idempotency-Key` (UUID) header on `createBooking`, `checkIn`, `checkOut`, and `confirmCash` so network retries never create duplicate bookings or double-decrement commercial quota.
3. **Offline Ticket Caching & Network Awareness:** Use `@react-native-community/netinfo` to show a subtle offline banner when signal drops, and cache the active booking's **QR/PIN ticket** in `MMKV` so a driver can always check in/out in an underground garage.
4. **WebSockets + Push Notification Fallback:** Use WebSockets (or SSE) for live Homeowner request alerts and Home Parking chat when foregrounded, backed by `expo-notifications` (FCM/APNs) when backgrounded or killed.

### C. Security, Trust & Cash-Marketplace Fraud Prevention
1. **Token Refresh Mutex:** In `middlewares/auth.interceptor.ts`, queue concurrent `401` requests behind a single refresh-token promise so expired tokens don't trigger 5 parallel refresh calls and log the user out.
2. **Signed Dynamic QR Payloads:** Gate/check-in QR codes should encode a short-lived signed token (`bookingId + exp + nonce`) rather than a static ID, preventing screenshot reuse.
3. **Direct-to-Storage Media Uploads:** Gov ID photos (Aadhaar/DL/selfie) and 24h dispute evidence must be compressed on-device and uploaded via **pre-signed URLs** (S3/GCS) rather than base64-encoded through the API server.
4. **Environment Separation:** Use `app.config.ts` + EAS Build profiles (`development`, `preview`, `production`) to isolate API URLs, Google OAuth client IDs, and Maps keys. Never commit secrets to JS.

### D. Performance, Observability & Release Engineering
1. **Module-Level Error Boundaries & Crash Reporting:** Integrate `@sentry/react-native` (with EAS source-map uploads) and wrap each route/module in an `ErrorBoundary` so one failing widget never crashes the entire app.
2. **Typed Product Analytics:** Add a thin `services/analytics.service.ts` interface (`track('spot_viewed')`, `track('booking_created')`) to measure conversion funnels without coupling screens to a specific vendor SDK.
3. **List & Image Optimization:** Use `expo-image` with memory/disk caching and blurhash placeholders for spot photos; use `FlashList` (or tuned `FlatList` with `keyExtractor` + `React.memo`) for long `Parking Log` and `Bookings` lists.
4. **OTA Updates & Minimum-Version Gate:** Configure `expo-updates` (EAS Update) for fast JS hotfixes, plus a startup `/app-config` check that prompts users to update from the App Store / Play Store when breaking API changes ship.

### E. Backend-Driven API & Concurrency Contracts
1. **Treat Local Quota/Availability as Hints Only:** Always handle `409 Conflict` (`QUOTA_EXHAUSTED`, `SPOT_OCCUPIED`, `BOOKING_ALREADY_ACCEPTED`) by invalidating React Query caches and returning the user cleanly to Explore.
2. **Cursor Pagination Everywhere:** `Explore` (list), `My Bookings`, `Parking Log`, and `Chat` must consume `{ items, nextCursor }` via `useInfiniteQuery`—never unbounded arrays.
3. **Structured Errors & Request Tracing:** Send `X-Request-ID`, `X-App-Version`, and `X-Platform` on every request; branch error UI on machine-readable `error.code` and log `requestId` to Sentry.
4. **Server Clock Offset:** Sync `serverClockOffset = serverTime - Date.now()` from `/app-config` or auth responses so device clock skew cannot affect 15m/20m/24h timers.
5. **WebSocket Gap Recovery:** On `AppState` foreground or `NetInfo` reconnect, call `queryClient.invalidateQueries()` (or `/sync?since=...`) to catch missed state transitions.

---

## 7. Standards, Best Practices & Feature Folder Rules

To keep the codebase clean as multiple developers work in parallel, every PR must follow these rules:

### A. Common-First & No Unnecessary Files
1. **One Common Place for Constants & Messages:** All shared constants, theme colors, and user/log/error messages (`notFound`, `notExist`, `validation`, `logging`, etc.) live **only** in `src/constants/` (imported via `@/constants`). Never create a local `constants.ts` or `messages.ts` inside a feature module or hardcode repeated error/empty-state strings in screens.
2. **One Logging Library:** Always use `logger.debug/info/warn/error(scope, message, meta)` from `@/utils/logger` with `MESSAGES.logging` keys. Raw `console.log` / `console.error` calls are not allowed in committed code, and PII (tokens, Gov IDs, PINs) must never be logged.
3. **No Micro-File Bloat:** Do not split a 20-line helper or single-use component into extra files. Only extract a file when it is reused across 2+ screens or has distinct unit tests.

### B. Feature Folder Standard (`src/modules/<feature>/`)
1. **Allowed Subfolders Only:**
   - `screens/` — Screen-level components (e.g., `ExploreScreen.tsx`).
   - `components/` — UI pieces private to this feature. If a component is used by 2+ modules, move it to `src/components/`.
   - `hooks/` — React Query & `react-hook-form` hooks for this feature.
   - `index.ts` — Public exports consumed by `src/app/` route files.
2. **Forbidden Inside `src/modules/<feature>/`:**
   - No local `constants.ts`, `messages.ts`, `logger.ts`, or duplicate domain `types.ts` (put shared types in `src/types/`).
   - No direct `fetch()`, `MMKV`, or `SecureStore` calls—always go through `src/services/` and `src/store/`.
   - No cross-module imports (e.g., `modules/explore/` must never import from `modules/booking/`). Navigate via `expo-router` (`router.push(...)`) and share state via `src/store/`.
3. **Thin `src/app/` Route Files:** Files in `src/app/` are routing wrappers only (5–15 lines: read route params, render the screen from `src/modules/<feature>/`).

### C. Naming & Code Quality
- **Files:** `kebab-case` or `PascalCase` matching layer convention (`SpotCard.tsx` for components/screens, `spots.service.ts` for services, `useExploreSpots.ts` for hooks).
- **TypeScript:** Strict mode, zero `any`, explicit return types on exported service/util functions.
- **UI:** Use `@/components` primitives and `@/constants` theme tokens—never hardcode hex colors in `StyleSheet.create`.

---

## 8. Verification & Team Workflow Checklist

Before marking any module complete:
1. **Typecheck:** `bunx tsc --noEmit` (or `npx tsc --noEmit`) passes with 0 errors.
2. **Lint:** `bun run lint` passes.
3. **Tests:** `jest` unit tests for `utils/` and `store/`, plus `@testing-library/react-native` component tests for key user flows.
4. **Cross-Platform Check:** Verify Safe Areas, keyboard avoidance (`KeyboardAvoidingView`), offline/error states, `tel:` / Maps deep links, and Dark Mode on both iOS and Android.
5. **PR Discipline:** Keep PRs scoped to one module (`feature/mobile-<module>` → `feature/mobile-app-setup`), with `app/` route files remaining thin wrappers.
