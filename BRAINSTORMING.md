# ParkEZ — App Brainstorming & Feature List

> **Concept:** A two-sided mobile marketplace (inspired by **BlaBlaCar**'s trust & community model) connecting homeowners and commercial parking owners with drivers/riders looking for safe, flexible parking for **cars and bikes**.

---

## 1. User Roles & Monetization

### Homeowners (Residential Hosts)
- **Free registration** at launch to grow supply quickly.
- Future plan: Introduce a minimal subscription fee once traction is established.

### Paid / Commercial Parking Owners
- **Subscription-based model** required from the start to list and manage paid parking lots/spaces.

### Drivers / Riders (Users)
- Browse, filter, reserve, and park cars or bikes at listed spots.

### Payment Method (Current Phase)
- **No in-app payments for now** — drivers/riders and owners settle directly offline (cash, direct transfer, etc.).
- **Locked Agreed Price:** Every accepted booking clearly records and displays the agreed rate (hourly/daily/monthly/yearly/custom) inside the booking summary so both sides have proof of the exact price.

---

## 2. Trust, Verification & Profiles (BlaBlaCar-Inspired)

- **Onboarding & Identity Verification** (for both Owners and Users):
  - **Quick Onboarding:** Sign in with **Google Account** + **Phone Number (OTP verification)**.
  - **Post-Signup Government ID Verification:** After creating their account, users and owners can submit a government document from their profile anytime to earn the **"Verified" badge** (not required during signup).
- **Profile Details, Bio & Rating History**:
  - **Users & Home Parking Owners:**
    - Include a **small bio** on their profile.
    - Dedicated **Ratings Section** displaying both **Ratings Received (Taken)** and **Ratings Given** (like BlaBlaCar), with **sorting options** (e.g., newest/oldest, highest/lowest rating).
  - **Paid / Commercial Parking Lot Owners:**
    - Display parking lot details and reviews received from users (**one-way rating**: only users rate the parking lot; parking lot owners do not rate users).
  - **Cancellation Reliability Indicators** (like BlaBlaCar): Profiles display cancellation behavior based on history (e.g., *"Rarely cancels"*, *"Sometimes cancels"*, *"Frequently cancels"*).
- **Terms & Conditions**:
  - Clear legal agreements covering platform rules, liability disclaimers, cancellation/no-show rules, and strict prohibition of demanding extra money beyond the booked price.

---

## 3. Owner Features (Listing & Operations)

- **Detailed Parking Area Registration**:
  - **Supported Vehicle Types:** Cars, Bikes (Two-Wheelers), or Both
  - Parking type (e.g., Home/Residential Driveway, Covered Garage, Commercial Parking Lot, Open Plot)
  - Area / spot dimensions (length, width) and capacity (car slots & bike slots)
  - **Height clearance** (crucial for cars, SUVs, vans, roof racks, basement/covered parking)
  - **Added Features & Amenities** (e.g., CCTV camera, EV charging station, covered/shaded roof, security guard, lighting, gated/24-7 access)
  - Photos, exact location/pin, access instructions, and house/lot rules
- **Flexible Pricing Controls**:
  - Owners set their own rates (optionally separate rates for **Cars** vs. **Bikes**) across multiple durations:
    - Hourly
    - Daily
    - Monthly
    - Yearly
    - Custom date range
- **Reservation Approval Workflow**:
  - **Home Parking:** Incoming booking requests require **owner acceptance** before being confirmed.
  - **Commercial / Paid Parking Lots:** **Instant Booking** enabled (bookings are automatically accepted as long as empty slots are available).
- **Automatic + Manual Spot Status (Empty / Occupied)**:
  - **Check-In / Check-Out System:**
    - On arrival, the user checks in via **QR scan** (or **manual entry / PIN** by the owner) → spot automatically marks **Occupied**.
    - On exit, the user scans the **QR code again** (or the owner marks **manual exit**) → spot automatically returns to **Empty**.
  - **Home Owners:** Also retain manual control to toggle their spot Occupied/Empty when using it themselves.
  - **Commercial Lots (Dedicated ParkEZ Quota):** Only the allocated ParkEZ spots are tracked in the app (see Section 9); walk-in traffic uses the rest of the lot with zero manual updates.
- **Parking Log & Records**:
  - Complete history of which vehicle (**car or bike**) parked and when, linked to the **user's profile and vehicle details**, check-in/check-out timestamps, and agreed price.

---

## 4. User Features (Vehicles, Search, Booking & History)

- **Vehicle Management ("My Vehicles" — Cars & Bikes)**:
  - Adding a vehicle is **not mandatory to create an account** — users can browse freely first and add their **car(s) or bike(s)** (vehicle type, make/model, license plate, color, and dimensions/class) before making a booking.
- **Search & Filters**:
  - Filter parking spots by:
    - **Vehicle type** (Car / Bike)
    - **Parking area / neighborhood / distance**
    - **Parking type** (Home parking vs. Commercial parking lot, covered vs. open, etc.)
    - **Amenities / Features** (CCTV camera, EV charging station, security guard, lighting, 24/7 access, etc.)
    - **Pricing & duration** (hourly, daily, monthly, yearly, custom dates)
    - **Availability** (Empty now / available for selected dates)
- **Smart Vehicle-to-Spot Auto-Matching**:
  - Automatically checks the user's selected vehicle (**car or bike**) and its dimensions against the spot's supported vehicle types, registered area, and **height clearance**.
  - Highlights compatible spots and warns/blocks bookings where the vehicle is incompatible, too tall, or too large for the space.
- **Spot Selection, Approval & Cancellation**:
  - Users pick an empty spot and send a reservation request (pending owner acceptance).
  - **Cancellation Option:** Both users and owners can cancel a booking, which feeds into their BlaBlaCar-style cancellation reliability badge.
- **Parking History ("Previous Parks")**:
  - Users can view all past bookings, locations, dates, durations, agreed amounts, and receipts/logs.

---

## 5. Communication

- **Phone Number (Visible Upfront — Before Booking):**
  - Both **Homeowners'** and **Commercial Parking Lot Owners'** phone numbers are visible from the beginning on their listings and profiles (even before booking), so users can call them directly for questions or arrival help.
- **In-App Chat (Home Parking Only):**
  - Direct messaging is available **only between Users and Homeowners** (for booking coordination, gate/key instructions, and dispute-safe written agreements).
  - **Commercial / Paid Parking Lot Owners** do **not** use in-app chat (users contact them directly via their listed phone number).

---

## 6. Ratings, Customer Support & Auto-Rating System

- **Manual Ratings Model**:
  - **Home Parking (Two-Way Ratings):**
    - Users rate homeowners & their parking space after a session.
    - Homeowners rate users (punctuality, neat parking, following rules) after a session.
    - Both **Ratings Taken (Received)** and **Ratings Given** are visible and **sortable** on profiles.
  - **Commercial / Paid Parking Lots (One-Way Ratings):**
    - Only **users rate the parking lot**; parking lot owners do **not** rate users (though they can still file a support complaint for no-shows or damage).
- **Customer Support & Dispute Center (Manual Verification for Now)**:
  - Both owners and users have a **"Report Issue" / File Complaint** option directly on a booking to upload proof (photos, screenshots, descriptions) for:
    - User no-show
    - Owner mishap / spot unavailable on arrival
    - Owner demanding extra money beyond the agreed price
    - Property/vehicle issues or rule violations
  - Support team **manually reviews the uploaded evidence** before confirming penalties or adjusting ratings.
- **Automated & Verified Penalty Triggers ("Auto-Rating")**:
  - **Objective / System-Verified Triggers** (can apply automatically):
    - Last-minute cancellations or repeated cancellations → automatically updates profile cancellation status (*"Sometimes cancels"*, *"Frequently cancels"*).
    - Missed check-in past the grace period (e.g., no GPS arrival / no PIN check-in) → flags potential no-show.
  - **Disputed / Support-Verified Triggers** (applied after quick manual verification in MVP):
    - Confirmed **User No-Show** → automatic rating penalty.
    - Confirmed **Owner Mishap** → automatic rating penalty.
    - Confirmed **Demanding Extra Money** → severe rating penalty / warning / account suspension.

---

## 7. Dispute, Evidence & Verification Workflow

Since payments happen in cash/offline for now, the platform enforces the following manual-review verification workflow:

1. **"Keep Chat in the App" Rule**:
   - Display a persistent banner in chat: *"Keep all pricing and arrival messages in ParkEZ chat—this protects you in case of a dispute."*
   - Support gets automatic read-only access to the booking's chat log when a ticket is opened.
2. **Lightweight Check-In Proof (PIN / QR + Timestamp)**:
   - When the user arrives, they share a 4-digit check-in code (or scan the owner's QR) to start the session and automatically mark the spot **Filled**.
   - If the owner reports a **No-Show** after the grace period, support immediately verifies whether check-in occurred or chat activity happened.
3. **Structured "Report Issue" Form on the Booking**:
   - Users and owners can file a complaint within **24 hours** of the booking end time (prevents stale/retaliatory complaints later).
   - Required fields:
     - **Reason category** (Extra money demanded / Spot unavailable / No-show / Other)
     - **Short note**
     - **Evidence upload** (photo of blocked spot, screenshot of cash/extra-money demand, etc.)
4. **Fair Review & Escalation Ladder**:
   - **During review:** Pause/hold any rating penalty until support verifies the proof.
   - **Once confirmed:** Apply the rating deduction, update the profile badge, and enforce an escalation ladder (e.g., 1st offense = warning + rating drop, 2nd = temporary suspension, 3rd = ban — especially strict for demanding extra money).
   - **False-report protection:** Penalize users or owners who repeatedly submit fake complaints.

---

## 8. Booking Rules, Timeouts, Grace Periods & Overstay (Confirmed)

### A. Owner Response Timeouts & Instant Book
- **Home Parking (Manual Approval):**
  - **Response Countdown Timer (Auto-Expiry):**
    - *Urgent / Hourly requests:* **10–15 minutes** to accept; otherwise the request auto-expires.
    - *Advance / Monthly / Yearly requests:* **2–6 hours** to accept (or before start time, whichever comes first).
  - **Free Cancellation While Pending + Multi-Request:** Users can cancel pending requests anytime with zero penalty, or optionally send requests to multiple spots where the first acceptance auto-cancels the others.
  - **Owner Responsiveness Badge & Auto-Pause:** Profiles show response speed (e.g., *"Usually replies in 5 mins"*); ignoring multiple requests in a row auto-pauses the listing until the owner toggles back online.
- **Commercial / Paid Parking Lots:**
  - **Instant Booking:** Bookings are confirmed automatically without waiting for owner approval whenever slots are available.

### B. Cancellation Grace Period
- **Pending Request:** Always **free / no badge impact** before acceptance.
- **Confirmed Hourly / Daily Booking:** Free cancellation within **30 min – 1 hr** of confirmation, OR at least **1–2+ hours** before start time (or **24 hours** before start for advance bookings).
- **Monthly / Yearly Booking:** **1–2 days** grace period for free cancellation.
- **Late Cancellation Penalty:** Cancelling after the grace window updates the user's or owner's **BlaBlaCar-style cancellation reliability badge** (*"Sometimes cancels"*, *"Frequently cancels"*).

### C. Arrival / No-Show Grace Period
- **Hourly / Daily Bookings:** **15–30 minute** arrival window past the start time to complete PIN/QR check-in before the owner can release the spot (automatically marks **Empty** again) and report a **No-Show**.

### D. Overstay Handling (Cash / Offline Mode)
- **Check-Out Grace Buffer:** **10–15 minute** exit grace buffer after the booked end time with no extra fee.
- **Pre-Expiry Reminder & Extension:** Send a reminder **15 minutes before** the booking ends with a **"Request Extension"** button.
- **Transparent Cash Calculation:** If the user overstays past the buffer, the app notifies both sides and automatically updates the **final agreed cash total** using the owner's hourly/overstay rate — preventing false "demanding extra money" flags.
- **Refusal / Dispute Protection:** Owners can file a support report if a user refuses to vacate the spot or refuses to pay the calculated overstay amount.

---

## 9. Traffic & Walk-In Management for Parking Lots (Confirmed)

To avoid forcing commercial parking lot owners to manually track offline walk-in cars alongside app bookings:

- **Dedicated ParkEZ Quota / Reserved Zone:**
  - The lot owner assigns a fixed number of spots exclusively for ParkEZ (e.g., **"10 ParkEZ Reserved Spots"** or **Zone A**).
  - Offline walk-in drivers park in the rest of the lot, requiring **zero manual updates** in the app from the owner.
- **Automated Check-In / Check-Out Flow:**
  1. **Reservation (Instant Book):** Reserves 1 slot from the ParkEZ quota.
  2. **Arrival (Check-In):** User scans the **QR code** (or owner does a **manual entry** in the app) → spot automatically changes to **Occupied**.
  3. **Departure (Check-Out):** User scans the **QR code again** on exit (or owner confirms **manual exit**) → spot automatically changes back to **Empty** and logs the final duration/cash total.
- *(Optional future enhancement)*: Gatekeeper/attendant login or barrier-gate integration in later phases.

---

## 10. Remaining Open Questions
1. **Subscription Tiers for Paid Owners:** Flat monthly fee per parking lot owner, or tiered by the size of their ParkEZ quota (e.g., up to 10 app spots vs. 50+ app spots)?
2. **Next Step:** Ready to turn this brainstorm into **MVP v1 Screens & User Flows** (Homeowner flow, Commercial Lot flow, Driver flow) or an **Architecture / Tech Stack** plan?
