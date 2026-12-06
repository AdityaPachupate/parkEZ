# ParkEZ — User Flows & Planned Screens

> **Reference:** Built directly from [BRAINSTORMING.md](./BRAINSTORMING.md). Covers all end-to-end user journeys and every screen required for the mobile app (supporting both **Cars & Bikes**).

---

## 1. Navigation & Role Structure

ParkEZ supports **3 user modes** (users can switch between Driver/Rider and Host/Owner if applicable, or sign up directly for a role):
1. **Driver / Rider (User)** — Finds, filters, reserves, checks in/out, chats, pays cash offline, and rates (for both cars & bikes).
2. **Homeowner (Residential Host)** — Free registration; lists home parking (car, bike, or both), approves/declines requests, manages spot status, views logs, and exchanges two-way ratings.
3. **Commercial / Paid Parking Lot Owner** — Subscription required; configures a Dedicated ParkEZ Quota, uses Instant Book, manages QR/manual check-in & check-out, views logs, and receives one-way ratings.

### Bottom Tab Navigation by Role

| Role | Tab 1 | Tab 2 | Tab 3 | Tab 4 |
| :--- | :--- | :--- | :--- | :--- |
| **Driver / Rider** | Explore (Map/List) | My Bookings (Active & Previous) | My Vehicles | Chat & Profile |
| **Homeowner** | Dashboard (Status & Requests) | My Space & Pricing | Parking Log | Chat & Profile |
| **Commercial Lot Owner** | Lot Dashboard (Quota & QR) | Lot Setup & Quota | Parking Log | Profile & Settings |

*(Shared top-level access from Profile: Post-Account Gov ID Verification, Support/Disputes, Subscription for Paid Lots, Settings & T&C.)*

---

## 2. Core User Flows

### Flow 1: Onboarding & Account Setup (Fast Signup)

- **Auth:** Google Account + Phone Number (OTP) only.
- **No mandatory vehicle or Gov ID during signup:** Users land straight in the app after creating their account. Vehicles are added whenever ready (or prompted at booking), and **Government ID verification** is done later from Profile to earn the **Verified Badge**.

```mermaid
flowchart TD
    S["Splash / Welcome"] --> A["Continue with Google Account"]
    A --> PH["Enter Phone Number + Phone OTP Verification"]
    PH --> TC["Accept Terms and Conditions"]
    TC --> R{"Select Role"}
    R -->|"Driver / Rider"| PROF["Profile Setup (Optional Photo + Small Bio)"]
    R -->|"Homeowner (Free)"| PROF
    R -->|"Commercial Lot Owner"| SUB["Choose Paid Subscription Plan"]
    SUB --> LOT_PROF["Lot Business Setup"]
    PROF --> ROLE_NEXT{"Enter App by Role"}
    LOT_PROF --> HOME_L["Commercial Lot Dashboard (Setup Lot + Quota + QR)"]
    ROLE_NEXT -->|"Driver / Rider"| HOME_D["Explore Parking (Can add Car/Bike anytime or at Booking)"]
    ROLE_NEXT -->|"Homeowner"| HOME_H["Homeowner Dashboard (Setup Space + Pricing)"]
```

*(Post-Account Action from Profile: User/Owner → **Verify Government Document** → Admin/Verification check → **Verified Badge** unlocked on profile.)*

---

### Flow 2: Driver / Rider Search, Booking, Check-In & Check-Out (Cars & Bikes)

```mermaid
flowchart TD
    D1["Driver Explore Screen"] --> F["Apply Filters (Vehicle Type: Car/Bike, Area, Parking Type, Amenities, Duration, Empty)"]
    F --> D2["View Spot Details (Fit Check, Owner/Lot Phone Visible Upfront, Bio, Ratings, Reliability Badge)"]
    D2 --> VCHK{"Has Compatible Vehicle Added?"}
    VCHK -->|"No Vehicle Yet"| ADDV["Add Car or Bike Now"]
    ADDV --> FIT
    VCHK -->|"Yes"| FIT{"Smart Vehicle-to-Spot Fit Check"}
    FIT -->|"Incompatible / Too Big / Too Tall"| BLOCK["Warning / Booking Blocked"]
    FIT -->|"Vehicle Fits"| TYPE{"Parking Type"}

    TYPE -->|"Home Parking"| REQ["Send Booking Request (Locked Cash Price)"]
    REQ --> WAIT["Pending Countdown (10-15m Urgent / 2-6h Advance)"]
    WAIT -->|"Owner Accepts"| CONF["Booking Confirmed + In-App Chat Unlocked (Home Only)"]
    WAIT -->|"Timeout or Owner Declines"| EXP["Auto-Expired (Try Another Spot)"]
    WAIT -->|"User Cancels Pending"| FREE["Cancelled (Zero Penalty)"]

    TYPE -->|"Commercial Lot (Quota Available)"| INST["Instant Book Confirmed (Locked Cash Price, Phone Contact Only)"]
    INST --> CONF

    CONF --> ARR{"Arrival Within 15-30m Grace?"}
    ARR -->|"No Check-In"| NS["Owner Releases Spot (Empty) + Files No-Show"]
    ARR -->|"Arrives"| IN["Scan QR or Owner Manual Entry -> Spot OCCUPIED"]

    IN --> PARK["Active Session Timer (15m Pre-Expiry Alert)"]
    PARK -->|"Requests Extension"| EXT["Extend Duration (If Free)"]
    PARK -->|"Past 10-15m Exit Buffer"| OVR["Overstay Mode (Auto-Updates Cash Total)"]
    PARK -->|"Leaves On Time"| OUT["Scan Exit QR or Owner Manual Exit -> Spot EMPTY"]
    OVR --> OUT

    OUT --> PAY["Settle Locked Cash Total Offline"]
    PAY --> RATE{"Rating Flow"}
    RATE -->|"Home Parking"| R2["Two-Way Rating (User <-> Homeowner)"]
    RATE -->|"Commercial Lot"| R1["One-Way Rating (User -> Parking Lot)"]
    PAY -->|"Issue Occurred (Within 24h)"| DISP["File Support Complaint + Upload Proof"]
```

---

### Flow 3: Homeowner Request Handling & Spot Management

1. **Receive Request:** Homeowner gets a push notification with a live countdown (`10–15 min` for urgent, `2–6 hr` for advance).
2. **Inspect User:** Homeowner views the driver/rider's **Verified Badge** (if Gov ID verified), **vehicle details (Car or Bike + dimensions)**, **bio**, **cancellation badge**, and **sortable ratings (taken & given)**.
3. **Decision:**
   - **Accept:** Booking confirms, chat opens, and pending multi-requests by that user to other spots auto-cancel.
   - **Decline / Timeout:** Request closes; if the homeowner ignores multiple requests in a row, their listing auto-pauses.
4. **Arrival & Exit:** Homeowner scans/verifies user's **QR or PIN** (or taps Manual Entry/Exit) → spot toggles **Occupied** then **Empty**, and the **Parking Log** records the user, vehicle (car/bike), timestamps, and locked cash amount.
5. **Post-Session:** Homeowner rates the user (neatness, punctuality, rules) or reports an issue within 24 hours.

---

### Flow 4: Commercial Parking Lot Quota & Traffic Flow

1. **Setup:** Owner subscribes, registers lot details (supported **Cars / Bikes / Both**, dimensions, height clearance for cars, amenities, separate/tiered pricing), and sets a **Dedicated ParkEZ Quota** (e.g., `10 Car App Spots`, `15 Bike App Spots`).
2. **Walk-In Traffic:** Handled completely outside the app in the rest of the lot — **zero manual updates** needed.
3. **App Bookings:**
   - User uses **Instant Book** → reserved count increases in the matching vehicle quota.
   - User arrives → scans **Lot QR** (or attendant marks manual entry) → spot becomes **Occupied**.
   - User departs → scans **Exit QR** (or attendant marks manual exit) → spot becomes **Empty** and quota frees up.
4. **Post-Session:** Logged in Lot Parking History; user leaves a **one-way rating** on the parking lot.

---

### Flow 5: Cancellation, Disputes & Manual Support Verification

1. **Cancellation Check:**
   - Before acceptance → **Free** (no badge impact).
   - Hourly/Daily within `30m–1h` of confirmation OR `1–2h+` before start (`24h` for advance) → **Free**.
   - Monthly/Yearly within `1–2 days` grace → **Free**.
   - Outside grace window → Updates the **BlaBlaCar-style cancellation reliability badge** (*Rarely / Sometimes / Frequently cancels*).
2. **Dispute Filing (Within 24 Hours of Booking End):**
   - Either party taps **Report Issue** on the booking → chooses category (*Extra money demanded*, *Spot unavailable / Owner mishap*, *User no-show*, *Rule/damage issue*) → writes note → uploads proof (photos/screenshots).
   - In-app **Chat Logs** and **QR/PIN Check-In Timestamps** attach automatically for support review.
3. **Verification & Action:**
   - Potential auto-rating penalty is **paused** while under review.
   - Support manually verifies evidence → confirms or dismisses → applies rating penalty/escalation ladder (or penalizes false reporters).

---

## 3. Complete Planned Screens List

### Module A: Onboarding & Account Setup (7 Screens)

| ID | Screen Name | User / Role | Purpose & Key Elements |
| :--- | :--- | :--- | :--- |
| **A1** | **Splash & Welcome** | All | App intro, BlaBlaCar-style trust highlights, **Continue with Google** CTA. |
| **A2** | **Google Sign-In & Phone Number** | All | Authenticate via **Google Account**, then enter **Phone Number**. |
| **A3** | **Phone OTP Verification** | All | Verify **Phone Number via OTP** (Google already covers email). |
| **A4** | **Terms & Conditions** | All | Mandatory acceptance of liability, cash-only rules, cancellation/no-show & anti-extortion terms. |
| **A5** | **Role Selection** | All | Choose **Driver / Rider**, **Homeowner (Free)**, or **Commercial Parking Lot Owner (Paid)**. |
| **A6** | **Paid Owner Subscription** | Commercial Lot | View subscription plans, benefits, and activate paid plan before listing a lot. |
| **A7** | **Profile Setup (Bio & Photo)** | Driver/Rider & Homeowner | Add profile photo and **small bio** (optional/skippable; Commercial Lots enter Business/Lot overview). |

---

### Module B: Driver / Rider (User) Screens (11 Screens)

| ID | Screen Name | Purpose & Key Elements |
| :--- | :--- | :--- |
| **B1** | **Explore Parking (Map & List)** | Map pins + list cards showing price, distance, Empty/Occupied badge, **Car / Bike supported icons**, parking type, and **Smart Vehicle Compatibility badge**. |
| **B2** | **Search & Filter Sheet** | Filter by **Vehicle Type (Car / Bike)**, **Area/Location**, **Parking Type** (Home vs. Lot, Covered/Open), **Amenities** (CCTV, EV Charging, Guard, etc.), **Duration/Price**, and **Empty Now**. |
| **B3** | **Spot / Lot Details** | Photos, supported vehicles (Car/Bike), dimensions, **height clearance**, amenities, rules, prices (hour/day/month/year/custom), **Owner/Lot Phone Number & Call Button (visible before booking)**, **Vehicle Fit Check** banner, and link to Owner/Lot Profile. |
| **B4** | **My Vehicles List (Cars & Bikes)** | List of user's registered cars and bikes with quick switcher for active vehicle auto-matching (accessible anytime; prompt to add if empty at booking). |
| **B5** | **Add / Edit Vehicle** | Choose **Vehicle Type (Car or Bike)**, make/model, license plate, color, and dimensions (length, width, height / vehicle class). |
| **B6** | **Booking Summary & Request** | Select car or bike (or quick-add if none yet), duration/dates, view **Locked Agreed Cash Price**, cancellation grace summary, and **Send Request** (Home) or **Instant Book** (Lot). |
| **B7** | **Pending Requests Tracker** | Live **acceptance countdown timer** (`10–15m` / `2–6h`), multi-request status, and free **Cancel Request** button. |
| **B8** | **Active Parking Session** | Check-in **QR Scanner / 4-digit PIN**, live session timer, **15-min pre-expiry alert**, **Request Extension** button, **Overstaying live cash calculator**, Check-Out QR scan, **Call Owner**, **Chat (Home Parking only)**, and **Cancel**. |
| **B9** | **My Bookings (Active & Previous Parks)** | Tabs for *Active/Upcoming* and *Previous Parks* (past locations, vehicle used, dates, durations, locked cash totals). |
| **B10** | **Booking Receipt & Details** | Full timestamped log (check-in/out, car/bike used, agreed + overstay cash total), **Leave Rating**, and **Report Issue (24h)** button. |
| **B11** | **User Profile (Public/Self)** | **Verified Badge** (if Gov ID verified), **Small Bio**, **Cancellation Reliability Badge**, registered vehicles summary, CTA to verify Gov ID if unverified, and **Sortable Ratings Taken & Given**. |

---

### Module C: Homeowner Host Screens (7 Screens)

| ID | Screen Name | Purpose & Key Elements |
| :--- | :--- | :--- |
| **C1** | **Homeowner Dashboard** | Live spot toggle (**Empty / Occupied** for personal use), active booking card, pending requests alert, response-speed badge, and auto-pause status. |
| **C2** | **Add / Edit Home Space** | Address/pin, **Supported Vehicles (Car, Bike, or Both)**, parking type, **area & height clearance**, photos, **amenities** (CCTV, EV charger, etc.), rules, and **pricing** (Car & Bike rates for hour/day/month/year/custom). |
| **C3** | **Incoming Requests Queue** | Pending requests with live **countdown timer**, user's **Verified Badge**, **vehicle type (Car/Bike) & size fit**, **bio**, **cancellation badge**, and **Accept / Decline** buttons. |
| **C4** | **Host Active Session & Check-In/Out** | Verify user arrival (**QR / PIN** or **Manual Entry**), view arrival grace timer (`15–30m`), **Release Spot / Report No-Show**, and **Manual Exit** confirmation. |
| **C5** | **Homeowner Parking Log** | Chronological history of every car or bike that parked (user profile, vehicle type/model/plate, check-in/out times, locked/overstay cash amount). |
| **C6** | **Homeowner Public Profile** | **Verified Badge** (if Gov ID verified), **Phone Number & Call CTA (visible upfront)**, **Small Bio**, **Cancellation & Response Badges**, and **Sortable Ratings Taken & Given**. |
| **C7** | **Host Earnings & Cash Log Summary** | Read-only summary of offline cash bookings completed (helpful for owner record-keeping). |

---

### Module D: Commercial Parking Lot Owner Screens (6 Screens)

| ID | Screen Name | Purpose & Key Elements |
| :--- | :--- | :--- |
| **D1** | **Lot Dashboard (ParkEZ Quota)** | Live view of **ParkEZ Quota** split by vehicle type if applicable (e.g., `7/10 Car Spots`, `12/15 Bike Spots`), active Instant Bookings, and quick **Scan / Manual Entry-Exit** buttons. |
| **D2** | **Add / Edit Parking Lot & Quota** | Lot details, **Supported Vehicles (Car / Bike / Both)**, dimensions, **max height clearance**, amenities (CCTV, EV, guard), pricing tiers, **Dedicated ParkEZ Quota counts**, and Instant Book rules. |
| **D3** | **Lot QR Code & Manual Entry/Exit** | Printable/displayable **Entry & Exit QR Code** for the gate + quick list to trigger **Manual Entry** or **Manual Exit** for booked cars/bikes. |
| **D4** | **Lot Parking Log** | Searchable log of all ParkEZ app vehicles (cars & bikes) parked, timestamps, overstays, and cash totals. |
| **D5** | **Lot Public Profile** | Lot photos, **Lot Phone Number & Call CTA (visible upfront)**, supported vehicles, amenities, height/area limits, **Verified Badge** (if Gov ID verified), and **One-Way User Reviews** (sortable). |
| **D6** | **Subscription & Plan Management** | Current paid plan status, renewal date, billing history, and upgrade/cancel options. |

---

### Module E: Shared Verification, Communication, Ratings, Disputes & Settings (9 Screens)

| ID | Screen Name | Purpose & Key Elements |
| :--- | :--- | :--- |
| **E1** | **Government ID Verification (Post-Signup)** | Accessed anytime from Profile/Settings: upload Gov ID (front/back + selfie check) to unlock the **Verified Badge** (*Unverified / Pending / Verified*). |
| **E2** | **Chat Inbox (Home Parking Only)** | List of active and past Home Parking conversations between users and homeowners with unread badges (not shown for Commercial Lots). |
| **E3** | **Booking Chat Thread (Home Parking Only)** | Real-time messaging between user and homeowner + persistent top banner: *"Keep all pricing and arrival messages in ParkEZ chat to protect yourself in disputes."* |
| **E4** | **Ratings & Reviews List** | Full-screen sortable view (Newest, Oldest, Highest, Lowest) with tabs for **Ratings Taken** and **Ratings Given** (Home/User) or **Reviews Received** (Commercial Lot). |
| **E5** | **Leave Rating & Review** | Star rating + comment after completed session (two-way for User/Homeowner; one-way User → Commercial Lot). |
| **E6** | **Booking Cancellation Modal** | Shows whether cancellation is **within free grace** or will **affect cancellation reliability badge**, plus reason selector. |
| **E7** | **Report Issue / File Complaint** | Available for **24h** post-booking: reason selector (*Demanded extra money*, *No-show*, *Spot unavailable*, *Other*), description, and **photo/screenshot upload**. |
| **E8** | **My Support Tickets** | Track submitted or received disputes (*Pending Review*, *Verified*, *Resolved*) and view support decisions. |
| **E9** | **Settings & Legal** | Switch Role (if multi-role), Gov ID Verification shortcut, Notification preferences, Terms & Conditions, and Help Center. |

---

## 4. Screen Count Summary

| Module | Planned Screens |
| :--- | :---: |
| **A. Onboarding & Account Setup** | 7 |
| **B. Driver / Rider (User)** | 11 |
| **C. Homeowner Host** | 7 |
| **D. Commercial Parking Lot Owner** | 6 |
| **E. Shared (Gov ID Verification, Chat, Ratings, Disputes, Settings)** | 9 |
| **Total** | **40 Screens** |
