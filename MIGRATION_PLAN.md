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
   - **Broken template entry files:** `src/app/_layout.tsx` and `src/app/index.tsx` still import deleted template components (`animated-icon`, `app-tabs`, `hint-row`, `web-badge`). These will be cleanly replaced in **Module 2 (Navigation Shell)**.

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
├── constants/          # Design tokens (theme.ts), role configs, static options
├── hooks/              # Reusable hooks (timers, app-state sync, location permissions)
├── middlewares/        # Request/response interceptors & app lifecycle sync
├── services/           # API client + domain services (mock-first, backend-ready)
├── store/              # Zustand client state stores (one small store per domain)
├── types/              # Shared TypeScript domain & API DTO types
└── utils/              # Pure business logic & formatters (migrated from parkez-model.ts)
```

---

## 4. Why Each Layer & Library Exists (Context & Rationale)

| Layer / Tool | What It Does | Why We Use It (Scaling & Collaboration) | Where It Fits in ParkEZ |
| :--- | :--- | :--- | :--- |
| **`utils/`** (`parkez-model` logic) | Pure TypeScript functions for vehicle fit, cash pricing, overstay, and spot filtering. | Zero React/RN dependencies—100% unit-testable with Jest and reusable across any screen. | Used by `explore`, `booking`, `vehicles`, `homeowner`, and `commercial`. |
| **`constants/theme.ts`** | Hex/RGBA light & dark colors (converted from `frontend/src/styles.css` `oklch` tokens), spacing, radii. | RN does not support CSS `oklch` or Tailwind web classes out of the box. Centralizing tokens prevents hardcoded hex colors in PRs. | Imported by `components/` and all `modules/`. |
| **`components/`** (UI Kit) | `AppButton`, `Card`, `Pill`, `SectionTitle`, `GlassContainer`, `ScreenHeader`, `NoticeBanner`. | Gives the whole team identical building blocks matching the web design system, preventing UI drift. | Composed by every screen in `modules/`. |
| **`zustand`** (`store/`) | Lightweight client-side global state split into small stores (`auth`, `role`, `exploreFilter`, `booking`, `ui`). | Unlike one giant `useState` file or nested React Contexts, separate stores prevent unnecessary re-renders and git merge conflicts. | Holds active role, selected vehicle, active filters, and UI notices. |
| **`@tanstack/react-query`** | Manages async data fetching, caching, loading/error states, and cache invalidation. | Standardizes how every developer fetches spots, bookings, and logs. Eliminates manual `isLoading`/`error` boilerplate. | Wraps all `services/` calls in `modules/*/hooks/`. |
| **`services/`** (Adapter Pattern) | Typed functions (`spots.service.ts`, `bookings.service.ts`) with a `USE_MOCK_API` toggle. | Unblocks mobile development while backend APIs are built. Swapping mocks for real HTTP calls touches only `services/`, never screens. | Sits between `middlewares/` (HTTP client) and React Query hooks. |
| **`middlewares/`** | Auth token attachment, 401 refresh, error normalization, dev logging, and `AppState` timer sync. | Keeps cross-cutting concerns out of feature code. `AppState` sync ensures 15m/20m/session countdowns stay accurate when the app is backgrounded. | Wraps `services/api/client.ts` and root `_layout.tsx`. |
| **`react-native-mmkv` & `expo-secure-store`** | Fast synchronous local storage (`MMKV`) + encrypted keychain/keystore (`SecureStore`). | `localStorage` does not exist in RN. `SecureStore` protects auth tokens/PINs; `MMKV` persists role & filters ~30x faster than AsyncStorage. | Wrapped behind `services/storage.service.ts`. |
| **`expo-router`** (`src/app/`) | File-based native navigation (Stack, Tabs, Modals, Deep Links). | Replaces `ParkEZApp.tsx`'s manual `screenStack` array with real native transitions, Android hardware back button support, and deep linking. | Thin route files in `src/app/` render screens from `src/modules/`. |
| **`react-hook-form` + `zod`** | Schema-driven form state and validation. | Prevents scattered `useState` + manual regex checks across Vehicle, Space, Setup, and Phone/OTP forms. | Used in `auth`, `vehicles`, `homeowner`, `commercial`, `disputes`. |

---

## 5. Module-by-Module Implementation Roadmap

Work through these modules **in order** (Modules 0–2 are the shared foundation; Modules 3–7 can be built in parallel by different team members once Module 2 is complete).

---

### Module 0: Foundation — Types, Constants, Theme & Pure Business Logic
* **What it does:** Establishes the shared TypeScript contracts, converted design tokens, and pure ParkEZ domain rules.
* **Why we do this first:** Zero UI or navigation code can be written cleanly without knowing the data shapes, colors, and business rules. Porting `parkez-model.ts` first lets us verify correctness immediately with Jest unit tests.
* **Where it fits:** The bedrock layer imported by every other module.
* **Files to create:**
  - `src/types/domain.ts` — `Role`, `VehicleType`, `ParkingType`, `TabId`, `Vehicle`, `Booking`, `BookingStatus`, `ParkingRecord`, `ChatMessage`, `RatingTarget`.
  - `src/types/api.ts` — Split `PublicSpotDTO` (Explore/Details) from `HostSpaceDTO` & `CommercialLotDTO` (Owner/Lot config); define cursor-paginated `PaginatedResponse<T>` (`{ items, nextCursor }`) and standard `ApiError` (`{ code, message, requestId, details }`).
  - `src/constants/theme.ts` — Convert `frontend/src/styles.css` `oklch` tokens (`cobalt`, `marine`, `alabaster`, `canvas`, `sage`, `terra`, `line`, `softBlue`, `mapGround`, `mapRoad`) to Hex/RGBA light & dark palettes, plus `tabular-nums` typography helpers and card radii (`20`).
  - `src/constants/parkez.ts` — `ROLE_TABS`, `ROLE_NAMES`, `SETTLEMENT_METHODS`, `AMENITY_CHOICES`, `ISSUE_REASONS`, `ISSUE_WINDOW_SECONDS` *(never store `CHECK_IN_PIN` here; keep mock PINs strictly inside `services/mockData.ts`)*.
  - `src/utils/formatters.ts` — `formatMoney`, `formatClock`, `formatShortTime`, `formatDuration`.
  - `src/utils/vehicleFit.ts` — `checkVehicleFit()`.
  - `src/utils/pricing.ts` — `calculateCashTotal()` (for **pre-booking estimates & live UI previews only**; backend owns the final settlement ledger), `getSpotRate()`.
  - `src/utils/spotFilters.ts` — `filterSpots()`, `AMENITY_ALIASES`.
  - `src/utils/__tests__/parkezModel.test.ts` — Port all tests from `frontend/src/lib/parkez-model.test.ts`.
* **Done Check:** `npx tsc --noEmit` passes and all Jest tests in `parkezModel.test.ts` pass.

---

### Module 1: Core Infrastructure — Storage, Services, Middlewares & Stores
* **What it does:** Sets up persistent storage, mock-first API services, request/error middlewares, and Zustand state stores.
* **Why we do this before UI:** Screens should never hold raw mock arrays or `fetch` logic directly. Separating state and services early prevents building another 2,000-line `ParkEZApp.tsx`.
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

### Module 2: Shared UI Kit & Expo Router Navigation Shell
* **What it does:** Builds reusable design-system components and replaces the broken template `src/app/` routes with ParkEZ's 3-role navigation architecture.
* **Why we do this next:** Once this module is done, every developer can build their feature screens in isolation inside `src/modules/` and plug them into thin route wrappers.
* **Where it fits:** The visual and navigational skeleton of the entire app.
* **Files to create/update:**
  - `src/components/AppButton.tsx` (tones: `primary`, `secondary`, `soft`, `danger`), `Card.tsx`, `Pill.tsx` (`soft`, `good`, `warning`, `blue`), `SectionTitle.tsx`, `GlassContainer.tsx` (using `expo-glass-effect` / translucent fallback), `ScreenHeader.tsx`, `NoticeBanner.tsx`, `FloatingTabBar.tsx`, `QRCodeDisplay.tsx` (`react-native-qrcode-svg`).
  - `src/app/_layout.tsx` — Wrap app in `GestureHandlerRootView`, `SafeAreaProvider`, `QueryClientProvider`, `BottomSheetModalProvider`, `ThemeProvider`, and `NoticeBanner`.
  - `src/app/index.tsx` — Redirect to `/(auth)/welcome` if unauthenticated, or `/(driver)/explore`, `/(homeowner)/dashboard`, `/(commercial)/dashboard` based on `role.store`.
  - Route groups: `src/app/(auth)/_layout.tsx`, `src/app/(driver)/_layout.tsx`, `src/app/(homeowner)/_layout.tsx`, `src/app/(commercial)/_layout.tsx` (enforcing `ROLE_TABS` per role).
  - `src/app/modals/role-switcher.tsx` — Shared Role Switcher modal.
* **Done Check:** App boots cleanly on iOS/Android/Web with no missing imports; switching roles swaps the 4-tab bar accurately.

---

### Module 3: Auth & Onboarding (`modules/auth/`)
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

### Module 4: Driver Explore & Vehicles (`modules/explore/`, `modules/vehicles/`)
* **What it does:** Lets drivers discover spots on a real map or list, filter by vehicle/radius/amenities, inspect spot details & public profiles, and manage their cars/bikes.
* **Why grouped together:** Explore's spot cards, map pins, and Spot Details fit-check depend directly on the driver's selected vehicle from `modules/vehicles/`.
* **Where it fits:** Core discovery experience for Drivers (Tabs 1 & 3 + Spot Details).
* **Screens & Components:**
  - `ExploreScreen`: `react-native-maps` `MapView` with custom price-pill `Marker`s + `FlatList` (`useInfiniteQuery` cursor pagination) toggle, search bar, time-windowed geo-queries (`lat`, `lng`, `bbox`, `radiusMeters`, `startsAt`, `endsAt`), Car/Bike quick switch, `expo-location` current-location button.
  - `FilterBottomSheet` (`@gorhom/bottom-sheet`): Vehicle type, area picker, radius slider (`0.5–5 km`), parking type, Empty Now switch, amenities chips, duration pricing (`Hour`/`Day`/`Month`).
  - `SpotDetailsScreen`: Spot photo (`expo-image`), availability pill, Smart Vehicle Fit banner, Host/Lot card with `Linking.openURL('tel:...')`, amenities, cash pricing table, rules, and sticky bottom booking dock.
  - `PublicProfileScreen`: Host/Lot bio, reliability badges, sortable reviews (1-way for Lot, 2-way for Home).
  - `VehiclesListScreen` & `VehicleFormScreen`: Filter All/Car/Bike, set default vehicle for fit checks, add new car/bike with dimensions.
* **Data Sources:**
  - **Map & Coordinates:** Device GPS (`expo-location`) + Google Maps / Apple Maps tile service (`react-native-maps`).
  - **Spots, Pricing & Availability:** `GET /api/v1/spots` & `GET /api/v1/spots/:id` (Backend PostGIS geo-query) cached in TanStack Query; phone calls open native dialer via `Linking.openURL('tel:...')`.
  - **Public Profile & Reviews:** `GET /api/v1/hosts/:id/public` & `GET /api/v1/reviews` (Backend).
  - **Vehicles:** `GET/POST /api/v1/vehicles` (Backend) + `MMKV` for `selectedVehicleId`.
* **Done Check:** Filtering by radius/EV/vehicle type updates map pins and list; selecting a spot shows accurate `checkVehicleFit` status.

---

### Module 5: Booking Lifecycle, Check-In, Receipt & Rating (`modules/booking/`)
* **What it does:** Handles the full reservation lifecycle from Booking Summary → Pending Request / Instant Book → Active Session (QR/PIN) → Receipt → Rating.
* **Why it's its own module:** It contains the most complex state machine (`pending` → `confirmed` → `active` → `completed` / `cancelled` / `expired` / `no-show`) and real-time countdown/elapsed timers.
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

### Module 6: Homeowner & Commercial Lot Operations (`modules/homeowner/`, `modules/commercial/`)
* **What it does:** Implements the host-side and lot-operator-side dashboards, space/quota configuration, incoming request approval, gate QR terminal, and parking logs.
* **Why split into two modules:** Homeowner (1-bay driveway, manual accept/decline, arrival grace) and Commercial Lot (multi-bay Car/Bike quotas, Instant Book, Gate QR terminal) have distinct business rules and can be developed by separate teammates.
* **Where it fits:** Complete workflows for `homeowner` and `commercial` roles.
* **Screens & Components:**
  - **Homeowner (`modules/homeowner/`):**
    - `HomeDashboardScreen`: Empty/Occupied availability toggle, incoming request alert card, listing preview, trust stats.
    - `IncomingRequestsScreen`: 15-min response countdown, driver verified badge + vehicle fit check, Accept/Decline actions.
    - `HomeSpaceScreen`: Pin preview, supported vehicles, bay dimensions, amenity switches, `expo-image-picker` photo slots, hourly Car/Bike cash rates, rules.
    - `ParkingLogScreen` (shared/parameterized with Commercial): Monthly cash total, All/Car/Bike filter, CSV export trigger.
  - **Commercial (`modules/commercial/`):**
    - `LotDashboardScreen`: Car & Bike quota progress bars (`occupied / total` & `free`), Scan QR / Manual Plate buttons, Instant Booking Feed.
    - `LotSetupScreen`: Quota +/- steppers (`carTotal`, `bikeTotal`), max height clearance warning, Instant Booking toggle, amenities, pricing tiers.
    - `LotGateScreen`: Printable/shareable `QRCodeDisplay` terminal code, Entry/Exit toggle, plate search, manual entry/exit confirmation.
* **Data Sources:**
  - **Homeowner Dashboard & Requests:** `GET /api/v1/host/dashboard`, `PATCH /api/v1/host/space/availability`, `POST /api/v1/bookings/:id/accept|decline` (Backend) + WebSocket/Push (`expo-notifications`) for incoming requests.
  - **Homeowner Space Photos:** `expo-image-picker` → pre-signed URL (`POST /api/v1/uploads/presign`) → direct `PUT` to S3/GCS Object Storage → `PUT /api/v1/host/space` (Backend).
  - **Commercial Lot & Gate:** `GET/PUT /api/v1/lots/:id/setup`, `GET /api/v1/lots/:id/quota`, `POST /api/v1/lots/:id/gate/entry|exit` (Backend).
  - **Parking Logs & CSV Export:** `GET /api/v1/logs` (Backend cursor-paginated) + `GET /api/v1/logs/export` (Backend CSV stream).
* **Done Check:** Accepting a home request moves it to Host Active Session; Commercial Instant Book decrements/frees quota accurately.

---

### Module 7: Shared Modules — Chat, Gov ID Verification & 24h Disputes (`modules/chat/`, `modules/profile/`, `modules/disputes/`)
* **What it does:** Completes cross-role communication, trust verification, and post-session dispute reporting.
* **Why last:** These features attach to completed bookings, profiles, and active home sessions built in Modules 4–6.
* **Where it fits:** Module E shared screens (`chat`, `chat-thread`, `profile`, `verify`, `report-issue` modal) + push notifications (`expo-notifications`).
* **Screens & Components:**
  - `ChatInboxScreen` & `ChatThreadScreen` (**strictly guarded for Home Parking only** — hidden/blocked for Commercial role): Anti-dispute safety banner, Share Live ETA, platform-aware Maps directions, message list + composer.
  - `ProfileScreen`: User/Host/Lot card, Verified Badge status, registered vehicles summary, sortable Ratings Taken/Given, Switch Role section.
  - `VerifyIdScreen`: Document type selector (`Aadhaar`, `Driving License`, `Passport`), `expo-image-picker` / `expo-camera` front/back upload via pre-signed URLs (never cached in `expo-image` disk cache or `MMKV`) + selfie liveness check.
  - `ReportIssueModal`: 24-hour countdown badge, 5 dispute reasons, incident notes, photo/chat screenshot proof upload.
* **Data Sources:**
  - **Chat (Home Parking Only):** `GET /api/v1/chat/threads`, `GET/POST /api/v1/chat/threads/:id/messages` (Backend) + WebSocket (`chat.message`) + `expo-notifications` push; navigation link opens Apple Maps / Google Maps via `Linking`.
  - **Profile & Reviews:** `GET /api/v1/users/me` & `GET /api/v1/reviews` (Backend).
  - **Gov ID Verification & 24h Disputes:** Device Camera/Library (`expo-camera` / `expo-image-picker`) → pre-signed URL (`POST /api/v1/uploads/presign`) → direct `PUT` to S3/GCS Object Storage → `POST /api/v1/verifications` or `POST /api/v1/disputes` (Backend).
* **Done Check:** Commercial users cannot access Chat; Gov ID verification updates `Verified` badge across Profile & Requests; 24h dispute modal attaches proof.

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

## 7. Verification & Team Workflow Checklist

Before marking any module complete:
1. **Typecheck:** `bunx tsc --noEmit` (or `npx tsc --noEmit`) passes with 0 errors.
2. **Lint:** `bun run lint` passes.
3. **Tests:** `jest` unit tests for `utils/` and `store/`, plus `@testing-library/react-native` component tests for key user flows.
4. **Cross-Platform Check:** Verify Safe Areas, keyboard avoidance (`KeyboardAvoidingView`), offline/error states, `tel:` / Maps deep links, and Dark Mode on both iOS and Android.
5. **PR Discipline:** Keep PRs scoped to one module (`feature/mobile-<module>` → `feature/mobile-app-setup`), with `app/` route files remaining thin wrappers.
