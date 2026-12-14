# Bengaluru Park Sakhi

Wire all existing ParkEZ screens into a single, fully interactive mobile app prototype (390×844 mobile frame) following `BRAINSTORMING.md` and `USER_FLOWS_AND_SCREENS.md`, using realistic local mock data and React state.
STRICT RULES — DO NOT INVENT EXTRA FEATURES:
- Keep payments 100% cash/offline (Locked Agreed Cash Price card only — NO credit card or online payment forms).
- In-app Chat is ONLY for Home Parking (Homeowners <-> Users). Commercial Parking Lots must NOT have chat.
- Show Owner/Lot Phone Number + Call action upfront BEFORE booking on Spot/Lot Details and Public Profiles.
- Onboarding uses ONLY Google Sign-In + Phone Number OTP + Terms & Conditions + Role Selection (+ Paid Subscription card for Commercial Lot Owners). Do NOT require adding a vehicle or uploading a Government ID during signup.
Wire these exact interactive flows:
1. Role Switcher + Navigation:
   - Wire all 4 bottom tabs per role:
     * Driver/Rider: Explore, My Bookings, My Vehicles, Chat & Profile
     * Homeowner: Dashboard, My Space & Pricing, Parking Log, Chat & Profile
     * Commercial Lot Owner: Lot Dashboard, Lot Setup & Quota, Parking Log, Profile & Settings (NO Chat tab)
   - Include a quick "Switch Role" control in Settings/Profile so I can test Driver, Homeowner, and Commercial Lot Owner views anytime.
2. Driver/Rider Flow:
   - Explore Map/List -> Filter Sheet (Vehicle Type Car/Bike, Area, Home vs. Lot, Amenities like CCTV/EV, Duration, Empty Now) -> updates visible spots live.
   - Spot/Lot Details -> checks selected vehicle in "My Vehicles" (Cars & Bikes). If no vehicle exists yet, prompt to quick-add one. Show Smart Fit Check (warn/block if vehicle is too tall/big).
   - Booking Summary -> Home Parking goes to Pending Requests Tracker (live countdown timer + free cancel); Commercial Lot goes straight to Confirmed (Instant Book) and decrements the Dedicated ParkEZ Quota.
   - Active Session -> simulate "Scan Check-In QR / Enter PIN" (spot becomes Occupied) -> simulate "15-min Pre-Expiry Alert", "Request Extension", and "Overstay Mode" (auto-updates cash total) -> "Scan Exit QR" (spot becomes Empty, moves to Previous Parks).
   - Post-Session -> Leave Rating (two-way for Home Parking, one-way for Commercial Lot) or open 24h "Report Issue" modal with proof upload.
3. Homeowner Flow:
   - Toggle spot Empty/Occupied manually -> Incoming Requests Queue with live countdown -> Accept (unlocks Home Chat + moves to Active Session) or Decline -> Confirm QR/PIN Check-In & Manual Exit (or Release Spot / Mark No-Show after grace) -> records entry in Parking Log -> Rate Driver.
4. Commercial Lot Flow:
   - Lot Dashboard shows live Dedicated ParkEZ Quota (Car/Bike spots) -> Lot QR & Manual Entry/Exit screen updates occupied/empty quota -> records entry in Lot Parking Log.
5. Profile, Verification & Trust:
   - Post-signup Government ID Verification screen from Profile toggles the "Verified" badge on the profile.
   - Users & Homeowners show Small Bio, Cancellation Reliability Pill, and Sortable Ratings ("Ratings Taken" / "Ratings Given" tabs, sorted by Newest/Highest/Lowest). Commercial Lots show One-Way User Reviews only.

### Locked
- Visual Direction: "Metro Cobalt" iOS theme. Deep Marine Cobalt (#1E3A8A / #2563EB) accents, warm Alabaster canvas (#F8FAFC), Sage green (#10B981) availability & verification badges, Terracotta (#EF4444) occupied/warning pills.
- Device Canvas: iPhone 390×844 centered frame with iOS status bar, Dynamic Island, and bottom home indicator.
- Typography: Apple SF Pro scale with strict -0.4px letter tracking on titles, tabular figures (`font-variant-numeric: tabular-nums`) for all prices, countdown timers, and quotas.
- Spacing & Materials: 16px lateral gutters, 12px vertical card spacing, 20px card corner radius, 48px touch targets.
- B2 Filter Sheet: STRICT SOLID OPAQUE alabaster background (NO frosted glass or blur). Floating tab bars, action docks, and modals retain frosted acrylic glass blur.
- Payment Rules: 100% offline cash settlement. "Locked Agreed Cash Price" on summaries and receipts. ZERO credit card, debit, wallet, UPI online payment, or checkout screens.
- Chat Rules: In-app Chat strictly for Home Parking (Homeowner <-> Driver). Commercial Lots strictly use phone call and automated QR check-in — NO Chat tab and NO Chat UI in Commercial mode.
- Upfront Contact: Upfront Owner/Lot phone number and direct "Call" button visible BEFORE booking.
- Role-Gated 4 Tabs:
  * Driver: Explore (B1), My Bookings (B9), My Vehicles (B4), Chat & Profile (E2 / B11)
  * Homeowner: Dashboard (C1), My Space & Pricing (C2), Parking Log (C5), Chat & Profile (C6)
  * Commercial Lot: Lot Dashboard (D1), Lot Setup & Quota (D2), Parking Log (D4), Profile & Settings (D6) — strictly NO Chat
- Role Switcher: Persistent role switcher accessible from top-bar or Profile so the user can test all 3 personas seamlessly.

### Open
- State management and mock data: Realistic Bengaluru locations (Koramangala, Indiranagar, HSR Layout, MG Road), registered mock vehicles (BMW 330i sedan, Tesla Model Y compact SUV, Ducati Scrambler bike), pre-populated homeowner driveways and commercial parking facilities.
- Interactive simulations:
  * Live ticking timers for 15-minute home requests, 20-minute arrival grace, and active parking sessions.
  * Interactive "Simulate Time" controls (+15m alert, +30m overstay) to test the overstay live cash accumulator.
  * QR Code simulator (toggle scanner or one-tap scan) and 4-digit PIN confirmation.
  * Government ID verification flow from Profile that updates the user badge to "Verified".
  * Report Issue modal with reason selector, photo proof slot, and active 24h countdown.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
