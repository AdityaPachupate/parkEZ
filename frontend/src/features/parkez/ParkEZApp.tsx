import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bike,
  Building2,
  CalendarDays,
  Camera,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  Home,
  List,
  LocateFixed,
  Map,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  QrCode,
  ScanLine,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Timer,
  UserRound,
  X,
} from "lucide-react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  INITIAL_SPOTS,
  INITIAL_VEHICLES,
  ROLE_TABS,
  calculateCashTotal,
  checkVehicleFit,
  filterSpots,
  type ParkingSpot,
  type Role,
  type SpotFilters,
  type TabId,
  type Vehicle,
  type VehicleType,
} from "@/lib/parkez-model";

import coveredCarport from "@/assets/covered-carport.png";
import greenwoodDriveway from "@/assets/greenwood-driveway.png";
import metroCommercialDeck from "@/assets/metro-commercial-deck.png";
import welcomeSedan from "@/assets/welcome-sedan.png";

type Screen =
  | "welcome"
  | "phone"
  | "otp"
  | "terms"
  | "roles"
  | "subscription"
  | "explore"
  | "bookings"
  | "vehicles"
  | "dashboard"
  | "space"
  | "setup"
  | "log"
  | "profile"
  | "chat"
  | "chat-thread"
  | "details"
  | "public-profile"
  | "booking-summary"
  | "pending"
  | "session"
  | "receipt"
  | "rating"
  | "requests"
  | "vehicle-form"
  | "verify"
  | "lot-gate";

type BookingStatus = "pending" | "confirmed" | "active" | "completed" | "cancelled" | "declined" | "expired" | "no-show";

interface Booking {
  id: string;
  spotId: string;
  vehicleId: string;
  durationMinutes: number;
  status: BookingStatus;
  requestSecondsLeft: number;
  arrivalGraceSeconds: number;
  elapsedSeconds: number;
  checkedIn: boolean;
  extensionMinutes: number;
  createdAt: string;
}

interface ParkingRecord {
  id: string;
  person: string;
  vehicle: string;
  plate: string;
  place: string;
  time: string;
  amount: number;
  overstay?: number;
  state: "completed" | "parked" | "cancelled";
  type: VehicleType;
}

interface ChatMessage {
  id: string;
  sender: "host" | "driver";
  text: string;
  time: string;
}

interface RatingTarget {
  name: string;
  place: string;
  direction: "host" | "driver" | "lot";
  twoWay: boolean;
}

const ROLE_NAMES: Record<Role, string> = {
  driver: "Driver / Rider",
  homeowner: "Homeowner",
  commercial: "Commercial Lot Owner",
};

const MAIN_SCREENS: readonly Screen[] = [
  "explore",
  "bookings",
  "vehicles",
  "dashboard",
  "space",
  "setup",
  "log",
  "profile",
  "chat",
  "chat-thread",
];

const HOME_SPOT_ID = "greenwood-driveway";
const LOT_SPOT_ID = "indiranagar-metro-deck";
const CHECK_IN_PIN = "4821";
const ISSUE_WINDOW_SECONDS = 24 * 60 * 60;

const INITIAL_DRIVER_RECORDS: ParkingRecord[] = [
  {
    id: "history-greenwood",
    person: "Alex C.",
    vehicle: "BMW 330i",
    plate: "KA-01-MJ-4421",
    place: "Greenwood Villa Driveway",
    time: "Yesterday · 02:18 PM – 04:18 PM",
    amount: 80,
    state: "completed",
    type: "car",
  },
  {
    id: "history-forum",
    person: "Alex C.",
    vehicle: "Tesla Model Y",
    plate: "KA-05-NB-8812",
    place: "Forum Mall Parking Hub",
    time: "28 Nov 2026",
    amount: 120,
    state: "completed",
    type: "car",
  },
  {
    id: "history-cancelled",
    person: "Alex C.",
    vehicle: "BMW 330i",
    plate: "KA-01-MJ-4421",
    place: "Koramangala 5th Block Bay",
    time: "24 Nov 2026",
    amount: 0,
    state: "cancelled",
    type: "car",
  },
];

const INITIAL_HOME_RECORDS: ParkingRecord[] = [
  {
    id: "host-rahul",
    person: "Rahul S.",
    vehicle: "BMW 330i",
    plate: "KA-01-MJ-4421",
    place: "Greenwood Villa Driveway",
    time: "Today, 02:18 PM – 04:38 PM",
    amount: 100,
    overstay: 20,
    state: "completed",
    type: "car",
  },
  {
    id: "host-priya",
    person: "Priya V.",
    vehicle: "Royal Enfield Classic 350",
    plate: "KA-03-HL-1122",
    place: "Greenwood Villa Driveway",
    time: "Yesterday, 10:00 AM – 06:00 PM",
    amount: 100,
    state: "completed",
    type: "bike",
  },
];

const INITIAL_LOT_RECORDS: ParkingRecord[] = [
  {
    id: "lot-rahul",
    person: "Rahul S.",
    vehicle: "BMW 330i",
    plate: "KA-01-MJ-4421",
    place: "Indiranagar Metro Commercial Deck",
    time: "Today, 01:15 PM – 03:45 PM",
    amount: 90,
    overstay: 30,
    state: "completed",
    type: "car",
  },
  {
    id: "lot-priya",
    person: "Priya V.",
    vehicle: "Royal Enfield Classic",
    plate: "KA-03-HL-1122",
    place: "Indiranagar Metro Commercial Deck",
    time: "Today, 11:00 AM – 01:00 PM",
    amount: 30,
    state: "completed",
    type: "bike",
  },
  {
    id: "lot-amitabh",
    person: "Amitabh D.",
    vehicle: "Hyundai Creta",
    plate: "KA-04-MM-9901",
    place: "Indiranagar Metro Commercial Deck",
    time: "Checked in at 02:00 PM",
    amount: 60,
    state: "parked",
    type: "car",
  },
];

const REVIEW_ROWS = [
  {
    person: "David M.",
    role: "Homeowner",
    date: "Yesterday",
    score: 5,
    text: "Very punctual, parked neatly within bay lines. Would host again!",
    tags: ["Punctual", "Respectful", "Clean Spot"],
  },
  {
    person: "Metro Lot Attendant",
    role: "Lot Operator",
    date: "Nov 28, 2026",
    score: 5,
    text: "Smooth cash payment upon entry, showed PIN quickly.",
    tags: ["Smooth Exit", "Quick Payment"],
  },
  {
    person: "Ananya T.",
    role: "Homeowner",
    date: "Nov 24, 2026",
    score: 4,
    text: "Arrived on time and followed the driveway instructions.",
    tags: ["On time", "Clear communication"],
  },
];

const ISSUE_REASONS = [
  "Host demanded extra money beyond locked cash rate",
  "Spot was occupied/inaccessible",
  "Host did not show up",
  "Vehicle damage dispute",
  "Unsafe conditions",
];

const AMENITY_CHOICES = ["CCTV 24/7", "EV Fast Charging", "Covered Roof", "Security Guard", "24/7 Access"];

function formatMoney(value: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.max(0, Math.round(value)))}`;
}

function formatClock(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function formatShortTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatDuration(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safeMinutes / 60);
  const rest = safeMinutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} hr${hours === 1 ? "" : "s"}` : `${hours} hr ${rest} min`;
}

function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function roleLanding(role: Role): Screen {
  return role === "driver" ? "explore" : "dashboard";
}

function titleFor(screen: Screen, role: Role): string {
  if (screen === "dashboard") return role === "commercial" ? "Lot Dashboard" : "Host Dashboard";
  const titles: Partial<Record<Screen, string>> = {
    phone: "Account Setup",
    otp: "Enter 6-Digit Code",
    terms: "Community Terms",
    roles: "Choose how you want to use ParkEZ",
    subscription: "Commercial Lot Plans",
    explore: "Explore Parking",
    bookings: "My Bookings",
    vehicles: "My Vehicles",
    space: "My Space & Pricing",
    setup: "Lot Setup & Quota",
    log: role === "commercial" ? "Lot Parking Log" : "Parking Log",
    profile: role === "commercial" ? "Profile & Settings" : "Chat & Profile",
    chat: "Chat Inbox",
    "chat-thread": "Rajesh K. (Host)",
    details: "Spot Details",
    "public-profile": "Public Profile",
    "booking-summary": "Booking Summary",
    pending: "Pending Requests",
    session: role === "homeowner" ? "Host Active Session" : "Active Session",
    receipt: "Booking Receipt",
    rating: "Leave Rating",
    requests: "Incoming Requests",
    "vehicle-form": "Add Vehicle",
    verify: "ID Verification",
    "lot-gate": "Lot QR & Gate Operations",
  };
  return titles[screen] ?? "ParkEZ";
}

function AppButton({
  className,
  tone = "primary",
  ...props
}: Omit<ButtonProps, "variant"> & { tone?: "primary" | "secondary" | "soft" | "danger" }) {
  const toneClass = {
    primary: "bg-cobalt text-primary-foreground shadow-sm hover:bg-marine",
    secondary: "border border-cobalt bg-card text-cobalt shadow-none hover:bg-soft-blue",
    soft: "bg-soft-blue text-marine shadow-none hover:bg-line",
    danger: "bg-terra text-primary-foreground shadow-sm hover:bg-terra/90",
  }[tone];

  return (
    <Button
      {...props}
      variant="default"
      className={cn(
        "h-12 min-h-12 rounded-full px-4 text-[14px] font-semibold transition-colors",
        toneClass,
        className,
      )}
    />
  );
}

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-card border border-line bg-card p-4 shadow-sm", className)}>{children}</section>;
}

function Pill({
  children,
  tone = "soft",
  className,
}: {
  children: ReactNode;
  tone?: "soft" | "good" | "warning" | "blue";
  className?: string;
}) {
  const toneClass = {
    soft: "bg-soft-blue text-marine",
    good: "bg-sage/10 text-sage",
    warning: "bg-terra/10 text-terra",
    blue: "bg-cobalt/10 text-cobalt",
  }[tone];
  return (
    <span className={cn("inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold", toneClass, className)}>
      {children}
    </span>
  );
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-5 flex items-center justify-between gap-3">
      <h2 className="parkez-title text-[20px] font-bold text-marine">{children}</h2>
      {action}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function MainTabs({ role, activeScreen, onSelect }: { role: Role; activeScreen: Screen; onSelect: (tab: TabId) => void }) {
  const activeTab = activeScreen === "explore"
    ? "explore"
    : activeScreen === "bookings"
      ? "bookings"
      : activeScreen === "vehicles"
        ? "vehicles"
        : activeScreen === "space"
          ? "space"
          : activeScreen === "setup"
            ? "setup"
            : activeScreen === "log"
              ? "log"
              : activeScreen === "dashboard"
                ? "dashboard"
                : activeScreen === "profile" && role === "commercial"
                  ? "profile"
                  : "chat-profile";

  const icons = {
    explore: Map,
    bookings: CalendarDays,
    vehicles: CarFront,
    dashboard: Home,
    space: SlidersHorizontal,
    setup: Settings2,
    log: Clock3,
    "chat-profile": UserRound,
    profile: UserRound,
  } as const;

  return (
    <nav className="parkez-bottom-tabs" aria-label={`${ROLE_NAMES[role]} navigation`}>
      {ROLE_TABS[role].map((tab) => {
        const Icon = icons[tab.id];
        const isActive = tab.id === activeTab;
        return (
          <AppButton
            key={tab.id}
            tone="soft"
            aria-current={isActive ? "page" : undefined}
            aria-label={tab.label}
            onClick={() => onSelect(tab.id)}
            className={cn(
              "h-full min-h-12 flex-col gap-1 rounded-full px-1 py-1 text-center text-[10px] leading-3",
              isActive ? "bg-cobalt/10 text-cobalt" : "bg-transparent text-marine/60 hover:bg-soft-blue",
            )}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={2} />
              <span className="max-w-full whitespace-normal break-words text-[9px] leading-[10px]">{tab.label}</span>
          </AppButton>
        );
      })}
    </nav>
  );
}

export function ParkEZApp() {
  const [screenStack, setScreenStack] = useState<Screen[]>(["welcome"]);
  const [role, setRole] = useState<Role>("driver");
  const [setupRole, setSetupRole] = useState<Role>("driver");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [otp, setOtp] = useState("482100");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [plan, setPlan] = useState("Pro Lot");
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [profileSection, setProfileSection] = useState<"profile" | "chat">("profile");
  const [isVerified, setIsVerified] = useState<Record<Role, boolean>>({
    driver: false,
    homeowner: true,
    commercial: true,
  });
  const [spots, setSpots] = useState<ParkingSpot[]>(() =>
    INITIAL_SPOTS.map((spot) => ({ ...spot, amenities: [...spot.amenities], rules: [...spot.rules] })),
  );
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => [...INITIAL_VEHICLES]);
  const [selectedVehicleId, setSelectedVehicleId] = useState("bmw-330i");
  const [selectedSpotId, setSelectedSpotId] = useState(HOME_SPOT_ID);
  const [filters, setFilters] = useState<SpotFilters>({
    vehicleType: "car",
    area: "All areas",
    parkingType: "all",
    amenities: [],
    emptyNow: true,
  });
  const [radiusKm, setRadiusKm] = useState(2);
  const [coverFilter, setCoverFilter] = useState<"all" | "covered" | "open">("all");
  const [durationFilter, setDurationFilter] = useState("Hour");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [exploreMode, setExploreMode] = useState<"map" | "list">("map");
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [reservedQuota, setReservedQuota] = useState({ car: 0, bike: 0 });
  const [driverRecords, setDriverRecords] = useState<ParkingRecord[]>(INITIAL_DRIVER_RECORDS);
  const [homeRecords, setHomeRecords] = useState<ParkingRecord[]>(INITIAL_HOME_RECORDS);
  const [lotRecords, setLotRecords] = useState<ParkingRecord[]>(INITIAL_LOT_RECORDS);
  const [vehicleFilter, setVehicleFilter] = useState<"all" | VehicleType>("all");
  const [bookingListMode, setBookingListMode] = useState<"active" | "previous">("active");
  const [gateMode, setGateMode] = useState<"entry" | "exit">("entry");
  const [gateQuery, setGateQuery] = useState("");
  const [pin, setPin] = useState(CHECK_IN_PIN);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTimer, setNoticeTimer] = useState<number | null>(null);
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueReason, setIssueReason] = useState(ISSUE_REASONS[0] ?? "");
  const [issueDetails, setIssueDetails] = useState("");
  const [issueFileName, setIssueFileName] = useState("");
  const [issueSeconds, setIssueSeconds] = useState(ISSUE_WINDOW_SECONDS);
  const [ratingTarget, setRatingTarget] = useState<RatingTarget | null>(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingTags, setRatingTags] = useState<string[]>(["Punctual Host", "Smooth Cash Payment"]);
  const [ratingText, setRatingText] = useState("");
  const [ratingsView, setRatingsView] = useState<"taken" | "given">("taken");
  const [ratingsSort, setRatingsSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [vehicleTypeDraft, setVehicleTypeDraft] = useState<VehicleType>("car");
  const [vehicleNameDraft, setVehicleNameDraft] = useState("");
  const [vehiclePlateDraft, setVehiclePlateDraft] = useState("");
  const [hostLogFilter, setHostLogFilter] = useState<"all" | VehicleType>("all");
  const [chatText, setChatText] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "welcome-host", sender: "host", text: "Gate is unlocked, park on the left side of the porch.", time: "02:16 PM" },
    { id: "welcome-driver", sender: "driver", text: "Thanks Rajesh! I’ll park neatly within the bay.", time: "02:18 PM" },
  ]);

  const screen = screenStack[screenStack.length - 1] ?? "welcome";
  const isOnboarding = ["welcome", "phone", "otp", "terms", "roles", "subscription"].includes(screen);
  const hasTabs = MAIN_SCREENS.includes(screen);
  const selectedSpot = spots.find((spot) => spot.id === selectedSpotId) ?? null;
  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles.find((vehicle) => vehicle.primary) ?? vehicles[0] ?? null;
  const activeBooking = activeBookingId ? bookings.find((booking) => booking.id === activeBookingId) ?? null : null;
  const activeSpot = activeBooking ? spots.find((spot) => spot.id === activeBooking.spotId) ?? null : null;
  const activeVehicle = activeBooking ? vehicles.find((vehicle) => vehicle.id === activeBooking.vehicleId) ?? null : null;

  const filteredSpots = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return filterSpots(spots, { ...filters, radiusKm }).filter((spot) => {
      const coverMatch = coverFilter === "all"
        ? true
        : coverFilter === "covered"
          ? spot.amenities.includes("Covered Roof")
          : !spot.amenities.includes("Covered Roof");
      const queryMatch = !query || `${spot.name} ${spot.area} ${spot.address}`.toLowerCase().includes(query);
      return coverMatch && queryMatch;
    });
  }, [coverFilter, filters, radiusKm, searchQuery, spots]);

  const pendingRequests = bookings.filter((booking) => {
    const spot = spots.find((candidate) => candidate.id === booking.spotId);
    return booking.status === "pending" && spot?.type === "home";
  });

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setBookings((current) =>
        current.map((booking) => {
          if (booking.status === "pending" && booking.requestSecondsLeft > 0) {
            const remaining = Math.max(0, booking.requestSecondsLeft - 1);
            return { ...booking, requestSecondsLeft: remaining, status: remaining === 0 ? "expired" : "pending" };
          }
          if (booking.status === "confirmed" && booking.spotId === HOME_SPOT_ID && !booking.checkedIn && booking.arrivalGraceSeconds > 0) {
            return { ...booking, arrivalGraceSeconds: booking.arrivalGraceSeconds - 1 };
          }
          if (booking.status === "active" && booking.checkedIn) {
            return { ...booking, elapsedSeconds: booking.elapsedSeconds + 1 };
          }
          return booking;
        }),
      );
      setIssueSeconds((remaining) => (issueOpen ? Math.max(0, remaining - 1) : remaining));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [issueOpen]);

  useEffect(() => {
    document.querySelector<HTMLElement>(".parkez-device > main.parkez-screen-scroll")?.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => {
    if (noticeTimer === null) return;
    const timerId = window.setTimeout(() => {
      setNotice("");
      setNoticeTimer(null);
    }, 2800);
    return () => window.clearTimeout(timerId);
  }, [noticeTimer]);

  const announce = (message: string) => {
    setNotice(message);
    setNoticeTimer((timer) => (timer ?? 0) + 1);
  };

  const navigate = (next: Screen) => setScreenStack((current) => [...current, next]);
  const replaceScreen = (next: Screen) =>
    setScreenStack((current) => (current.length > 1 ? [...current.slice(0, -1), next] : [next]));
  const resetToScreen = (next: Screen) => setScreenStack([next]);
  const goBack = () => {
    setScreenStack((current) => (current.length > 1 ? current.slice(0, -1) : [roleLanding(role)]));
  };

  const chooseRole = (nextRole: Role) => {
    setRole(nextRole);
    setRoleMenuOpen(false);
    setProfileSection("profile");
    resetToScreen(roleLanding(nextRole));
  };

  const openTab = (tabId: TabId) => {
    const nextScreen: Screen = tabId === "chat-profile" || tabId === "profile"
      ? "profile"
      : tabId === "explore" || tabId === "bookings" || tabId === "vehicles" || tabId === "dashboard" || tabId === "space" || tabId === "setup" || tabId === "log"
        ? tabId
        : roleLanding(role);
    resetToScreen(nextScreen);
    if (tabId === "chat-profile" || tabId === "profile") setProfileSection("profile");
  };

  const updateBooking = (bookingId: string, updater: (booking: Booking) => Booking) => {
    setBookings((current) => current.map((booking) => (booking.id === bookingId ? updater(booking) : booking)));
  };

  const updateSpot = (spotId: string, updater: (spot: ParkingSpot) => ParkingSpot) => {
    setSpots((current) => current.map((spot) => (spot.id === spotId ? updater(spot) : spot)));
  };

  const getSpotRate = (spot: ParkingSpot, vehicleType: VehicleType, duration: string) => {
    const hourly = vehicleType === "car" ? spot.carRate : spot.bikeRate;
    if (duration === "Day") return vehicleType === "car" ? spot.dailyCarRate : Math.round(spot.dailyCarRate * 0.4);
    if (duration === "Month") return vehicleType === "car" ? spot.monthlyCarRate : Math.round(spot.monthlyCarRate * 0.35);
    if (duration === "Year") return (vehicleType === "car" ? spot.monthlyCarRate : Math.round(spot.monthlyCarRate * 0.35)) * 12;
    return hourly;
  };

  const rateForSpot = (spot: ParkingSpot, vehicleType = filters.vehicleType) => {
    const rate = getSpotRate(spot, vehicleType, durationFilter);
    if (durationFilter === "Day") return `${formatMoney(rate)}/day`;
    if (durationFilter === "Month") return `${formatMoney(rate)}/mo`;
    if (durationFilter === "Year") return `${formatMoney(rate)}/yr`;
    if (durationFilter === "Custom") return `${formatMoney(rate)}/custom`;
    return `${formatMoney(rate)}/hr`;
  };

  const spotPhoto = (spot: ParkingSpot) => {
    if (spot.type === "commercial") return metroCommercialDeck;
    return spot.id === HOME_SPOT_ID ? greenwoodDriveway : coveredCarport;
  };

  const beginSetup = () => navigate("phone");

  const finishOnboarding = (selectedRole: Role) => {
    setRole(selectedRole);
    setProfileSection("profile");
    resetToScreen(roleLanding(selectedRole));
  };

  const continueFromRole = () => {
    if (setupRole === "commercial") {
      setRole(setupRole);
      navigate("subscription");
      return;
    }
    finishOnboarding(setupRole);
  };

  const currentRate = selectedSpot && selectedVehicle
    ? selectedVehicle.type === "car" ? selectedSpot.carRate : selectedSpot.bikeRate
    : 0;
  const bookingTotal = calculateCashTotal(currentRate, durationMinutes);
  const selectedFit = selectedSpot && selectedVehicle ? checkVehicleFit(selectedVehicle, selectedSpot) : null;

  const createBooking = () => {
    if (!selectedSpot) return;
    if (!selectedVehicle) {
      navigate("vehicle-form");
      return;
    }
    const fit = checkVehicleFit(selectedVehicle, selectedSpot);
    if (!fit.fits) {
      announce(fit.reason);
      return;
    }
    if (selectedSpot.type === "commercial") {
      const total = selectedVehicle.type === "car" ? selectedSpot.carTotal ?? 0 : selectedSpot.bikeTotal ?? 0;
      const used = selectedVehicle.type === "car" ? selectedSpot.carOccupied ?? 0 : selectedSpot.bikeOccupied ?? 0;
      const reserved = selectedVehicle.type === "car" ? reservedQuota.car : reservedQuota.bike;
      if (total - used - reserved <= 0) {
        announce("No ParkEZ quota is available for this vehicle type.");
        return;
      }
      setReservedQuota((current) => ({
        ...current,
        [selectedVehicle.type]: current[selectedVehicle.type] + 1,
      }));
    }
    const booking: Booking = {
      id: `booking-${Date.now()}`,
      spotId: selectedSpot.id,
      vehicleId: selectedVehicle.id,
      durationMinutes,
      status: selectedSpot.type === "home" ? "pending" : "confirmed",
      requestSecondsLeft: 15 * 60,
      arrivalGraceSeconds: selectedSpot.type === "home" ? 20 * 60 : 0,
      elapsedSeconds: 0,
      checkedIn: false,
      extensionMinutes: 0,
      createdAt: "Today, 02:15 PM",
    };
    setBookings((current) => [booking, ...current]);
    setActiveBookingId(booking.id);
    if (selectedSpot.type === "home") {
      navigate("pending");
    } else {
      navigate("session");
    }
  };

  const acceptRequest = (bookingId: string) => {
    updateBooking(bookingId, (booking) => ({ ...booking, status: "confirmed", arrivalGraceSeconds: 20 * 60 }));
    setActiveBookingId(bookingId);
    setRole("homeowner");
    resetToScreen("session");
  };

  const declineRequest = (bookingId: string) => {
    updateBooking(bookingId, (booking) => ({ ...booking, status: "declined" }));
    announce("Request declined.");
    resetToScreen("dashboard");
  };

  const cancelBooking = (bookingId: string) => {
    const booking = bookings.find((item) => item.id === bookingId);
    const spot = booking ? spots.find((item) => item.id === booking.spotId) : null;
    if (booking && spot?.type === "commercial") {
      const vehicle = vehicles.find((item) => item.id === booking.vehicleId);
      if (vehicle) setReservedQuota((current) => ({ ...current, [vehicle.type]: Math.max(0, current[vehicle.type] - 1) }));
    }
    updateBooking(bookingId, (current) => ({ ...current, status: "cancelled" }));
    announce("Booking cancelled. No cash charge applies.");
    resetToScreen("bookings");
  };

  const checkIn = () => {
    if (!activeBooking || !activeSpot) return;
    updateBooking(activeBooking.id, (booking) => ({
      ...booking,
      status: "active",
      checkedIn: true,
      arrivalGraceSeconds: 0,
      elapsedSeconds: booking.elapsedSeconds || 1,
    }));
    if (activeSpot.type === "home") {
      updateSpot(activeSpot.id, (spot) => ({ ...spot, availability: "occupied" }));
    } else {
      updateSpot(activeSpot.id, (spot) => ({
        ...spot,
        carOccupied: (spot.carOccupied ?? 0) + (activeVehicle?.type === "car" ? 1 : 0),
        bikeOccupied: (spot.bikeOccupied ?? 0) + (activeVehicle?.type === "bike" ? 1 : 0),
      }));
      if (activeVehicle) setReservedQuota((current) => ({ ...current, [activeVehicle.type]: Math.max(0, current[activeVehicle.type] - 1) }));
    }
    setScannerOpen(false);
    announce("Check-in confirmed. The spot is now occupied.");
  };

  const noShow = () => {
    if (!activeBooking || !activeSpot) return;
    updateBooking(activeBooking.id, (booking) => ({ ...booking, status: "no-show" }));
    updateSpot(activeSpot.id, (spot) => ({ ...spot, availability: "empty" }));
    announce("Request closed as a no-show. The spot is available again.");
    resetToScreen("dashboard");
  };

  const simulateSession = (mode: "alert" | "overstay") => {
    if (!activeBooking) return;
    const elapsedMinutes = mode === "alert" ? Math.max(0, activeBooking.durationMinutes - 15) : activeBooking.durationMinutes + 30;
    updateBooking(activeBooking.id, (booking) => ({ ...booking, status: "active", checkedIn: true, elapsedSeconds: elapsedMinutes * 60 }));
    if (activeSpot?.type === "home") updateSpot(activeSpot.id, (spot) => ({ ...spot, availability: "occupied" }));
  };

  const requestExtension = () => {
    if (!activeBooking) return;
    updateBooking(activeBooking.id, (booking) => ({ ...booking, durationMinutes: booking.durationMinutes + 60, extensionMinutes: booking.extensionMinutes + 60 }));
    announce("One-hour extension requested. Cash total will reflect the added time.");
  };

  const finishSession = () => {
    if (!activeBooking || !activeSpot || !activeVehicle) return;
    const elapsedMinutes = Math.floor(activeBooking.elapsedSeconds / 60);
    const overstayMinutes = Math.max(0, elapsedMinutes - activeBooking.durationMinutes);
    const amount = calculateCashTotal(
      activeVehicle.type === "car" ? activeSpot.carRate : activeSpot.bikeRate,
      activeBooking.durationMinutes,
      overstayMinutes,
    ).totalAmount;
    updateBooking(activeBooking.id, (booking) => ({ ...booking, status: "completed", checkedIn: false }));
    if (activeSpot.type === "home") {
      updateSpot(activeSpot.id, (spot) => ({ ...spot, availability: "empty" }));
      setHomeRecords((current) => [
        {
          id: `home-record-${Date.now()}`,
          person: role === "homeowner" ? "Alex C." : "You",
          vehicle: activeVehicle.name,
          plate: activeVehicle.plate,
          place: activeSpot.name,
          time: "Today, 02:15 PM – 04:15 PM",
          amount,
          ...(overstayMinutes > 0 ? { overstay: overstayMinutes } : {}),
          state: "completed",
          type: activeVehicle.type,
        },
        ...current,
      ]);
      setDriverRecords((current) => [
        {
          id: `driver-record-${Date.now()}`,
          person: "You",
          vehicle: activeVehicle.name,
          plate: activeVehicle.plate,
          place: activeSpot.name,
          time: "Today, 02:15 PM – 04:15 PM",
          amount,
          ...(overstayMinutes > 0 ? { overstay: overstayMinutes } : {}),
          state: "completed",
          type: activeVehicle.type,
        },
        ...current,
      ]);
    } else {
      updateSpot(activeSpot.id, (spot) => ({
        ...spot,
        carOccupied: Math.max(0, (spot.carOccupied ?? 0) - (activeVehicle.type === "car" ? 1 : 0)),
        bikeOccupied: Math.max(0, (spot.bikeOccupied ?? 0) - (activeVehicle.type === "bike" ? 1 : 0)),
      }));
      setLotRecords((current) => [
        {
          id: `lot-record-${Date.now()}`,
          person: "Alex C.",
          vehicle: activeVehicle.name,
          plate: activeVehicle.plate,
          place: activeSpot.name,
          time: "Today, 02:15 PM – 04:15 PM",
          amount,
          ...(overstayMinutes > 0 ? { overstay: overstayMinutes } : {}),
          state: "completed",
          type: activeVehicle.type,
        },
        ...current,
      ]);
    }
    setIssueSeconds(ISSUE_WINDOW_SECONDS);
    if (role === "homeowner" && activeSpot.type === "home") {
      setRatingTarget({ name: "Alex C.", place: activeSpot.name, direction: "driver", twoWay: true });
      resetToScreen("rating");
    } else {
      resetToScreen("receipt");
    }
  };

  const simulateArrivalGrace = () => {
    if (!activeBooking) return;
    updateBooking(activeBooking.id, (booking) => ({ ...booking, arrivalGraceSeconds: 0 }));
  };

  const updateTab = (tab: TabId) => openTab(tab);

  const visibleTitle = titleFor(screen, role);
  const showBack = screenStack.length > 1 && !MAIN_SCREENS.includes(screen);
  const screenSubtitle = screen === "explore"
    ? "Koramangala · Bengaluru"
    : screen === "dashboard" && role === "homeowner"
      ? "Greenwood Villa Covered Driveway"
      : screen === "dashboard" && role === "commercial"
        ? "Indiranagar Metro Commercial Deck"
        : screen === "details" && selectedSpot
          ? selectedSpot.area
          : screen === "session" && activeSpot
            ? activeSpot.name
            : screen === "bookings"
              ? "Track current & past reservations"
              : "";

  const MainHeader = () => (
    <header className="relative z-20 flex h-14 flex-shrink-0 items-center gap-2 border-b border-line/70 bg-card/85 px-3 backdrop-blur-xl">
      {showBack ? (
        <AppButton tone="soft" aria-label="Go back" onClick={goBack} className="h-11 w-11 min-h-11 shrink-0 rounded-full p-0">
          <ArrowLeft size={19} />
        </AppButton>
      ) : (
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cobalt/10 text-cobalt">
          <ShieldCheck size={19} />
        </div>
      )}
      <div className="min-w-0 flex-1 text-center">
        <h1 className="parkez-title truncate text-[16px] font-semibold text-marine">{visibleTitle}</h1>
        {screenSubtitle ? <p className="truncate text-[11px] text-muted-foreground">{screenSubtitle}</p> : null}
      </div>
      {!isOnboarding ? (
        <AppButton
          tone="soft"
          aria-label="Switch role"
          onClick={() => setRoleMenuOpen(true)}
          className="h-11 w-11 min-h-11 shrink-0 rounded-full p-0 text-cobalt"
        >
          <Settings2 size={19} />
        </AppButton>
      ) : <div className="h-11 w-11 shrink-0" />}
    </header>
  );

  const launchSelectedRole = () => finishOnboarding(setupRole);

  const renderWelcome = () => (
    <div className="flex min-h-full flex-col px-5 pb-8 pt-2">
      <div className="mb-4 flex items-center justify-center gap-2 text-marine">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cobalt text-primary-foreground shadow-sm"><ShieldCheck size={22} /></span>
        <span className="text-[22px] font-bold">ParkEZ</span>
      </div>
      <p className="mx-auto max-w-[290px] text-center text-[15px] leading-6 text-muted-foreground">
        Effortless Cars & Bikes Parking in Your Neighborhood
      </p>
      <div className="my-5 overflow-hidden rounded-card border border-line bg-card p-2 shadow-sm">
        <img src={welcomeSedan} alt="White sedan on a pale studio background" className="aspect-[16/8] w-full rounded-2xl object-cover" />
        <div className="flex items-center justify-between px-2 pb-1 pt-3 text-[12px]">
          <Pill tone="good"><span className="h-1.5 w-1.5 rounded-full bg-sage" /> Bay 2.6 × 5.2 m</Pill>
          <span className="parkez-number font-semibold text-marine">₹40 /hr cash</span>
        </div>
      </div>
      <div className="grid gap-3">
        <Card className="flex items-center gap-3 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cobalt/10 text-cobalt"><BadgeCheck size={19} /></span>
          <div><p className="font-semibold text-marine">100% Verified Community</p><p className="text-[12px] text-muted-foreground">Residents & lot operators identity-checked</p></div>
        </Card>
        <Card className="flex items-center gap-3 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage/10 text-sage"><CheckCircle2 size={19} /></span>
          <div><p className="font-semibold text-marine">Transparent Cash Pricing</p><p className="text-[12px] text-muted-foreground">Zero hidden platform fees or online card surcharges</p></div>
        </Card>
        <Card className="flex items-center gap-3 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-soft-blue text-cobalt"><CarFront size={19} /></span>
          <div><p className="font-semibold text-marine">Guaranteed Driveway Bays</p><p className="text-[12px] text-muted-foreground">Smart fit dimensions prevent tight squeeze parking</p></div>
        </Card>
      </div>
      <div className="mt-auto pt-5">
        <AppButton
          tone="secondary"
          onClick={beginSetup}
          className="w-full justify-center border-input bg-card text-[14px] font-medium text-marine"
        >
          <GoogleMark /> Continue with Google
        </AppButton>
        <p className="mt-3 text-center text-[11px] leading-4 text-muted-foreground">
          By continuing, you agree to our Terms and Community Guidelines.
        </p>
      </div>
    </div>
  );

  const renderPhone = () => (
    <div className="px-5 pb-8 pt-5">
      <Pill tone="blue">Step 1 of 4</Pill>
      <h2 className="parkez-title mt-5 text-[24px] font-bold text-marine">Connect Phone Number</h2>
      <p className="mt-2 text-[14px] leading-5 text-muted-foreground">Used for direct calls with parking hosts and check-in PIN verification.</p>
      <Card className="mt-5 flex items-center gap-3 py-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-sage/10 text-sage"><Check size={18} /></span>
        <div className="min-w-0"><p className="truncate font-semibold text-marine">alex.chen@gmail.com</p><p className="text-[12px] text-sage">Google Account Connected</p></div>
      </Card>
      <label className="mt-6 block text-[13px] font-semibold text-marine" htmlFor="phone-number">Mobile number</label>
      <div className="mt-2 flex gap-2">
        <span className="flex h-12 items-center rounded-2xl border border-line bg-card px-4 text-[14px] font-semibold text-marine">+91</span>
        <Input id="phone-number" inputMode="tel" value={phone.replace("+91 ", "")} onChange={(event) => setPhone(`+91 ${event.target.value}`)} className="h-12 rounded-2xl bg-card text-[15px]" />
      </div>
      <p className="mt-3 text-[12px] leading-5 text-muted-foreground">We will send a 6-digit SMS verification code. Carrier SMS rates may apply.</p>
      <AppButton onClick={() => navigate("otp")} className="mt-7 w-full">Send Verification Code</AppButton>
    </div>
  );

  const renderOtp = () => (
    <div className="px-5 pb-8 pt-5">
      <h2 className="parkez-title text-[24px] font-bold text-marine">Enter 6-Digit Code</h2>
      <p className="mt-2 text-[14px] text-muted-foreground">Sent via SMS to <span className="font-semibold text-marine">{phone}</span></p>
      <Input
        aria-label="Six digit verification code"
        inputMode="numeric"
        maxLength={6}
        value={otp}
        onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
        className="mt-6 h-14 rounded-2xl bg-card text-center text-[22px] font-semibold tracking-[0.3em]"
      />
      <div className="mt-5 grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "↵"].map((key) => (
          <AppButton
            key={key}
            tone="soft"
            aria-label={key === "⌫" ? "Delete digit" : key === "↵" ? "Verify code" : `Enter ${key}`}
            onClick={() => {
              if (key === "⌫") setOtp((value) => value.slice(0, -1));
              else if (key === "↵") navigate("terms");
              else setOtp((value) => (value.length < 6 ? `${value}${key}` : value));
            }}
            className="h-11 min-h-11 rounded-2xl bg-card text-[16px] text-marine"
          >
            {key}
          </AppButton>
        ))}
      </div>
      <p className="mt-4 text-center text-[12px] text-muted-foreground">Didn't receive code? <span className="font-semibold text-cobalt">Resend SMS in 00:45</span></p>
      <AppButton disabled={otp.length !== 6} onClick={() => navigate("terms")} className="mt-5 w-full">Verify & Continue</AppButton>
    </div>
  );

  const renderTerms = () => {
    const terms = [
      ["01", "Cash-Only Settlement", "All payments are settled 100% in cash upon arrival. No card transactions, wallets, or platform fees."],
      ["02", "No Extra-Money Demands", "Hosts may never demand more than the Locked Agreed Cash Price shown at booking."],
      ["03", "Vehicle & Bay Liability", "Drivers are responsible for parking within marked boundaries and adhering to height clearance limits."],
      ["04", "Cancellation Grace Window", "Free cancellation is guaranteed up to 30 minutes before booking start time."],
    ];
    return (
      <div className="px-5 pb-8 pt-5">
        <Pill tone="blue">Step 3 of 4</Pill>
        <h2 className="parkez-title mt-4 text-[24px] font-bold text-marine">Community Terms</h2>
        <p className="mt-2 text-[14px] text-muted-foreground">Please review our core rules before using ParkEZ.</p>
        <div className="mt-5 grid gap-3">
          {terms.map(([number, title, copy]) => (
            <Card key={number} className="flex gap-3 py-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cobalt/10 text-[12px] font-bold text-cobalt">{number}</span>
              <div><h3 className="text-[14px] font-semibold text-marine">{title}</h3><p className="mt-1 text-[12px] leading-5 text-muted-foreground">{copy}</p></div>
            </Card>
          ))}
        </div>
        <AppButton
          tone={termsAccepted ? "primary" : "secondary"}
          onClick={() => setTermsAccepted((accepted) => !accepted)}
          className="mt-5 w-full justify-start"
          aria-pressed={termsAccepted}
        >
          <span className={cn("grid h-5 w-5 place-items-center rounded-md border", termsAccepted ? "border-primary-foreground bg-primary-foreground text-cobalt" : "border-cobalt bg-card text-transparent")}><Check size={14} /></span>
          I agree to the Cash Terms & Community Rules
        </AppButton>
        <AppButton disabled={!termsAccepted} onClick={() => navigate("roles")} className="mt-3 w-full">Accept & Continue</AppButton>
      </div>
    );
  };

  const renderRoles = () => {
    const options: { role: Role; title: string; description: string; note: string; icon: typeof CarFront }[] = [
      { role: "driver", title: "Driver / Rider", description: "Find & reserve empty driveways, parking spaces, and commercial garage bays across the city.", note: "Free to Join · Pay Cash at Spot", icon: CarFront },
      { role: "homeowner", title: "Homeowner", description: "Turn your empty private driveway or carport into extra income when you are away. 100% direct cash.", note: "100% Free Listing · Zero Commission", icon: Home },
      { role: "commercial", title: "Commercial Parking Lot Owner", description: "List commercial multi-bay facilities, monitor quotas, and accept instant parkers via QR.", note: "Subscription Tier Required", icon: Building2 },
    ];
    return (
      <div className="px-5 pb-8 pt-5">
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-soft-blue"><div className="h-full w-3/4 rounded-full bg-cobalt" /></div>
        <h2 className="parkez-title text-[23px] font-bold text-marine">How will you use ParkEZ?</h2>
        <p className="mt-2 text-[13px] text-muted-foreground">You can switch or add roles anytime from Settings.</p>
        <div className="mt-5 grid gap-3">
          {options.map(({ role: optionRole, title, description, note, icon: Icon }) => (
            <AppButton
              key={optionRole}
              tone="soft"
              aria-pressed={setupRole === optionRole}
              onClick={() => setSetupRole(optionRole)}
              className={cn("h-auto min-h-[112px] w-full justify-start rounded-card border bg-card p-4 text-left shadow-sm", setupRole === optionRole ? "border-cobalt ring-1 ring-cobalt" : "border-line")}
            >
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", setupRole === optionRole ? "bg-cobalt/10 text-cobalt" : "bg-soft-blue text-marine")}><Icon size={20} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-marine">{title}</span>
                <span className="mt-1 block whitespace-normal text-[12px] font-normal leading-4 text-muted-foreground">{description}</span>
                <span className="mt-2 inline-flex rounded-full bg-sage/10 px-2 py-1 text-[10px] font-semibold text-sage">{note}</span>
              </span>
              <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full", setupRole === optionRole ? "bg-cobalt text-primary-foreground" : "border border-line bg-card")}>
                {setupRole === optionRole ? <Check size={15} /> : null}
              </span>
            </AppButton>
          ))}
        </div>
        <AppButton onClick={continueFromRole} className="mt-5 w-full">Continue as {ROLE_NAMES[setupRole]}</AppButton>
      </div>
    );
  };

  const renderSubscription = () => (
    <div className="px-5 pb-8 pt-5">
      <h2 className="parkez-title text-[23px] font-bold text-marine">Commercial Lot Plans</h2>
      <p className="mt-2 text-[13px] leading-5 text-muted-foreground">Choose a tier based on the total number of parking bays you operate.</p>
      <Card className="mt-5 border-cobalt bg-cobalt text-primary-foreground shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-[17px] font-bold">{plan}</p><p className="mt-1 text-[12px] text-primary-foreground/75">Up to 50 dedicated ParkEZ bays</p></div>
          <Pill tone="good" className="bg-primary-foreground/15 text-primary-foreground">Selected</Pill>
        </div>
        <div className="mt-5 flex items-baseline gap-2"><span className="parkez-number text-[28px] font-bold">₹1,999</span><span className="text-[13px] text-primary-foreground/80">/ month</span></div>
        <ul className="mt-4 grid gap-2 text-[13px]">
          <li className="flex items-center gap-2"><Check size={15} /> PIN & QR Gate Verification</li>
          <li className="flex items-center gap-2"><Check size={15} /> Real-Time Empty/Occupied Status</li>
          <li className="flex items-center gap-2"><Check size={15} /> Dedicated ParkEZ quota</li>
        </ul>
      </Card>
      <Card className="mt-3 flex items-start gap-3 py-3">
        <ShieldCheck className="mt-0.5 shrink-0 text-sage" size={18} />
        <p className="text-[12px] leading-5 text-muted-foreground">Your plan choice is saved for this local preview. No payment method or online checkout is collected here.</p>
      </Card>
      <AppButton onClick={() => launchSelectedRole()} className="mt-5 w-full">Continue with {plan}</AppButton>
    </div>
  );

  const renderMap = () => (
    <div className="parkez-map h-full min-h-[300px]" aria-label="Map of available ParkEZ spots in Bengaluru">
      <div className="parkez-map-block left-[7%] top-[12%] h-10 w-[21%]" />
      <div className="parkez-map-block left-[63%] top-[10%] h-12 w-[25%]" />
      <div className="parkez-map-block left-[11%] top-[63%] h-12 w-[23%]" />
      <div className="parkez-map-block left-[67%] top-[61%] h-10 w-[22%]" />
      <span className="absolute left-[8%] top-[48%] text-[10px] font-medium text-marine/55">Koramangala 4th Block</span>
      <span className="absolute right-[8%] top-[44%] text-[10px] font-medium text-marine/55">100ft Road</span>
      {filteredSpots.slice(0, 3).map((spot, index) => {
        const PinIcon = spot.type === "home" ? Home : Building2;
        const status = spot.type === "home"
          ? spot.availability === "empty" ? "Empty" : "Full"
          : `${Math.max(0, (filters.vehicleType === "car" ? spot.carTotal ?? 0 : spot.bikeTotal ?? 0) - (filters.vehicleType === "car" ? spot.carOccupied ?? 0 : spot.bikeOccupied ?? 0))} left`;
        return (
          <div className={`parkez-map-pin parkez-map-pin-${index + 1}`} key={spot.id}>
            <AppButton
              onClick={() => { setSelectedSpotId(spot.id); navigate("details"); }}
              aria-label={`${rateForSpot(spot)} · ${spot.name}`}
              tone={status === "Full" ? "danger" : "primary"}
              className="h-8 min-h-8 whitespace-nowrap rounded-full px-2.5 text-[10px] shadow-md"
            >
              <PinIcon size={12} /> {rateForSpot(spot).replace("/hr", "/h")} · {status}
            </AppButton>
          </div>
        );
      })}
      <div className="absolute bottom-3 left-3 grid h-8 w-8 place-items-center rounded-full border border-line bg-card text-cobalt shadow-sm"><LocateFixed size={16} /></div>
    </div>
  );

  const renderSpotCard = (spot: ParkingSpot) => {
    const freeCount = spot.type === "commercial"
      ? (filters.vehicleType === "car" ? (spot.carTotal ?? 0) - (spot.carOccupied ?? 0) - reservedQuota.car : (spot.bikeTotal ?? 0) - (spot.bikeOccupied ?? 0) - reservedQuota.bike)
      : null;
    const spotIsEmpty = spot.type === "home" ? spot.availability === "empty" : (freeCount ?? 0) > 0;
    const fit = selectedVehicle ? checkVehicleFit(selectedVehicle, spot) : null;
    return (
      <Card key={spot.id} className="p-0">
        <div className="p-4 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <AppButton tone="soft" onClick={() => { setSelectedSpotId(spot.id); navigate("details"); }} className="h-auto min-h-0 justify-start rounded-none bg-transparent p-0 text-left text-[14px] font-semibold leading-5 text-marine shadow-none hover:bg-transparent">
                {spot.name}
              </AppButton>
              <p className="mt-1 text-[12px] text-muted-foreground">{spot.area} · {Math.round(spot.distanceKm * 1000)}m away · ★ {spot.rating.toFixed(2)}</p>
            </div>
            <Pill tone={spotIsEmpty ? "good" : "warning"}>{spot.type === "home" ? spotIsEmpty ? "Empty" : "Occupied" : `${Math.max(0, freeCount ?? 0)} bays left`}</Pill>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Pill tone="blue">{spot.type === "home" ? "Home Parking" : "Commercial Lot"}</Pill>
            <Pill tone={fit?.fits ? "good" : "warning"}>{fit?.fits ? `Fits ${selectedVehicle?.name ?? "vehicle"}` : "Fit check needed"}</Pill>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">{filters.vehicleType === "car" ? <CarFront size={13} /> : <Bike size={13} />}{filters.vehicleType === "car" ? "Car" : "Bike"}</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
          <span className="parkez-number text-[15px] font-bold text-marine">{rateForSpot(spot)} <span className="text-[11px] font-normal text-muted-foreground">cash</span></span>
          <AppButton asChild tone="secondary" className="h-10 min-h-10 px-3 text-[12px]">
            <a href={telHref(spot.phone)} aria-label={`Call ${spot.type === "home" ? "owner" : "lot"} ${spot.phone}`}><Phone size={14} /> Call {spot.type === "home" ? "Owner" : "Lot"}</a>
          </AppButton>
        </div>
      </Card>
    );
  };

  const renderExplore = () => {
    const activeFilters = Number(filters.area !== "All areas") + Number(filters.parkingType !== "all") + filters.amenities.length + Number(coverFilter !== "all") + Number(durationFilter !== "Hour") + Number(filters.emptyNow);
    const resetExploreFilters = () => {
      setSearchQuery("");
      setFilters({ vehicleType: "car", area: "All areas", parkingType: "all", amenities: [], emptyNow: false });
      setCoverFilter("all");
      setDurationFilter("Hour");
      setRadiusKm(2);
    };
    return (
      <div className="parkez-explore pb-28">
        {exploreMode === "map" ? (
          <div className="relative h-[310px]">
            {renderMap()}
            <div className="absolute inset-x-4 top-3 z-10 flex gap-2">
              <label className="parkez-glass flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full px-4 shadow-sm">
                <Search size={17} className="shrink-0 text-muted-foreground" />
                <Input aria-label="Search parking areas" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search Koramangala, Indiranagar..." className="h-full border-0 bg-transparent px-0 text-[13px] shadow-none focus-visible:ring-0" />
              </label>
              <AppButton tone="soft" aria-label="Open filters" onClick={() => setFiltersOpen(true)} className="relative h-12 w-12 shrink-0 rounded-full p-0 parkez-glass text-cobalt">
                <SlidersHorizontal size={18} />{activeFilters > 0 ? <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-terra text-[10px] text-primary-foreground">{activeFilters}</span> : null}
              </AppButton>
            </div>
            <div className="absolute left-4 right-4 top-[68px] z-10 flex gap-1 rounded-full p-1 parkez-glass">
              <AppButton tone={filters.vehicleType === "car" ? "primary" : "soft"} aria-pressed={filters.vehicleType === "car"} onClick={() => setFilters((current) => ({ ...current, vehicleType: "car" }))} className="h-10 min-h-10 flex-1 text-[12px]">
                <CarFront size={15} /> Cars{selectedVehicle?.type === "car" ? ` (Selected: ${selectedVehicle.name})` : ""}
              </AppButton>
              <AppButton tone={filters.vehicleType === "bike" ? "primary" : "soft"} aria-pressed={filters.vehicleType === "bike"} onClick={() => setFilters((current) => ({ ...current, vehicleType: "bike" }))} className="h-10 min-h-10 flex-1 text-[12px]">
                <Bike size={15} /> Bikes
              </AppButton>
            </div>
          </div>
        ) : (
          <div className="bg-canvas px-4 pb-3 pt-3">
            <div className="flex gap-2">
              <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-card px-4 shadow-sm">
                <Search size={17} className="shrink-0 text-muted-foreground" />
                <Input aria-label="Search parking areas" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search Koramangala, Indiranagar..." className="h-full border-0 bg-transparent px-0 text-[13px] shadow-none focus-visible:ring-0" />
              </label>
              <AppButton tone="secondary" aria-label="Open filters" onClick={() => setFiltersOpen(true)} className="h-12 w-12 shrink-0 rounded-full p-0"><SlidersHorizontal size={18} /></AppButton>
            </div>
            <div className="mt-2 flex gap-1 rounded-full bg-soft-blue p-1">
              <AppButton tone={filters.vehicleType === "car" ? "primary" : "soft"} aria-pressed={filters.vehicleType === "car"} onClick={() => setFilters((current) => ({ ...current, vehicleType: "car" }))} className="h-10 min-h-10 flex-1 text-[12px]"><CarFront size={15} />Cars</AppButton>
              <AppButton tone={filters.vehicleType === "bike" ? "primary" : "soft"} aria-pressed={filters.vehicleType === "bike"} onClick={() => setFilters((current) => ({ ...current, vehicleType: "bike" }))} className="h-10 min-h-10 flex-1 text-[12px]"><Bike size={15} />Bikes</AppButton>
            </div>
            <AppButton tone="soft" onClick={() => setExploreMode("map")} className="mt-2 h-9 min-h-9 px-3 text-[11px]"><Map size={14} /> Map view</AppButton>
          </div>
        )}
        <div className={cn("parkez-explore-sheet", exploreMode === "list" && "mt-0 rounded-none")}>
          <div className="parkez-explore-handle" aria-hidden="true" />
          <SectionTitle action={<div className="flex items-center gap-2"><span className="text-[13px] font-medium text-cobalt">({filteredSpots.length})</span><AppButton tone="soft" aria-label={exploreMode === "map" ? "List view" : "Map view"} onClick={() => setExploreMode(exploreMode === "map" ? "list" : "map")} className="h-9 w-9 min-h-9 rounded-full p-0">{exploreMode === "map" ? <List size={15} /> : <Map size={15} />}</AppButton></div>}>Available Spots Nearby</SectionTitle>
          {filteredSpots.length === 0 ? (
            <Card className="py-8 text-center">
              <MapPin className="mx-auto text-muted-foreground" size={24} />
              <h3 className="mt-3 font-semibold text-marine">No spots match these filters</h3>
              <p className="mt-1 text-[12px] text-muted-foreground">Try another area, parking type, or vehicle.</p>
              <AppButton tone="secondary" onClick={resetExploreFilters} className="mx-auto mt-4">Reset filters</AppButton>
            </Card>
          ) : <div className="grid gap-3">{filteredSpots.map(renderSpotCard)}</div>}
        </div>
      </div>
    );
  };

  const renderFilters = () => {
    const resetFilters = () => {
      setFilters({ vehicleType: "car", area: "All areas", parkingType: "all", amenities: [], emptyNow: false });
      setCoverFilter("all");
      setDurationFilter("Hour");
      setRadiusKm(2);
    };
    return (
      <div className="parkez-filter-sheet">
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-line px-4">
          <AppButton tone="soft" aria-label="Close filters" onClick={() => setFiltersOpen(false)} className="h-10 w-10 min-h-10 rounded-full p-0"><ArrowLeft size={18} /></AppButton>
          <div className="text-center"><h2 className="parkez-title text-[17px] font-bold text-marine">Filters</h2><p className="text-[11px] text-muted-foreground">Refine spot availability & amenities</p></div>
          <AppButton tone="soft" onClick={resetFilters} className="h-10 min-h-10 px-2 text-[12px]">Reset</AppButton>
        </div>
        <div className="parkez-filter-content px-4">
          <section className="parkez-filter-section">
            <p className="text-[12px] font-semibold text-muted-foreground">Vehicle type</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["car", "bike"] as const).map((type) => <AppButton key={type} tone={filters.vehicleType === type ? "primary" : "soft"} aria-pressed={filters.vehicleType === type} onClick={() => setFilters((current) => ({ ...current, vehicleType: type }))} className="h-10 min-h-10">{type === "car" ? <CarFront size={15} /> : <Bike size={15} />}{type === "car" ? "Car" : "Bike"}</AppButton>)}
            </div>
          </section>
          <section className="parkez-filter-section">
            <div className="flex items-center justify-between"><p className="text-[12px] font-semibold text-muted-foreground">Location & radius</p><span className="parkez-number text-[12px] font-semibold text-cobalt">{radiusKm} km</span></div>
            <label className="mt-2 flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-3">
              <MapPin size={15} className="shrink-0 text-cobalt" />
              <select aria-label="Area" value={filters.area} onChange={(event) => setFilters((current) => ({ ...current, area: event.target.value }))} className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-marine outline-none">
                {["All areas", "Koramangala", "Indiranagar", "HSR Layout", "MG Road"].map((area) => <option key={area} value={area}>{area === "All areas" ? "Current Location (Koramangala)" : area}</option>)}
              </select>
              <ChevronDown size={15} className="shrink-0 text-muted-foreground" />
            </label>
            <input aria-label="Search radius in kilometers" type="range" min="0.5" max="5" step="0.5" value={radiusKm} onChange={(event) => setRadiusKm(Number(event.target.value))} className="mt-2 h-2 w-full accent-cobalt" />
            <div className="flex justify-between text-[10px] text-muted-foreground"><span>0.5 km</span><span>5 km</span></div>
          </section>
          <section className="parkez-filter-section">
            <p className="text-[12px] font-semibold text-muted-foreground">Parking type</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[{ id: "all", label: "All" }, { id: "home", label: "Home Parking" }, { id: "commercial", label: "Commercial Lot" }].map((option) => (
                <AppButton key={option.id} tone={filters.parkingType === option.id ? "primary" : "soft"} aria-pressed={filters.parkingType === option.id} onClick={() => setFilters((current) => ({ ...current, parkingType: option.id as SpotFilters["parkingType"] }))} className="h-10 min-h-10 px-1 text-[10px]">{option.label}</AppButton>
              ))}
            </div>
          </section>
          <section className="parkez-filter-section flex items-center justify-between py-3">
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-sage" /><p className="text-[12px] font-semibold text-marine">Empty / Available Now Only</p></div>
            <Switch checked={filters.emptyNow} onCheckedChange={(checked) => setFilters((current) => ({ ...current, emptyNow: checked }))} aria-label="Only show empty spots" />
          </section>
          <section className="parkez-filter-section">
            <p className="text-[12px] font-semibold text-muted-foreground">Amenities</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {AMENITY_CHOICES.slice(0, 5).map((amenity) => {
                const active = filters.amenities.includes(amenity);
                return <AppButton key={amenity} tone={active ? "primary" : "secondary"} aria-pressed={active} onClick={() => setFilters((current) => ({ ...current, amenities: active ? current.amenities.filter((item) => item !== amenity) : [...current.amenities, amenity] }))} className="h-9 min-h-9 px-3 text-[10px]">{amenity}</AppButton>;
              })}
            </div>
          </section>
          <section className="parkez-filter-section border-b-0">
            <p className="text-[12px] font-semibold text-muted-foreground">Duration & pricing</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {["Hour", "Day", "Month"].map((duration) => <AppButton key={duration} tone={durationFilter === duration ? "primary" : "soft"} aria-pressed={durationFilter === duration} onClick={() => setDurationFilter(duration)} className="h-9 min-h-9 px-2 text-[11px]">{duration === "Hour" ? "Hourly" : duration === "Day" ? "Daily Flat" : "Monthly Pass"}</AppButton>)}
            </div>
          </section>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-line bg-alabaster px-4 py-3">
          <AppButton tone="secondary" onClick={resetFilters}>Reset All</AppButton>
          <AppButton onClick={() => setFiltersOpen(false)}>Apply Filters ({filteredSpots.length})</AppButton>
        </div>
      </div>
    );
  };

  const renderDetails = () => {
    if (!selectedSpot) return <div className="p-4"><Card>Spot is no longer available.</Card></div>;
    const vehicleFit = selectedVehicle ? checkVehicleFit(selectedVehicle, selectedSpot) : null;
    const heroImage = spotPhoto(selectedSpot);
    const phoneLabel = selectedSpot.type === "home" ? "Host phone" : "Lot phone";
    const freeCount = selectedSpot.type === "commercial"
      ? (filters.vehicleType === "car" ? (selectedSpot.carTotal ?? 0) - (selectedSpot.carOccupied ?? 0) - reservedQuota.car : (selectedSpot.bikeTotal ?? 0) - (selectedSpot.bikeOccupied ?? 0) - reservedQuota.bike)
      : null;
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="relative overflow-hidden rounded-card border border-line bg-card">
          <img src={heroImage} alt={`${selectedSpot.name} parking area`} className="aspect-[16/8] w-full object-cover" />
          <Pill tone={selectedSpot.type === "home" ? selectedSpot.availability === "empty" ? "good" : "warning" : (freeCount ?? 0) > 0 ? "good" : "warning"} className="absolute left-3 top-3">{selectedSpot.type === "home" ? selectedSpot.availability === "empty" ? "Empty Now" : "Occupied" : `${Math.max(0, freeCount ?? 0)} bays left`}</Pill>
          <Pill tone="soft" className="absolute bottom-3 right-3">{selectedSpot.type === "home" ? "1 / 3" : "1 / 4"}</Pill>
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <div><h2 className="parkez-title text-[20px] font-bold leading-6 text-marine">{selectedSpot.name}</h2><p className="mt-1 text-[12px] text-muted-foreground">{selectedSpot.type === "home" ? "Covered Carport" : "Multi-Level Covered Garage"} · {selectedSpot.area}</p></div>
          <Pill tone={selectedSpot.type === "home" ? "blue" : "good"}>{selectedSpot.type === "home" ? "Home" : "Lot"}</Pill>
        </div>
        {selectedVehicle ? (
          <Card className={cn("mt-3 flex items-start gap-3 py-3", vehicleFit?.fits ? "border-sage/30 bg-sage/5" : "border-terra/30 bg-terra/5")}>
            {vehicleFit?.fits ? <CheckCircle2 className="mt-0.5 shrink-0 text-sage" size={19} /> : <CircleAlert className="mt-0.5 shrink-0 text-terra" size={19} />}
            <div className="min-w-0"><p className="text-[13px] font-semibold text-marine">{vehicleFit?.fits ? `Perfect Fit for your ${selectedVehicle.name}` : `Smart Fit Check · ${selectedVehicle.name}`}</p><p className="mt-1 text-[12px] text-muted-foreground">Bay {selectedSpot.maxLengthM.toFixed(1)}m × {selectedSpot.maxWidthM.toFixed(1)}m · Height {selectedSpot.maxHeightM.toFixed(1)}m clearance. Vehicle {selectedVehicle.lengthM.toFixed(1)}m × {selectedVehicle.widthM.toFixed(1)}m × {selectedVehicle.heightM.toFixed(1)}m.</p>{!vehicleFit?.fits ? <p className="mt-1 text-[12px] font-semibold text-terra">{vehicleFit?.reason}</p> : null}</div>
          </Card>
        ) : (
          <Card className="mt-3 flex items-center justify-between gap-3 py-3"><div><p className="font-semibold text-marine">Add a vehicle to check fit</p><p className="text-[12px] text-muted-foreground">Cars and bikes are saved in My Vehicles.</p></div><AppButton onClick={() => navigate("vehicle-form")} className="h-10 min-h-10 px-3 text-[12px]">Quick add</AppButton></Card>
        )}
        <Card className="mt-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-cobalt/10 text-cobalt"><UserRound size={20} /></span>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-1.5"><p className="font-semibold text-marine">{selectedSpot.host}</p>{selectedSpot.verified ? <BadgeCheck size={15} className="text-sage" /> : null}</div><p className="text-[12px] text-muted-foreground">{selectedSpot.type === "home" ? "Verified Resident" : "Verified Commercial Lot"} · ★ {selectedSpot.rating.toFixed(2)} ({selectedSpot.reviews} reviews)</p></div>
            <AppButton tone="soft" onClick={() => navigate("public-profile")} className="h-9 min-h-9 px-3 text-[11px]">Profile</AppButton>
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <p className="text-[11px] uppercase text-muted-foreground">{phoneLabel}</p>
            <div className="mt-1 flex items-center justify-between gap-2"><p className="parkez-number text-[16px] font-semibold text-marine">{selectedSpot.phone}</p><AppButton asChild tone="secondary" className="h-10 min-h-10 px-3 text-[12px]"><a href={telHref(selectedSpot.phone)}><Phone size={14} /> Call {selectedSpot.type === "home" ? "Host" : "Lot"}</a></AppButton></div>
          </div>
        </Card>
        <SectionTitle>Amenities</SectionTitle>
        <div className="grid grid-cols-2 gap-2">{selectedSpot.amenities.map((amenity) => <Pill key={amenity} tone="soft" className="min-h-10 justify-start rounded-2xl border border-line bg-card px-3 text-[12px]"><Check size={13} className="text-cobalt" />{amenity}</Pill>)}</div>
        <SectionTitle action={<span className="text-[12px] font-medium text-cobalt">Cash only</span>}>Cash price</SectionTitle>
        <Card className="divide-y divide-line p-0">
          {[
            ["Hourly", formatMoney(filters.vehicleType === "car" ? selectedSpot.carRate : selectedSpot.bikeRate)],
            ["Daily Flat", formatMoney(filters.vehicleType === "car" ? selectedSpot.dailyCarRate : Math.round(selectedSpot.dailyCarRate * 0.4))],
            ["Monthly", formatMoney(filters.vehicleType === "car" ? selectedSpot.monthlyCarRate : Math.round(selectedSpot.monthlyCarRate * 0.35))],
          ].map(([label, amount]) => <div key={label} className="flex items-center justify-between px-4 py-3 text-[13px]"><span className="text-marine">{label}</span><span className="parkez-number font-semibold text-marine">{amount}</span></div>)}
        </Card>
        <SectionTitle>Rules</SectionTitle>
        <Card className="grid gap-3 py-3">{selectedSpot.rules.map((rule) => <p key={rule} className="flex items-start gap-2 text-[12px] text-marine"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-terra" />{rule}</p>)}</Card>
      </div>
    );
  };

  const renderPublicProfile = () => {
    if (!selectedSpot) return <div className="p-4"><Card>Profile unavailable.</Card></div>;
    const profileReviews = selectedSpot.type === "commercial"
      ? [{ name: "Arjun K.", note: "Clear 2.4m clearance, well lit, guard immediately guided me to the designated ParkEZ bays.", date: "Yesterday", score: 5 }, { name: "Sneha M.", note: "Dedicated clean bike slots near the exit gate. Effortless cash payment.", date: "Nov 28, 2026", score: 5 }]
      : [{ name: "Rahul S.", note: "Accurate driveway dimensions, host was waiting at the gate, smooth cash exchange.", date: "2 days ago", score: 5 }, { name: "Ananya T.", note: "Super safe neighborhood, EV charger worked flawlessly.", date: "Nov 28, 2026", score: 5 }];
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="overflow-hidden rounded-card border border-line bg-card"><img src={spotPhoto(selectedSpot)} alt={`${selectedSpot.name} profile`} className="aspect-[16/8] w-full object-cover" /></div>
        <Card className="mt-3">
          <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-cobalt/10 text-cobalt"><UserRound size={22} /></span><div className="min-w-0 flex-1"><h2 className="text-[17px] font-bold text-marine">{selectedSpot.host}</h2><Pill tone="good" className="mt-1"><BadgeCheck size={13} />{selectedSpot.type === "home" ? "Verified Resident & Property Owner" : "Verified Commercial Lot"}</Pill></div></div>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3"><span className="parkez-number font-semibold text-marine">{selectedSpot.phone}</span><AppButton asChild className="h-10 min-h-10 px-3 text-[12px]"><a href={telHref(selectedSpot.phone)}><Phone size={14} /> Call {selectedSpot.type === "home" ? "Host" : "Parking Lot"}</a></AppButton></div>
        </Card>
        <div className="mt-3 flex flex-wrap gap-2"><Pill tone="good">Replies in 5m</Pill><Pill tone="soft">100% Reliability</Pill><Pill tone="blue">★ {selectedSpot.rating.toFixed(2)} ({selectedSpot.reviews} reviews)</Pill></div>
        <Card className="mt-3"><p className="text-[13px] leading-5 text-marine">{selectedSpot.type === "home" ? "Resident in Koramangala 4th Block since 2012. Wide covered driveway with EV charging. Welcoming responsible drivers who park neatly." : "A well-lit covered commercial deck near Indiranagar Metro with dedicated ParkEZ bays, CCTV, security staff, and fast EV charging."}</p></Card>
        <SectionTitle action={<span className="text-[13px] font-bold text-cobalt">★ {selectedSpot.rating.toFixed(1)}</span>}>{selectedSpot.type === "home" ? "Ratings as Host" : "Driver Reviews"}</SectionTitle>
        {selectedSpot.type === "home" ? <div className="mb-3 grid grid-cols-2 gap-2"><AppButton tone="primary" className="h-10 min-h-10 text-[11px]">Ratings Taken ({selectedSpot.reviews})</AppButton><AppButton tone="soft" className="h-10 min-h-10 text-[11px]">Ratings Given (44)</AppButton></div> : <p className="mb-3 text-[11px] text-muted-foreground">Facility reviews only · one-way user reviews</p>}
        <div className="grid gap-3">{profileReviews.map((review) => <Card key={review.name} className="py-3"><div className="flex items-center justify-between"><div><p className="font-semibold text-marine">{review.name}</p><p className="text-[11px] text-muted-foreground">{review.date}</p></div><Pill tone="good">{review.score.toFixed(1)} ★</Pill></div><p className="mt-3 text-[12px] leading-5 text-marine">{review.note}</p></Card>)}</div>
        <Card className="mt-3"><p className="text-[13px] font-semibold text-marine">{selectedSpot.name}</p><p className="mt-1 text-[12px] text-muted-foreground">{selectedSpot.type === "home" ? "1 bay" : `${selectedSpot.carTotal ?? 0} car bays · ${selectedSpot.bikeTotal ?? 0} bike slots`}</p><p className="mt-2 parkez-number text-[12px] font-semibold text-cobalt">{formatMoney(selectedSpot.carRate)}/hr Car · {formatMoney(selectedSpot.bikeRate)}/hr Bike</p></Card>
      </div>
    );
  };

  const renderBookingSummary = () => {
    if (!selectedSpot) return <div className="p-4"><Card>Spot unavailable.</Card></div>;
    const fit = selectedVehicle ? checkVehicleFit(selectedVehicle, selectedSpot) : null;
    const rate = selectedVehicle?.type === "bike" ? selectedSpot.bikeRate : selectedSpot.carRate;
    const total = calculateCashTotal(rate, durationMinutes);
    return (
      <div className="px-4 pb-28 pt-3">
        <Card className="py-3">
          <Pill tone={selectedSpot.type === "home" ? "blue" : "good"}>{selectedSpot.type === "home" ? "Home Parking" : "Commercial Lot"}</Pill>
          <h2 className="mt-2 text-[17px] font-bold leading-5 text-marine">{selectedSpot.name}</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">{selectedSpot.area} · {selectedSpot.address}</p>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3"><div><p className="text-[12px] font-semibold text-marine">{selectedSpot.host}</p><p className="parkez-number text-[11px] text-muted-foreground">{selectedSpot.phone}</p></div><AppButton asChild tone="secondary" className="h-10 min-h-10 px-3 text-[12px]"><a href={telHref(selectedSpot.phone)}><Phone size={14} /> Call</a></AppButton></div>
        </Card>
        <Card className="mt-3 py-3">
          <div className="flex items-center justify-between gap-2"><div><p className="text-[14px] font-semibold text-marine">Vehicle</p><p className="text-[12px] text-muted-foreground">{selectedVehicle ? `${selectedVehicle.name} · ${selectedVehicle.category}` : "No registered vehicle"}</p></div><label className="flex items-center gap-1 text-[12px] font-semibold text-cobalt">Change<ChevronDown size={14} /><select aria-label="Select booking vehicle" value={selectedVehicle?.id ?? ""} onChange={(event) => setSelectedVehicleId(event.target.value)} className="absolute h-px w-px opacity-0">{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name}</option>)}</select></label></div>
          {vehicles.length === 0 ? <AppButton tone="secondary" onClick={() => navigate("vehicle-form")} className="mt-3 w-full">Add a Vehicle</AppButton> : null}
          {fit && !fit.fits ? <Pill tone="warning" className="mt-3"><CircleAlert size={13} />{fit.reason}</Pill> : null}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3">
            <label className="text-[11px] font-medium text-muted-foreground">Arrival<Input aria-label="Arrival time" value="Today, 02:15 PM" readOnly className="mt-1 h-10 rounded-xl bg-soft-blue text-[12px] text-marine" /></label>
            <label className="text-[11px] font-medium text-muted-foreground">Departure<select aria-label="Booking duration" value={durationMinutes} onChange={(event) => setDurationMinutes(Number(event.target.value))} className="mt-1 h-10 w-full rounded-xl border border-line bg-soft-blue px-3 text-[12px] text-marine outline-none"><option value={60}>1 hour · 03:15 PM</option><option value={120}>2 hours · 04:15 PM</option><option value={180}>3 hours · 05:15 PM</option><option value={240}>4 hours · 06:15 PM</option></select></label>
          </div>
          <p className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[12px] text-muted-foreground"><span>Duration</span><span className="parkez-number font-semibold text-marine">{formatDuration(durationMinutes)} total</span></p>
        </Card>
        <Card className="mt-3 border-cobalt/30 bg-cobalt/5">
          <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-cobalt/10 text-cobalt"><ShieldCheck size={17} /></span><h3 className="text-[14px] font-semibold text-marine">Locked Agreed Cash Price</h3></div>
          <div className="mt-3 space-y-2 border-b border-line pb-3 text-[12px]">
            <p className="flex justify-between gap-2"><span className="text-muted-foreground">Base Parking Fee ({formatDuration(durationMinutes)} × {formatMoney(rate)}/hr)</span><span className="parkez-number font-semibold text-marine">{formatMoney(total.baseAmount)}.00</span></p>
            <p className="flex justify-between gap-2"><span className="text-muted-foreground">Platform Convenience Fee</span><span className="parkez-number font-semibold text-sage">₹0.00 (Free)</span></p>
          </div>
          <p className="mt-3 flex items-center justify-between"><span className="text-[13px] font-semibold text-marine">Total Agreed Cash</span><span className="parkez-number text-[20px] font-bold text-cobalt">{formatMoney(total.totalAmount)}.00</span></p>
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">100% Cash Settlement. Pay {formatMoney(total.totalAmount)} directly to {selectedSpot.host} upon arrival. No online surcharge.</p>
        </Card>
        <Card className="mt-3 flex items-start gap-2 py-3"><Clock3 className="mt-0.5 shrink-0 text-sage" size={16} /><p className="text-[12px] text-marine">Free cancellation within <strong>10 minutes</strong> of booking confirmation.</p></Card>
      </div>
    );
  };

  const renderPending = () => {
    if (!activeBooking || !activeSpot || !activeVehicle) return <div className="p-4"><Card>No booking request is active.</Card></div>;
    return (
      <div className="px-4 pb-8 pt-4">
        <div className="text-center"><Pill tone="blue"><Timer size={14} /> 15m window</Pill><h2 className="parkez-title mt-3 text-[20px] font-bold text-marine">Live Request Awaiting Host</h2><p className="mt-1 text-[13px] text-muted-foreground">The homeowner has 15 minutes to accept.</p></div>
        <Card className="mt-4">
          <div className="flex items-center justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-semibold text-marine">{activeSpot.name}</h3><p className="text-[12px] text-muted-foreground">{activeSpot.area}</p></div><Pill tone="warning" className="parkez-number">{formatShortTime(activeBooking.requestSecondsLeft)}</Pill></div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[12px]"><span className="text-muted-foreground">Cash on Arrival</span><strong className="parkez-number text-marine">{formatMoney(calculateCashTotal(activeVehicle.type === "car" ? activeSpot.carRate : activeSpot.bikeRate, activeBooking.durationMinutes).totalAmount)} total</strong></div>
          <div className="mt-3 flex items-center justify-between text-[12px]"><span className="text-muted-foreground">{activeVehicle.name} · {activeVehicle.category}</span><span className="text-marine">{activeBooking.createdAt}</span></div>
        </Card>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <AppButton tone="secondary" onClick={() => { setSelectedSpotId(activeSpot.id); navigate("details"); }}>View Listing</AppButton>
          <AppButton tone="danger" onClick={() => cancelBooking(activeBooking.id)}>Cancel Request</AppButton>
        </div>
        <Card className="mt-3 flex items-start gap-2 py-3"><ShieldCheck className="mt-0.5 shrink-0 text-sage" size={16} /><p className="text-[12px] leading-5 text-muted-foreground">Free cancel · 0 penalty. If the host does not respond before the timer ends, this request auto-expires.</p></Card>
      </div>
    );
  };

  const renderSession = () => {
    if (!activeBooking || !activeSpot || !activeVehicle) return <div className="p-4"><Card>No active parking session.</Card></div>;
    const elapsedMinutes = Math.floor(activeBooking.elapsedSeconds / 60);
    const remainingSeconds = activeBooking.durationMinutes * 60 - activeBooking.elapsedSeconds;
    const overstayMinutes = Math.max(0, elapsedMinutes - activeBooking.durationMinutes);
    const cash = calculateCashTotal(activeVehicle.type === "car" ? activeSpot.carRate : activeSpot.bikeRate, activeBooking.durationMinutes, overstayMinutes);
    const isHost = role === "homeowner" && activeSpot.type === "home";
    const warningActive = activeBooking.checkedIn && remainingSeconds <= 15 * 60 && remainingSeconds > 0;
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="flex items-center justify-between gap-2"><Pill tone={activeBooking.checkedIn ? "good" : "blue"}><span className="h-1.5 w-1.5 rounded-full bg-sage" />{activeBooking.checkedIn ? "Parked · Bay #01" : activeSpot.type === "commercial" ? "Instant booking confirmed" : "Home request accepted"}</Pill><Pill tone="soft">{activeSpot.type === "home" ? "Home Parking" : "Commercial Lot"}</Pill></div>
        <Card className="mt-3 border-cobalt/20 bg-cobalt text-primary-foreground">
          <p className="text-[10px] font-semibold uppercase text-primary-foreground/70">{activeBooking.checkedIn ? "Elapsed time" : "Check-in window"}</p>
          <p className="parkez-number mt-2 text-[30px] font-bold leading-none">{activeBooking.checkedIn ? formatClock(activeBooking.elapsedSeconds) : isHost ? formatShortTime(activeBooking.arrivalGraceSeconds) : "Ready"}</p>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-primary-foreground/20 pt-3 text-[12px]">
            <span className="text-primary-foreground/75">Scheduled departure</span>
            <span className="parkez-number font-semibold">{formatDuration(activeBooking.durationMinutes)} {activeBooking.checkedIn ? `· ${remainingSeconds > 0 ? `${Math.floor(remainingSeconds / 60)}m left` : `${overstayMinutes}m overstay`}` : "· Today, 04:15 PM"}</span>
          </div>
          {warningActive ? <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-primary-foreground/10 p-2"><Pill tone="warning" className="bg-primary-foreground text-terra"><CircleAlert size={13} />15-min warning active</Pill><AppButton tone="secondary" onClick={requestExtension} className="h-9 min-h-9 border-primary-foreground/50 bg-transparent px-3 text-[11px] text-primary-foreground hover:bg-primary-foreground/10">Request Extension</AppButton></div> : null}
          {activeBooking.extensionMinutes > 0 ? <p className="mt-2 text-[11px] text-primary-foreground/80">Extension confirmed · +{activeBooking.extensionMinutes} minutes</p> : null}
        </Card>
        {!activeBooking.checkedIn ? (
          <Card className="mt-3">
            <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-soft-blue text-cobalt"><QrCode size={24} /></span><div className="flex-1"><h3 className="font-semibold text-marine">Scan Check-In QR</h3><p className="text-[12px] text-muted-foreground">Or confirm with your 4-digit PIN.</p></div><AppButton tone="soft" aria-label={scannerOpen ? "Close QR scanner" : "Open QR scanner"} onClick={() => setScannerOpen((open) => !open)} className="h-10 w-10 min-h-10 rounded-full p-0"><QrCode size={18} /></AppButton></div>
            {scannerOpen ? <div className="mt-3 rounded-2xl border border-dashed border-cobalt bg-soft-blue p-4 text-center"><div className="mx-auto grid h-24 w-24 grid-cols-7 gap-1 rounded-xl bg-card p-2">{Array.from({ length: 49 }, (_, index) => <span key={index} className={cn("rounded-[2px]", index % 4 === 0 || index % 7 === 0 || [0, 1, 2, 7, 9, 14, 28, 35, 40, 41, 42, 48].includes(index) ? "bg-marine" : "bg-soft-blue")} />)}</div><p className="mt-2 text-[11px] text-muted-foreground">ParkEZ QR scanner is ready</p></div> : null}
            <div className="mt-4 flex gap-2"><AppButton onClick={checkIn} className="flex-1"><ScanLine size={16} /> Simulate QR Check-In</AppButton></div>
            <div className="mt-4 border-t border-line pt-3"><p className="text-[12px] font-medium text-marine">4-digit PIN</p><div className="mt-2 flex gap-2"><Input aria-label="Check-in PIN" inputMode="numeric" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} className="h-12 rounded-2xl bg-soft-blue text-center text-[20px] font-semibold tracking-[0.2em]" /><AppButton tone="secondary" disabled={pin.length !== 4} onClick={checkIn} className="h-12 min-h-12">Confirm PIN</AppButton></div></div>
          </Card>
        ) : (
          <>
            {isHost && !activeBooking.checkedIn ? <Card className="mt-3 py-3"><p className="font-semibold text-marine">Arrival Grace</p><p className="parkez-number mt-1 text-[22px] font-bold text-cobalt">{formatShortTime(activeBooking.arrivalGraceSeconds)} <span className="text-[12px] font-medium text-muted-foreground">remaining of 20m</span></p><AppButton tone="soft" onClick={simulateArrivalGrace} className="mt-3 w-full">Simulate +20m grace</AppButton>{activeBooking.arrivalGraceSeconds === 0 ? <AppButton tone="danger" onClick={noShow} className="mt-2 w-full">Release Spot / Mark No-Show</AppButton> : null}</Card> : null}
            <Card className="mt-3 divide-y divide-line p-0">
              <div className="flex items-center justify-between px-4 py-3 text-[12px]"><span className="text-muted-foreground">Base rate</span><strong className="parkez-number text-marine">{formatMoney(cash.baseAmount)}.00 <span className="text-sage">(Settled)</span></strong></div>
              <div className="flex items-center justify-between px-4 py-3 text-[12px]"><span className="text-muted-foreground">Current overstay fee</span><strong className={cn("parkez-number", overstayMinutes > 0 ? "text-terra" : "text-marine")}>{overstayMinutes > 0 ? formatMoney(cash.overstayAmount) : "Grace active · ₹0.00"}</strong></div>
              <div className="flex items-center justify-between px-4 py-3 text-[12px]"><span className="font-semibold text-marine">Locked cash total</span><strong className="parkez-number text-[16px] font-bold text-cobalt">{formatMoney(cash.totalAmount)}</strong></div>
            </Card>
            <Card className="mt-3 py-3">
              <div className="flex items-center justify-between gap-3"><div><p className="text-[12px] font-semibold text-marine">Simulate Time</p><p className="text-[11px] text-muted-foreground">15-minute alert and overstay state</p></div><Timer size={18} className="text-cobalt" /></div>
              <div className="mt-3 grid grid-cols-2 gap-2"><AppButton tone="soft" onClick={() => simulateSession("alert")} className="h-10 min-h-10 text-[11px]">+15m · Alert</AppButton><AppButton tone="soft" onClick={() => simulateSession("overstay")} className="h-10 min-h-10 text-[11px]">+30m · Overstay</AppButton></div>
            </Card>
          </>
        )}
        <Card className="mt-3 py-3">
          <div className="grid grid-cols-2 gap-2">
            <AppButton asChild tone="secondary" className="h-10 min-h-10 px-2 text-[11px]"><a href={telHref(activeSpot.phone)}><Phone size={14} /> Call {activeSpot.type === "home" ? "Owner" : "Lot"}</a></AppButton>
            {activeSpot.type === "home" && role !== "commercial" ? <AppButton tone="soft" onClick={() => navigate("chat-thread")} className="h-10 min-h-10 px-2 text-[11px]"><MessageCircle size={14} /> Chat with Host</AppButton> : <span className="flex items-center justify-center text-[11px] text-muted-foreground">Commercial gate · QR only</span>}
          </div>
        </Card>
      </div>
    );
  };

  const renderBookings = () => {
    const activeRows = bookings.filter((booking) => ["pending", "confirmed", "active"].includes(booking.status));
    const previousRows = [...bookings.filter((booking) => ["completed", "cancelled", "declined", "expired", "no-show"].includes(booking.status)), ...INITIAL_DRIVER_RECORDS.map((record) => ({ record }))];
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="grid grid-cols-2 rounded-full bg-soft-blue p-1">
          <AppButton tone={bookingListMode === "active" ? "primary" : "soft"} onClick={() => setBookingListMode("active")} className="h-10 min-h-10 text-[12px]">Active Parks ({activeRows.length})</AppButton>
          <AppButton tone={bookingListMode === "previous" ? "primary" : "soft"} onClick={() => setBookingListMode("previous")} className="h-10 min-h-10 text-[12px]">Previous ({previousRows.length})</AppButton>
        </div>
        {bookingListMode === "active" ? activeRows.length === 0 ? (
          <Card className="mt-4 py-8 text-center"><CalendarDays className="mx-auto text-muted-foreground" size={24} /><h3 className="mt-3 font-semibold text-marine">No active parks</h3><p className="mt-1 text-[12px] text-muted-foreground">Your current requests and parking sessions will appear here.</p><AppButton onClick={() => resetToScreen("explore")} className="mx-auto mt-4">Explore spots</AppButton></Card>
        ) : <div className="mt-3 grid gap-3">{activeRows.map((booking) => {
          const spot = spots.find((item) => item.id === booking.spotId);
          const vehicle = vehicles.find((item) => item.id === booking.vehicleId);
          if (!spot || !vehicle) return null;
          return <Card key={booking.id} className="border-cobalt/40">
            <Pill tone={booking.status === "pending" ? "warning" : booking.checkedIn ? "good" : "blue"}>{booking.status === "pending" ? "Pending Request" : booking.checkedIn ? "Active Session" : "Confirmed"}</Pill>
            <h3 className="mt-2 font-semibold text-marine">{spot.name}</h3><p className="text-[12px] text-muted-foreground">{vehicle.name} · {vehicle.plate}</p>
            <div className="mt-3 flex items-end justify-between"><div><p className="parkez-number text-[22px] font-bold text-marine">{booking.status === "pending" ? formatShortTime(booking.requestSecondsLeft) : formatClock(booking.elapsedSeconds)}</p><p className="text-[11px] text-muted-foreground">{booking.status === "pending" ? "request window" : "elapsed"}</p></div><p className="parkez-number font-semibold text-cobalt">{formatMoney(calculateCashTotal(vehicle.type === "car" ? spot.carRate : spot.bikeRate, booking.durationMinutes).totalAmount)} cash</p></div>
            <AppButton onClick={() => { setActiveBookingId(booking.id); resetToScreen(booking.status === "pending" ? "pending" : "session"); }} className="mt-3 w-full">{booking.status === "pending" ? "View Request" : "View Active Ticket & QR"}</AppButton>
          </Card>;
        })}</div> : (
          <div className="mt-3 grid gap-3">{previousRows.map((row, index) => {
            if ("record" in row) {
              const record = row.record;
              return <Card key={record.id} className="py-3"><div className="flex items-center justify-between"><div><p className="font-semibold text-marine">{record.place}</p><p className="text-[12px] text-muted-foreground">{record.time} · {record.vehicle}</p></div><Pill tone={record.state === "cancelled" ? "soft" : "good"}>{record.state === "cancelled" ? "Cancelled" : "Completed"}</Pill></div><p className="mt-2 parkez-number text-[13px] font-semibold text-marine">{record.state === "cancelled" ? "Cancelled within grace (₹0)" : `${formatMoney(record.amount)} Cash Paid`}</p></Card>;
            }
            const spot = spots.find((item) => item.id === row.spotId);
            const vehicle = vehicles.find((item) => item.id === row.vehicleId);
            return <Card key={row.id ?? index} className="py-3"><div className="flex items-center justify-between"><div><p className="font-semibold text-marine">{spot?.name ?? "ParkEZ stay"}</p><p className="text-[12px] text-muted-foreground">{row.createdAt} · {vehicle?.name ?? "Vehicle"}</p></div><Pill tone={row.status === "completed" ? "good" : "soft"}>{row.status === "completed" ? "Completed" : row.status}</Pill></div><p className="mt-2 parkez-number text-[13px] font-semibold text-marine">{row.status === "completed" ? "Cash Paid" : "Cancelled within grace (₹0)"}</p></Card>;
          })}</div>
        )}
      </div>
    );
  };

  const renderVehicles = () => {
    const visibleVehicles = vehicles.filter((vehicle) => vehicleFilter === "all" || vehicle.type === vehicleFilter);
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="grid grid-cols-[1fr_auto] items-center gap-2">
          <div className="grid grid-cols-3 rounded-full bg-soft-blue p-1">
            {(["all", "car", "bike"] as const).map((filter) => <AppButton key={filter} tone={vehicleFilter === filter ? "primary" : "soft"} onClick={() => setVehicleFilter(filter)} className="h-9 min-h-9 px-2 text-[11px]">{filter === "all" ? `All (${vehicles.length})` : filter === "car" ? `Cars (${vehicles.filter((item) => item.type === "car").length})` : `Bikes (${vehicles.filter((item) => item.type === "bike").length})`}</AppButton>)}
          </div>
          <AppButton tone="secondary" onClick={() => navigate("vehicle-form")} className="h-10 min-h-10 px-3 text-[12px]"><Plus size={15} /> Add</AppButton>
        </div>
        {selectedVehicle ? <Card className="mt-3 bg-cobalt/5 py-3"><p className="text-[12px] text-marine">Default for spot sizing: <strong>{selectedVehicle.name} ({selectedVehicle.category})</strong> · Auto-filtered</p></Card> : null}
        <div className="mt-3 grid gap-3">
          {visibleVehicles.length ? visibleVehicles.map((vehicle) => <Card key={vehicle.id} className={cn("overflow-hidden p-0", selectedVehicleId === vehicle.id && "border-cobalt")}>
            {vehicle.type === "car" ? <img src={vehicle.id === "bmw-330i" ? coveredCarport : welcomeSedan} alt={`${vehicle.name} vehicle`} className="aspect-[16/7] w-full object-cover" /> : <div className="grid aspect-[16/7] place-items-center bg-soft-blue text-cobalt"><Bike size={48} /></div>}
            <div className="p-4 pt-3"><div className="flex items-start justify-between"><div><h3 className="font-semibold text-marine">{vehicle.name}</h3><p className="text-[12px] text-muted-foreground">{vehicle.category} · {vehicle.color}</p></div><Pill tone={selectedVehicleId === vehicle.id ? "good" : "soft"}>{selectedVehicleId === vehicle.id ? "Active for booking" : "Standby"}</Pill></div>
              <div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-xl bg-soft-blue p-2"><p className="text-[10px] text-muted-foreground">Plate</p><p className="parkez-number text-[12px] font-semibold text-marine">{vehicle.plate}</p></div><div className="rounded-xl bg-soft-blue p-2"><p className="text-[10px] text-muted-foreground">L × W</p><p className="parkez-number text-[12px] font-semibold text-marine">{vehicle.lengthM.toFixed(1)}m × {vehicle.widthM.toFixed(1)}m</p></div></div>
              <AppButton tone={selectedVehicleId === vehicle.id ? "primary" : "secondary"} onClick={() => setSelectedVehicleId(vehicle.id)} className="mt-3 w-full">{selectedVehicleId === vehicle.id ? "Selected for Booking" : "Set Default"}</AppButton>
            </div>
          </Card>) : <Card className="py-8 text-center"><CarFront className="mx-auto text-muted-foreground" size={24} /><h3 className="mt-3 font-semibold text-marine">No vehicles saved</h3><p className="mt-1 text-[12px] text-muted-foreground">Add a car or bike to check parking fit.</p><AppButton onClick={() => navigate("vehicle-form")} className="mx-auto mt-4">Add a Vehicle</AppButton></Card>}
        </div>
        <p className="mt-4 text-center text-[11px] text-muted-foreground">Active vehicle dimensions automatically filter out tight driveway bays.</p>
      </div>
    );
  };

  const renderVehicleForm = () => (
    <div className="px-4 pb-8 pt-4">
      <p className="text-[13px] text-muted-foreground">Enter details for accurate bay matching.</p>
      <div className="mt-4 grid grid-cols-2 rounded-full bg-soft-blue p-1">
        {(["car", "bike"] as const).map((type) => <AppButton key={type} tone={vehicleTypeDraft === type ? "primary" : "soft"} onClick={() => setVehicleTypeDraft(type)} className="h-10 min-h-10">{type === "car" ? <CarFront size={16} /> : <Bike size={16} />}{type === "car" ? "Car" : "Two-Wheeler / Bike"}</AppButton>)}
      </div>
      <Card className="mt-4 grid gap-3">
        <label className="text-[12px] font-medium text-marine">Make & Model<Input aria-label="Make and model" value={vehicleNameDraft} onChange={(event) => setVehicleNameDraft(event.target.value)} placeholder={vehicleTypeDraft === "car" ? "BMW 330i M Sport" : "Ducati Scrambler"} className="mt-1 h-12 rounded-2xl bg-card" /></label>
        <label className="text-[12px] font-medium text-marine">License Plate Number<Input aria-label="License plate number" value={vehiclePlateDraft} onChange={(event) => setVehiclePlateDraft(event.target.value.toUpperCase())} placeholder="KA-01-MJ-4421" className="mt-1 h-12 rounded-2xl bg-card" /></label>
        <div><p className="text-[12px] font-medium text-marine">Vehicle dimensions</p><p className="mt-1 text-[12px] text-muted-foreground">{vehicleTypeDraft === "car" ? "4.7m × 1.8m × 1.4m · Sedan" : "2.1m × 0.9m × 1.2m · Standard"}</p></div>
      </Card>
      <AppButton onClick={() => {
        const vehicle: Vehicle = {
          id: `vehicle-${Date.now()}`,
          name: vehicleNameDraft.trim() || (vehicleTypeDraft === "car" ? "BMW 330i" : "Ducati Scrambler"),
          type: vehicleTypeDraft,
          category: vehicleTypeDraft === "car" ? "Sedan" : "Standard",
          plate: vehiclePlateDraft.trim() || "KA-01-XX-0000",
          color: vehicleTypeDraft === "car" ? "Mineral Grey" : "Deep Black",
          lengthM: vehicleTypeDraft === "car" ? 4.7 : 2.1,
          widthM: vehicleTypeDraft === "car" ? 1.8 : 0.9,
          heightM: vehicleTypeDraft === "car" ? 1.4 : 1.2,
          primary: vehicles.length === 0,
        };
        setVehicles((current) => [...current, vehicle]);
        setSelectedVehicleId(vehicle.id);
        setVehicleNameDraft("");
        setVehiclePlateDraft("");
        announce("Vehicle saved.");
        replaceScreen(screenStack.includes("booking-summary") || screenStack.includes("details") ? "booking-summary" : "vehicles");
      }} className="mt-5 w-full">Save Vehicle</AppButton>
      <AppButton tone="soft" onClick={goBack} className="mt-2 w-full">Cancel</AppButton>
    </div>
  );

  const renderHomeDashboard = () => {
    const homeSpot = spots.find((spot) => spot.id === HOME_SPOT_ID) ?? null;
    const activeRequest = pendingRequests[0] ?? null;
    const requestVehicle = activeRequest ? vehicles.find((vehicle) => vehicle.id === activeRequest.vehicleId) : null;
    return (
      <div className="px-4 pb-28 pt-3">
        <Card className="py-3">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-cobalt/10 text-cobalt"><UserRound size={19} /></span><div className="min-w-0 flex-1"><p className="font-semibold text-marine">Rajesh K.</p><p className="text-[12px] text-muted-foreground">Verified Homeowner · Replies in 5 min</p></div><Pill tone="good"><BadgeCheck size={13} /> Verified</Pill></div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3"><div><p className="text-[11px] uppercase text-muted-foreground">Driveway status</p><p className="font-semibold text-marine">{homeSpot?.availability === "empty" ? "Accepting" : "Paused"}</p></div><div className="flex rounded-full bg-soft-blue p-1"><AppButton tone={homeSpot?.availability === "empty" ? "primary" : "soft"} onClick={() => homeSpot && updateSpot(homeSpot.id, (spot) => ({ ...spot, availability: "empty" }))} className="h-10 min-h-10 px-3 text-[11px]"><span className="h-2 w-2 rounded-full bg-sage" /> Empty</AppButton><AppButton tone={homeSpot?.availability === "occupied" ? "primary" : "soft"} onClick={() => homeSpot && updateSpot(homeSpot.id, (spot) => ({ ...spot, availability: "occupied" }))} className="h-10 min-h-10 px-3 text-[11px]"><span className="h-2 w-2 rounded-full bg-terra" /> Occupied</AppButton></div></div>
          <p className="mt-2 text-[11px] text-muted-foreground">Auto-pauses when a guest checks in or when manually toggled to Occupied.</p>
        </Card>
        {activeRequest ? (
          <Card className="mt-3 border-terra/30 bg-terra/5">
            <div className="flex items-start justify-between gap-2"><div><p className="text-[13px] font-semibold text-marine">1 Incoming Request Awaiting Acceptance</p><p className="mt-1 text-[12px] text-muted-foreground">Alex C. · {requestVehicle?.name ?? "BMW 330i"}</p></div><Pill tone="warning" className="parkez-number">{formatShortTime(activeRequest.requestSecondsLeft)}</Pill></div>
            <p className="mt-3 text-[12px] text-marine">Cash on arrival · {formatMoney(calculateCashTotal(homeSpot?.carRate ?? 40, activeRequest.durationMinutes).totalAmount)} · {activeRequest.createdAt}</p>
            <AppButton onClick={() => navigate("requests")} className="mt-3 w-full">Review Request</AppButton>
          </Card>
        ) : (
          <Card className="mt-3 py-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-soft-blue text-cobalt"><Clock3 size={18} /></span><div><h3 className="font-semibold text-marine">No incoming requests</h3><p className="text-[12px] text-muted-foreground">New home parking requests appear here.</p></div></div></Card>
        )}
        <Card className="mt-3 p-0"><img src={greenwoodDriveway} alt="Greenwood Villa covered driveway" className="aspect-[16/8] w-full rounded-t-card object-cover" /><div className="p-4 pt-3"><div className="flex items-center justify-between"><div><h3 className="font-semibold text-marine">Greenwood Villa Covered Driveway</h3><p className="text-[12px] text-muted-foreground">Koramangala · 1 bay</p></div><Pill tone="good">Live on Explore</Pill></div><AppButton tone="secondary" onClick={() => resetToScreen("space")} className="mt-3 w-full">Manage space & pricing</AppButton></div></Card>
        <SectionTitle>Trust & reliability</SectionTitle>
        <div className="grid grid-cols-3 gap-2 text-center"><Card className="px-2 py-3"><p className="parkez-number text-[18px] font-bold text-marine">100%</p><p className="text-[10px] text-muted-foreground">Acceptance</p></Card><Card className="px-2 py-3"><p className="parkez-number text-[18px] font-bold text-marine">0</p><p className="text-[10px] text-muted-foreground">Cancellations</p></Card><Card className="px-2 py-3"><p className="parkez-number text-[18px] font-bold text-marine">4.97 ★</p><p className="text-[10px] text-muted-foreground">48 reviews</p></Card></div>
      </div>
    );
  };

  const renderRequests = () => (
    <div className="px-4 pb-8 pt-4">
      <Pill tone="blue">{pendingRequests.length} Pending Request{pendingRequests.length === 1 ? "" : "s"}</Pill>
      {pendingRequests.length === 0 ? <Card className="mt-4 py-8 text-center"><Clock3 className="mx-auto text-muted-foreground" size={24} /><h3 className="mt-3 font-semibold text-marine">No requests waiting</h3><p className="mt-1 text-[12px] text-muted-foreground">The queue updates when a driver requests home parking.</p></Card> : <div className="mt-3 grid gap-3">{pendingRequests.map((booking) => {
        const spot = spots.find((candidate) => candidate.id === booking.spotId);
        const vehicle = vehicles.find((candidate) => candidate.id === booking.vehicleId);
        const fit = spot && vehicle ? checkVehicleFit(vehicle, spot) : null;
        if (!spot || !vehicle) return null;
        return <Card key={booking.id} className="overflow-hidden p-0">
          <div className="flex items-center justify-between bg-terra/5 px-4 py-3"><div><p className="text-[10px] font-semibold uppercase text-terra">Respond within</p><p className="parkez-number text-[24px] font-bold text-terra">{formatShortTime(booking.requestSecondsLeft)}</p></div><span className="text-[12px] text-muted-foreground">/ 15:00</span></div>
          <div className="p-4 pt-3"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-cobalt/10 text-cobalt"><UserRound size={19} /></span><div><p className="font-semibold text-marine">Alex C.</p><Pill tone="good" className="mt-1"><BadgeCheck size={12} /> Verified driver</Pill></div></div>
            <Card className="mt-3 bg-soft-blue py-3"><p className="font-semibold text-marine">{vehicle.name} · {vehicle.category}</p><p className="mt-1 parkez-number text-[12px] text-muted-foreground">{vehicle.lengthM.toFixed(1)}m × {vehicle.widthM.toFixed(1)}m · Bay {spot.maxLengthM.toFixed(1)}m</p><Pill tone={fit?.fits ? "good" : "warning"} className="mt-2">{fit?.fits ? "Fits bay comfortably" : fit?.reason}</Pill></Card>
            <p className="mt-3 text-[12px] text-muted-foreground">Today, 02:15 PM – 04:15 PM · Cash on Arrival</p><p className="parkez-number mt-1 text-[18px] font-bold text-marine">{formatMoney(calculateCashTotal(vehicle.type === "car" ? spot.carRate : spot.bikeRate, booking.durationMinutes).totalAmount)}.00</p>
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2"><AppButton disabled={!fit?.fits} onClick={() => acceptRequest(booking.id)} className="w-full">Accept Request</AppButton><AppButton tone="danger" onClick={() => declineRequest(booking.id)} className="px-4">Decline</AppButton></div>
          </div>
        </Card>;
      })}</div>}
      <p className="mt-4 text-center text-[11px] text-muted-foreground">Declining or letting the timer expire impacts response-speed reliability.</p>
    </div>
  );

  const renderHomeSpace = () => {
    const homeSpot = spots.find((spot) => spot.id === HOME_SPOT_ID) ?? null;
    if (!homeSpot) return <div className="p-4"><Card>Space not found.</Card></div>;
    const toggleHomeAmenity = (amenity: string) => updateSpot(homeSpot.id, (spot) => ({ ...spot, amenities: spot.amenities.includes(amenity) ? spot.amenities.filter((item) => item !== amenity) : [...spot.amenities, amenity] }));
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="relative overflow-hidden rounded-card border border-line"><div className="parkez-map h-32"><div className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cobalt text-primary-foreground shadow-md"><MapPin size={20} /></div><span className="absolute bottom-2 left-3 rounded-full bg-card/90 px-2 py-1 text-[11px] font-semibold text-marine">P · Greenwood Villa, 4th Block</span></div></div>
        <Card className="mt-3 flex items-center justify-between"><div><h2 className="font-semibold text-marine">Greenwood Villa, 4th Block</h2><p className="text-[12px] text-muted-foreground">Koramangala</p></div><AppButton tone="secondary" onClick={() => announce("Map pin updated.")} className="h-10 min-h-10 px-3 text-[12px]">Edit Pin</AppButton></Card>
        <SectionTitle>Vehicles</SectionTitle>
        <div className="grid grid-cols-3 rounded-full bg-soft-blue p-1">{["Car Only", "Bike Only", "Both Car & Bike"].map((label) => <AppButton key={label} tone="primary" className="h-9 min-h-9 px-1 text-[10px]">{label}</AppButton>)}</div>
        <Card className="mt-3"><p className="text-[12px] text-muted-foreground">Parking type</p><p className="mt-1 font-semibold text-marine">Covered Private Driveway / Carport</p><div className="mt-4 grid grid-cols-3 gap-2">{[["Length", "5.2m"], ["Width", "2.4m"], ["Height", "2.2m"]].map(([label, value]) => <div key={label} className="rounded-xl bg-soft-blue p-2"><p className="text-[10px] uppercase text-muted-foreground">{label}</p><p className="parkez-number mt-1 font-semibold text-marine">{value}</p></div>)}</div><Pill tone="good" className="mt-3">SUV compatible</Pill></Card>
        <SectionTitle>Amenities</SectionTitle>
        <Card className="divide-y divide-line p-0">{["CCTV", "EV Charging", "Automated Gate", "Street Guard"].map((amenity) => <div key={amenity} className="flex min-h-12 items-center justify-between px-4"><span className="text-[13px] text-marine">{amenity === "CCTV" ? "CCTV Surveillance" : amenity}</span><Switch checked={homeSpot.amenities.includes(amenity) || (amenity === "CCTV" && homeSpot.amenities.includes("CCTV 24/7"))} onCheckedChange={() => toggleHomeAmenity(amenity === "CCTV" ? "CCTV 24/7" : amenity)} aria-label={amenity} /></div>)}</Card>
        <SectionTitle action={<span className="text-[12px] text-cobalt">3 of 8</span>}>Space Photos</SectionTitle>
        <div className="grid grid-cols-2 gap-2"><img src={greenwoodDriveway} alt="Driveway photo" className="aspect-[4/3] w-full rounded-2xl object-cover" /><img src={coveredCarport} alt="Covered parking photo" className="aspect-[4/3] w-full rounded-2xl object-cover" /><AppButton tone="secondary" onClick={() => announce("Photo slot ready.")} className="h-20 min-h-20 rounded-2xl text-[12px]"><Camera size={16} /> Add Photo</AppButton></div>
        <SectionTitle>Cash Pricing</SectionTitle>
        <Card className="grid grid-cols-2 gap-3"><label className="text-[11px] font-medium text-muted-foreground">Car · hourly<Input aria-label="Car hourly cash rate" type="number" min="1" value={homeSpot.carRate} onChange={(event) => updateSpot(homeSpot.id, (spot) => ({ ...spot, carRate: Number(event.target.value) }))} className="mt-1 h-11 rounded-xl bg-card parkez-number" /></label><label className="text-[11px] font-medium text-muted-foreground">Bike · hourly<Input aria-label="Bike hourly cash rate" type="number" min="1" value={homeSpot.bikeRate} onChange={(event) => updateSpot(homeSpot.id, (spot) => ({ ...spot, bikeRate: Number(event.target.value) }))} className="mt-1 h-11 rounded-xl bg-card parkez-number" /></label><div className="col-span-2 rounded-xl bg-sage/10 p-3 text-[12px] text-sage">100% direct cash · zero commission</div></Card>
        <SectionTitle>Rules</SectionTitle>
        <Card className="grid gap-3 py-3">{homeSpot.rules.map((rule) => <p key={rule} className="text-[12px] text-marine">• {rule}</p>)}<AppButton tone="secondary" onClick={() => announce("Rules saved.")} className="h-10 min-h-10">Save Space & Pricing</AppButton></Card>
      </div>
    );
  };

  const renderSetup = () => {
    const lot = spots.find((spot) => spot.id === LOT_SPOT_ID) ?? null;
    if (!lot) return <div className="p-4"><Card>Lot not found.</Card></div>;
    const toggleLotAmenity = (amenity: string) => updateSpot(lot.id, (spot) => ({ ...spot, amenities: spot.amenities.includes(amenity) ? spot.amenities.filter((item) => item !== amenity) : [...spot.amenities, amenity] }));
    const changeQuota = (key: "carTotal" | "bikeTotal", delta: number) => updateSpot(lot.id, (spot) => ({ ...spot, [key]: Math.max(key === "carTotal" ? spot.carOccupied ?? 0 : spot.bikeOccupied ?? 0, (spot[key] ?? 0) + delta) }));
    return (
      <div className="px-4 pb-28 pt-3">
        <Card className="flex items-center gap-3 py-3"><img src={metroCommercialDeck} alt="Indiranagar Metro Deck" className="h-14 w-16 rounded-xl object-cover" /><div><p className="font-semibold text-marine">Indiranagar Metro Deck</p><p className="text-[12px] text-muted-foreground">100ft Road, Metro Pillar #124</p></div></Card>
        <div className="mt-3 grid grid-cols-3 rounded-full bg-soft-blue p-1">{["Car Only", "Bike Only", "Both Car & Bike"].map((label) => <AppButton key={label} tone="primary" className="h-9 min-h-9 px-1 text-[10px]">{label}</AppButton>)}</div>
        <Card className="mt-3"><p className="text-[12px] text-muted-foreground">Type</p><p className="mt-1 font-semibold text-marine">Multi-Level Covered Garage (Level 1–3)</p><div className="mt-3 flex items-center justify-between"><div><p className="text-[12px] text-muted-foreground">Max Height</p><p className="parkez-number font-semibold text-marine">{lot.maxHeightM.toFixed(2)} meters</p></div><Pill tone="warning"><CircleAlert size={13} />Rejects trucks &gt;{lot.maxHeightM.toFixed(1)}m</Pill></div><p className="mt-3 border-t border-line pt-3 text-[12px] text-muted-foreground">Bay Dimensions <strong className="parkez-number text-marine">{lot.maxLengthM.toFixed(1)}m L × {lot.maxWidthM.toFixed(1)}m W</strong></p></Card>
        <SectionTitle>Dedicated Quota</SectionTitle>
        <Card className="grid gap-4">
          {([["Car Bays for App", "carTotal", lot.carTotal ?? 0], ["Bike Slots for App", "bikeTotal", lot.bikeTotal ?? 0]] as const).map(([label, key, value]) => <div key={key} className="flex items-center justify-between gap-3"><span className="text-[13px] font-medium text-marine">{label}</span><div className="flex items-center gap-2"><AppButton tone="soft" aria-label={`Reduce ${label}`} onClick={() => changeQuota(key, -1)} className="h-10 w-10 min-h-10 rounded-full p-0"><Minus size={16} /></AppButton><span className="parkez-number min-w-[68px] text-center font-semibold text-marine">{value} {key === "carTotal" ? "Bays" : "Slots"}</span><AppButton tone="soft" aria-label={`Increase ${label}`} onClick={() => changeQuota(key, 1)} className="h-10 w-10 min-h-10 rounded-full p-0"><Plus size={16} /></AppButton></div></div>)}
        </Card>
        <Card className="mt-3 flex items-center justify-between gap-3 py-3"><div><p className="font-semibold text-marine">Instant Booking</p><p className="text-[12px] text-muted-foreground">Drivers book immediately without manual confirmation</p></div><Switch defaultChecked aria-label="Instant booking" /></Card>
        <SectionTitle>Amenities</SectionTitle>
        <Card className="divide-y divide-line p-0">{["CCTV Surveillance", "Security Guard", "Fast EV Charging", "Covered Roof"].map((amenity) => <div key={amenity} className="flex min-h-12 items-center justify-between px-4"><span className="text-[13px] text-marine">{amenity}</span><Switch checked={lot.amenities.includes(amenity)} onCheckedChange={() => toggleLotAmenity(amenity)} aria-label={amenity} /></div>)}</Card>
        <SectionTitle action={<span className="text-[12px] text-cobalt">Cash only</span>}>Pricing Tiers</SectionTitle>
        <Card className="grid grid-cols-3 gap-2 text-[12px]"><span className="text-muted-foreground">Hourly</span><span className="parkez-number text-center">{formatMoney(lot.carRate)}/hr</span><span className="parkez-number text-right">{formatMoney(lot.bikeRate)}/hr</span><span className="text-muted-foreground">Daily</span><span className="parkez-number text-center">{formatMoney(lot.dailyCarRate)}/day</span><span className="parkez-number text-right">₹80/day</span><span className="text-muted-foreground">Monthly</span><span className="parkez-number text-center">{formatMoney(lot.monthlyCarRate)}/mo</span><span className="parkez-number text-right">₹1,200/mo</span></Card>
        <AppButton onClick={() => announce("Lot configuration saved.")} className="mt-4 w-full">Save Lot Configuration</AppButton>
      </div>
    );
  };

  const renderLotDashboard = () => {
    const lot = spots.find((spot) => spot.id === LOT_SPOT_ID) ?? null;
    if (!lot) return <div className="p-4"><Card>Lot not found.</Card></div>;
    const carTotal = lot.carTotal ?? 0;
    const bikeTotal = lot.bikeTotal ?? 0;
    const carOccupied = lot.carOccupied ?? 0;
    const bikeOccupied = lot.bikeOccupied ?? 0;
    const carFree = Math.max(0, carTotal - carOccupied - reservedQuota.car);
    const bikeFree = Math.max(0, bikeTotal - bikeOccupied - reservedQuota.bike);
    return (
      <div className="px-4 pb-28 pt-3">
        <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-1.5 text-[12px] font-semibold text-marine"><ShieldCheck size={15} className="text-cobalt" /> Verified Commercial Lot</p><Pill tone="good">Instant Booking Live</Pill></div>
        <Card className="mt-3 grid grid-cols-2 divide-x divide-line p-0">
          <div className="p-4"><p className="text-[12px] text-muted-foreground">Car Quota</p><p className="parkez-number mt-2 text-[28px] font-bold leading-none text-marine">{carOccupied}<span className="text-[14px] text-muted-foreground"> / {carTotal}</span></p><p className="mt-1 text-[11px] text-muted-foreground">occupied</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-soft-blue"><div className="h-full rounded-full bg-cobalt" style={{ width: `${carTotal > 0 ? Math.min(100, (carOccupied / carTotal) * 100) : 0}%` }} /></div><p className="mt-2 text-[11px] font-semibold text-cobalt">{carFree} bays for instant book</p></div>
          <div className="p-4"><p className="text-[12px] text-muted-foreground">Bike Quota</p><p className="parkez-number mt-2 text-[28px] font-bold leading-none text-marine">{bikeOccupied}<span className="text-[14px] text-muted-foreground"> / {bikeTotal}</span></p><p className="mt-1 text-[11px] text-muted-foreground">occupied</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-soft-blue"><div className="h-full rounded-full bg-cobalt" style={{ width: `${bikeTotal > 0 ? Math.min(100, (bikeOccupied / bikeTotal) * 100) : 0}%` }} /></div><p className="mt-2 text-[11px] font-semibold text-cobalt">{bikeFree} slots available</p></div>
        </Card>
        <div className="mt-3 grid gap-2"><AppButton onClick={() => { setGateMode("entry"); navigate("lot-gate"); }} className="w-full"><QrCode size={18} /> Scan Driver Entry/Exit QR</AppButton><AppButton tone="secondary" onClick={() => { setGateMode("entry"); navigate("lot-gate"); }} className="w-full"><CarFront size={17} /> Manual Plate Entry / Exit</AppButton></div>
        <SectionTitle action={<span className="text-[13px] font-medium text-cobalt">Live</span>}>Instant Booking Feed</SectionTitle>
        <div className="grid gap-3">
          <Card className="py-3"><div className="flex items-start justify-between"><div><p className="font-semibold text-marine">BMW 330i</p><p className="parkez-number text-[11px] text-muted-foreground">KA-01-MJ-4421</p></div><Pill tone="blue">Instant Book</Pill></div><div className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>Booked 4m ago · ETA ~10m</span><span className="parkez-number font-semibold text-terra">₹60 cash due</span></div></Card>
          <Card className="py-3"><div className="flex items-start justify-between"><div><p className="font-semibold text-marine">Royal Enfield</p><p className="parkez-number text-[11px] text-muted-foreground">KA-03-HL-1122</p></div><Pill tone="soft">Bay B-04</Pill></div><div className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>45m elapsed</span><span className="parkez-number font-semibold text-marine">₹15 base rate</span></div></Card>
          <Card className="py-3"><div className="flex items-start justify-between"><div><p className="font-semibold text-marine">Hyundai Creta</p><p className="parkez-number text-[11px] text-muted-foreground">KA-04-MM-9901</p></div><Pill tone="good">₹90 Collected ✓</Pill></div><p className="mt-2 text-[11px] text-muted-foreground">Checked out 12m ago</p></Card>
        </div>
        <p className="mt-4 text-center text-[11px] leading-4 text-muted-foreground">Commercial lots operate on instant driver arrival. Quotas auto-decrement upon booking.</p>
      </div>
    );
  };

  const renderLog = () => {
    const records = role === "homeowner" ? homeRecords : lotRecords;
    const filteredRecords = records.filter((record) => hostLogFilter === "all" || record.type === hostLogFilter);
    const monthlyTotal = records.reduce((sum, record) => sum + record.amount, 0);
    return (
      <div className="px-4 pb-28 pt-3">
        <Card className="bg-cobalt text-primary-foreground">
          <p className="text-[11px] text-primary-foreground/75">{role === "homeowner" ? "This Month" : "Today · Cash collected"}</p>
          <p className="parkez-number mt-1 text-[28px] font-bold">{formatMoney(role === "homeowner" ? 6840 : monthlyTotal)}</p>
          <p className="mt-1 text-[12px] text-primary-foreground/75">{role === "homeowner" ? "38 Vehicles Parked · Total Cash Collected" : `${records.length} Vehicles parked · ${records.filter((record) => record.state === "completed").length} cash receipts`}</p>
        </Card>
        <div className="mt-3 grid grid-cols-3 rounded-full bg-soft-blue p-1">
          {(["all", "car", "bike"] as const).map((filter) => <AppButton key={filter} tone={hostLogFilter === filter ? "primary" : "soft"} onClick={() => setHostLogFilter(filter)} className="h-10 min-h-10 text-[11px]">{filter === "all" ? `All (${records.length})` : filter === "car" ? `Cars (${records.filter((record) => record.type === "car").length})` : `Bikes (${records.filter((record) => record.type === "bike").length})`}</AppButton>)}
        </div>
        {role === "commercial" ? <label className="mt-3 flex h-11 items-center gap-2 rounded-full border border-line bg-card px-4"><Search size={15} className="text-muted-foreground" /><Input aria-label="Search lot parking log" value={gateQuery} onChange={(event) => setGateQuery(event.target.value)} placeholder="Search plate, model or driver..." className="h-full border-0 bg-transparent px-0 text-[12px] shadow-none focus-visible:ring-0" /></label> : null}
        <div className="mt-3 grid gap-3">
          {filteredRecords.filter((record) => role !== "commercial" || !gateQuery || `${record.vehicle} ${record.plate} ${record.person}`.toLowerCase().includes(gateQuery.toLowerCase())).map((record) => <Card key={record.id} className="py-3">
            <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-marine">{record.person}</p><p className="text-[12px] text-muted-foreground">{record.vehicle} · {record.plate}</p></div><Pill tone={record.state === "parked" ? "blue" : "good"}>{record.state === "parked" ? "Currently Parked" : "Cash Collected ✓"}</Pill></div>
            <p className="mt-3 text-[11px] text-muted-foreground">{record.time}</p>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3"><div><p className="parkez-number font-bold text-marine">{formatMoney(record.amount)}</p><p className="text-[10px] text-muted-foreground">{record.overstay ? `${formatMoney(record.amount - record.overstay)} Base + ${formatMoney(record.overstay)} Overstay` : "Base rate"}</p></div>{record.state === "completed" ? <Pill tone="good">Completed · 5.0 ★</Pill> : <AppButton onClick={() => { setGateMode("exit"); navigate("lot-gate"); }} className="h-10 min-h-10 px-3 text-[11px]">Confirm Exit</AppButton>}</div>
          </Card>)}
        </div>
        {role === "homeowner" ? <AppButton tone="secondary" onClick={() => announce("Parking log is ready.")} className="mx-auto mt-4">Download CSV Log</AppButton> : <AppButton tone="secondary" onClick={() => announce("Day ledger is ready.")} className="mx-auto mt-4">Export Day/Month CSV Ledger</AppButton>}
      </div>
    );
  };

  const renderLotGate = () => {
    const lot = spots.find((spot) => spot.id === LOT_SPOT_ID) ?? null;
    if (!lot) return <div className="p-4"><Card>Lot gate unavailable.</Card></div>;
    const gateRecords = lotRecords.filter((record) => record.state === "parked" || record.state === "completed");
    const searched = gateRecords.filter((record) => !gateQuery || `${record.plate} ${record.vehicle} ${record.person}`.toLowerCase().includes(gateQuery.toLowerCase()));
    const confirmManual = () => {
      if (gateMode === "entry") {
        if (activeBooking && activeSpot?.type === "commercial" && activeBooking.status === "confirmed") {
          checkIn();
          return;
        }
        updateSpot(lot.id, (spot) => ({ ...spot, carOccupied: Math.min(spot.carTotal ?? 0, (spot.carOccupied ?? 0) + 1) }));
        setLotRecords((current) => [{ id: `gate-${Date.now()}`, person: "Driver at gate", vehicle: "Guest vehicle", plate: gateQuery || "KA-01-XX-0000", place: lot.name, time: "Checked in just now", amount: lot.carRate * 2, state: "parked", type: "car" }, ...current]);
        announce("Manual entry recorded.");
      } else {
        if (activeBooking && activeSpot?.type === "commercial" && activeBooking.status === "active") {
          finishSession();
          return;
        }
        updateSpot(lot.id, (spot) => ({ ...spot, carOccupied: Math.max(0, (spot.carOccupied ?? 0) - 1) }));
        setLotRecords((current) => current.map((record) => record.state === "parked" ? { ...record, state: "completed", time: "Checked out just now" } : record));
        announce("Manual exit recorded.");
      }
      setGateQuery("");
    };
    return (
      <div className="px-4 pb-8 pt-3">
        <Card className="text-center">
          <div className="mx-auto grid h-36 w-36 grid-cols-7 gap-1 rounded-2xl border border-marine p-3">
            {Array.from({ length: 49 }, (_, index) => <span key={index} className={cn("rounded-[2px]", index % 5 === 0 || index % 7 === 0 || [0, 1, 2, 7, 9, 14, 28, 35, 40, 41, 42, 48].includes(index) ? "bg-marine" : "bg-card")} />)}
          </div>
          <h2 className="mt-3 font-semibold text-marine">Indiranagar Metro Deck</h2><p className="text-[12px] text-cobalt">Official Entry/Exit Terminal QR</p><p className="mt-2 text-[11px] leading-4 text-muted-foreground">Drivers scan upon arrival or checkout to auto-record timestamps and cash totals.</p>
          <AppButton onClick={() => announce("Terminal code ready to share.")} className="mt-3 w-full">Share Terminal Code</AppButton>
        </Card>
        <SectionTitle action={<span className="text-[12px] text-cobalt">{searched.filter((record) => record.state === "parked").length} at gate</span>}>Manual Entry / Exit</SectionTitle>
        <div className="grid grid-cols-2 rounded-full bg-soft-blue p-1"><AppButton tone={gateMode === "entry" ? "primary" : "soft"} onClick={() => setGateMode("entry")} className="h-10 min-h-10">Entry</AppButton><AppButton tone={gateMode === "exit" ? "primary" : "soft"} onClick={() => setGateMode("exit")} className="h-10 min-h-10">Exit</AppButton></div>
        <label className="mt-3 flex h-11 items-center gap-2 rounded-full border border-line bg-card px-4"><Search size={15} className="text-muted-foreground" /><Input aria-label="Search plate number or driver name" value={gateQuery} onChange={(event) => setGateQuery(event.target.value)} placeholder="Search plate number or driver name..." className="h-full border-0 bg-transparent px-0 text-[12px] shadow-none focus-visible:ring-0" /></label>
        {searched.map((record) => <Card key={record.id} className="mt-3 py-3"><div className="flex items-center justify-between"><div><p className="font-semibold text-marine">{record.person}</p><p className="text-[11px] text-muted-foreground">{record.vehicle} · {record.plate}</p></div><Pill tone={record.state === "parked" ? "blue" : "good"}>{record.state === "parked" ? "Arrived" : "Completed"}</Pill></div><div className="mt-3 flex justify-between border-t border-line pt-3 text-[12px]"><span className="text-muted-foreground">Cash due</span><span className="parkez-number font-semibold text-marine">{formatMoney(record.amount)}</span></div></Card>)}
        <Card className="mt-3"><label className="text-[12px] font-medium text-marine">Plate number<Input aria-label="Manual plate number" value={gateQuery} onChange={(event) => setGateQuery(event.target.value.toUpperCase())} placeholder="KA-01-MJ-4421" className="mt-1 h-11 rounded-xl bg-card" /></label><AppButton onClick={confirmManual} className="mt-3 w-full">{gateMode === "entry" ? "Confirm Manual Entry" : "Confirm Manual Exit & Collect Cash"}</AppButton></Card>
      </div>
    );
  };

  const renderChat = () => {
    if (role === "commercial") return <div className="p-4"><Card>Chat is only available for Home Parking.</Card></div>;
    return (
      <div className="px-4 pb-28 pt-3">
        <Card className="bg-soft-blue py-3"><p className="font-semibold text-marine">Direct communication with Home Parking hosts</p><p className="mt-1 text-[12px] text-muted-foreground">Home Parking only. Commercial lot gates operate automatically via QR ticket.</p></Card>
        <div className="mt-3 grid grid-cols-3 rounded-full bg-soft-blue p-1"><AppButton tone="primary" className="h-10 min-h-10 text-[11px]">All Chats (3)</AppButton><AppButton tone="soft" className="h-10 min-h-10 text-[10px]">Active Bookings (1)</AppButton><AppButton tone="soft" className="h-10 min-h-10 text-[11px]">Archived</AppButton></div>
        <AppButton tone="soft" onClick={() => navigate("chat-thread")} className="mt-3 h-auto min-h-20 w-full justify-start rounded-card border border-line bg-card p-4 text-left shadow-sm"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cobalt/10 text-cobalt">RK</span><span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><strong className="truncate text-[13px] text-marine">Rajesh K. · Greenwood Villa Driveway</strong><span className="shrink-0 text-[10px] text-muted-foreground">2m ago</span></span><span className="mt-1 block text-[11px] text-sage">Verified homeowner</span><span className="mt-1 block truncate text-[12px] font-normal text-muted-foreground">Gate is unlocked, park on the left side of the porch...</span></span><Pill tone="blue">1</Pill></AppButton>
        <AppButton tone="soft" onClick={() => navigate("chat-thread")} className="mt-2 h-auto min-h-20 w-full justify-start rounded-card border border-line bg-card p-4 text-left shadow-sm"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage/10 text-sage">AS</span><span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><strong className="truncate text-[13px] text-marine">Anita S. · Koramangala 4th Block Bay</strong><span className="shrink-0 text-[10px] text-muted-foreground">Yesterday</span></span><span className="mt-1 block truncate text-[12px] font-normal text-muted-foreground">Thanks for keeping the spot clean! Have a great trip.</span></span></AppButton>
        <AppButton tone="soft" onClick={() => navigate("chat-thread")} className="mt-2 h-auto min-h-20 w-full justify-start rounded-card border border-line bg-card p-4 text-left shadow-sm"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-soft-blue text-marine">VM</span><span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><strong className="truncate text-[13px] text-marine">Vikram M. · Indiranagar Private Carport</strong><span className="shrink-0 text-[10px] text-muted-foreground">28 Nov</span></span><span className="mt-1 block truncate text-[12px] font-normal text-muted-foreground">Session ended. Cash received · ₹120. Thank you!</span></span></AppButton>
      </div>
    );
  };

  const renderChatThread = () => (
    <div className="flex min-h-full flex-col px-4 pb-28 pt-3">
      <Card className="bg-terra/5 py-3"><p className="text-[11px] leading-4 text-marine">Keep all pricing and arrival messages in ParkEZ chat to protect yourself in disputes.</p><div className="mt-3 flex gap-2"><AppButton tone="secondary" className="h-9 min-h-9 flex-1 text-[11px]">Share Live ETA (12m)</AppButton><AppButton asChild tone="secondary" className="h-9 min-h-9 flex-1 text-[11px]"><a href="https://maps.apple.com/?q=Greenwood%20Villa%20Koramangala">Open in Apple Maps</a></AppButton></div></Card>
      <div className="mt-3 rounded-2xl bg-soft-blue p-3 text-center text-[11px] text-muted-foreground">Booking confirmed · Cash rate <strong className="parkez-number text-marine">₹80 total</strong> · Today, 02:15 PM</div>
      <div className="mt-4 flex flex-1 flex-col gap-3">
        {chatMessages.map((message) => <div key={message.id} className={cn("max-w-[82%] rounded-card px-4 py-3 text-[13px] leading-5", message.sender === "driver" ? "ml-auto bg-cobalt text-primary-foreground" : "border border-line bg-card text-marine")}><p>{message.text}</p><p className={cn("mt-1 text-right text-[10px]", message.sender === "driver" ? "text-primary-foreground/70" : "text-muted-foreground")}>{message.time}{message.sender === "driver" ? " · Delivered ✓✓" : ""}</p></div>)}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-full border border-line bg-card p-1.5 pl-4 shadow-sm"><Input aria-label="Message Rajesh" value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="Message Rajesh..." className="h-10 border-0 bg-transparent px-0 text-[13px] shadow-none focus-visible:ring-0" /><AppButton aria-label="Send message" disabled={!chatText.trim()} onClick={() => { setChatMessages((current) => [...current, { id: `message-${Date.now()}`, sender: "driver", text: chatText.trim(), time: "Now" }]); setChatText(""); }} className="h-10 w-10 min-h-10 rounded-full p-0"><Send size={16} /></AppButton></div>
    </div>
  );

  const renderProfile = () => {
    const displayName = role === "homeowner" ? "Rajesh K." : role === "commercial" ? "Indiranagar Metro Deck" : "Alex Chen";
    const verified = isVerified[role];
    const profileReviews = [...REVIEW_ROWS].sort((a, b) => {
      if (ratingsSort === "highest") return b.score - a.score;
      if (ratingsSort === "lowest") return a.score - b.score;
      return REVIEW_ROWS.indexOf(a) - REVIEW_ROWS.indexOf(b);
    });
    return (
      <div className="px-4 pb-28 pt-3">
        {role !== "commercial" ? <div className="mb-3 grid grid-cols-2 rounded-full bg-soft-blue p-1"><AppButton tone={profileSection === "profile" ? "primary" : "soft"} onClick={() => setProfileSection("profile")} className="h-10 min-h-10 text-[12px]">Profile</AppButton><AppButton tone={profileSection === "chat" ? "primary" : "soft"} onClick={() => { setProfileSection("chat"); resetToScreen("chat"); }} className="h-10 min-h-10 text-[12px]"><MessageCircle size={14} /> Home chat</AppButton></div> : null}
        <Card>
          <div className="flex items-center gap-3"><span className="grid h-14 w-14 place-items-center rounded-full bg-cobalt/10 text-[17px] font-semibold text-cobalt">{role === "driver" ? "AC" : role === "homeowner" ? "RK" : "P"}</span><div className="min-w-0 flex-1"><div className="flex items-center gap-1.5"><h2 className="truncate text-[18px] font-bold text-marine">{displayName}</h2>{verified ? <BadgeCheck size={16} className="text-sage" /> : null}</div><p className="mt-1 text-[12px] text-muted-foreground">{verified ? "Verified ID" : "Member since 2024"} · Member since 2024</p></div><AppButton tone="soft" aria-label="Edit profile" className="h-10 w-10 min-h-10 rounded-full p-0"><Settings2 size={17} /></AppButton></div>
          <p className="mt-4 text-[13px] leading-5 text-marine">{role === "commercial" ? "Indiranagar parking operator. Welcoming drivers with clear directions and reliable bays." : role === "homeowner" ? "Resident in Koramangala 4th Block. Wide covered driveway with EV charging." : "Commuter working Downtown. Frequent parking around financial district."}</p>
          <div className="mt-3 flex flex-wrap gap-2"><Pill tone="good">{role === "commercial" ? "Reliable lot operator" : "Rarely cancels · 98% reliability"}</Pill>{verified ? <Pill tone="good"><ShieldCheck size={13} /> Government ID Verified</Pill> : <Pill tone="warning">Verification pending</Pill>}</div>
        </Card>
        {role !== "commercial" ? (
          <Card className="mt-3 py-3"><div className="flex items-center justify-between"><div><p className="text-[12px] text-muted-foreground">Registered Vehicles</p><p className="parkez-number mt-1 text-[20px] font-bold text-marine">{vehicles.length}</p></div><AppButton tone="secondary" onClick={() => navigate("vehicle-form")} className="h-10 min-h-10 px-3 text-[12px]"><Plus size={14} /> Add Vehicle</AppButton></div><div className="mt-3 flex flex-wrap gap-2">{vehicles.slice(0, 3).map((vehicle) => <Pill key={vehicle.id} tone="soft">{vehicle.name} · {vehicle.type === "car" ? "Car" : "Bike"}</Pill>)}</div></Card>
        ) : (
          <Card className="mt-3 flex items-center justify-between py-3"><div><p className="text-[12px] text-muted-foreground">Lot phone</p><p className="parkez-number font-semibold text-marine">+91 80 2525 9900</p></div><AppButton asChild tone="secondary" className="h-10 min-h-10 px-3 text-[12px]"><a href="tel:+918025259900"><Phone size={14} /> Call Lot</a></AppButton></Card>
        )}
        {!verified && role !== "commercial" ? <AppButton tone="secondary" onClick={() => navigate("verify")} className="mt-3 w-full"><ShieldCheck size={16} /> Verify Government ID</AppButton> : null}
        <SectionTitle action={<span className="text-[14px] font-bold text-cobalt">{role === "commercial" ? "4.8 ★" : "4.95 ★"}</span>}>Ratings</SectionTitle>
        {role === "commercial" ? <p className="mb-3 text-[11px] text-muted-foreground">One-way user reviews · Facility reviews only</p> : <div className="mb-3 grid grid-cols-2 rounded-full bg-soft-blue p-1"><AppButton tone={ratingsView === "taken" ? "primary" : "soft"} onClick={() => setRatingsView("taken")} className="h-10 min-h-10 text-[11px]">Ratings Taken (42)</AppButton><AppButton tone={ratingsView === "given" ? "primary" : "soft"} onClick={() => setRatingsView("given")} className="h-10 min-h-10 text-[11px]">Ratings Given (35)</AppButton></div>}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{(["newest", "highest", "lowest"] as const).map((sort) => <AppButton key={sort} tone={ratingsSort === sort ? "primary" : "secondary"} aria-pressed={ratingsSort === sort} onClick={() => setRatingsSort(sort)} className="h-9 min-h-9 shrink-0 px-3 text-[11px]">{sort === "newest" ? "Newest ↓" : sort === "highest" ? "Highest (5★)" : "Lowest"}</AppButton>)}</div>
        <div className="grid gap-3">{profileReviews.map((review) => <Card key={`${review.person}-${review.date}`} className="py-3"><div className="flex items-center justify-between gap-2"><div><p className="font-semibold text-marine">{ratingsView === "given" && role !== "commercial" ? "Rajesh K." : review.person} <span className="font-normal text-muted-foreground">({review.role})</span></p><p className="text-[11px] text-muted-foreground">{review.date}</p></div><Pill tone="good">{review.score.toFixed(1)} ★</Pill></div><p className="mt-3 text-[12px] leading-5 text-marine">{ratingsView === "given" && role !== "commercial" ? "Spot was easy to access and the cash rate was honored exactly." : review.text}</p><div className="mt-3 flex flex-wrap gap-1.5">{review.tags.map((tag) => <Pill key={tag} tone="soft" className="min-h-6 px-2 text-[10px]">{tag}</Pill>)}</div></Card>)}</div>
        <SectionTitle>Switch Role</SectionTitle>
        <Card className="grid gap-2 py-3">{(["driver", "homeowner", "commercial"] as const).map((option) => <AppButton key={option} tone={role === option ? "primary" : "secondary"} onClick={() => chooseRole(option)} className="w-full justify-between">{ROLE_NAMES[option]}{role === option ? <Check size={16} /> : <ChevronRight size={16} />}</AppButton>)}</Card>
      </div>
    );
  };

  const renderVerify = () => (
    <div className="px-4 pb-8 pt-3">
      <Pill tone="warning">Pending Verification</Pill>
      <Card className="mt-3 flex items-start gap-3 bg-cobalt/5 py-3"><ShieldCheck className="mt-0.5 shrink-0 text-cobalt" size={20} /><p className="text-[12px] leading-5 text-marine">Verified drivers get instant approvals on Home Parking driveways and zero host cancellations.</p></Card>
      <SectionTitle>1 · Government Document</SectionTitle>
      <div className="grid grid-cols-3 rounded-full bg-soft-blue p-1">{["Aadhaar", "Driving License", "Passport"].map((doc) => <AppButton key={doc} tone={doc === "Driving License" ? "primary" : "soft"} className="h-10 min-h-10 px-1 text-[10px]">{doc}</AppButton>)}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">{["Front side", "Back side"].map((side) => <label key={side} className="grid min-h-32 cursor-pointer place-items-center rounded-card border border-dashed border-cobalt/40 bg-card p-3 text-center"><Camera className="text-cobalt" size={21} /><span className="mt-2 text-[12px] font-semibold text-marine">{side}</span><span className="mt-1 text-[10px] text-muted-foreground">Tap to capture / upload</span><Input type="file" accept="image/*" aria-label={`Upload ${side}`} className="mt-2 h-auto border-0 p-0 text-[10px]" /></label>)}</div>
      <SectionTitle>2 · Liveness Check</SectionTitle>
      <Card className="flex items-center justify-between gap-3 py-3"><div><p className="font-semibold text-marine">Selfie Verified</p><p className="text-[11px] text-muted-foreground">Local identity check</p></div><AppButton tone="secondary" onClick={() => announce("Selfie check complete.")} className="h-10 min-h-10 px-3 text-[11px]"><Camera size={14} /> Complete</AppButton></Card>
      <p className="mt-4 text-[11px] leading-4 text-muted-foreground">256-bit encrypted. Never shared with hosts; used strictly for dispute resolution.</p>
      <AppButton onClick={() => { setIsVerified((current) => ({ ...current, [role]: true })); announce("Government ID verified."); resetToScreen("profile"); }} className="mt-5 w-full">Submit for Verification</AppButton>
    </div>
  );

  const renderReceipt = () => {
    if (!activeBooking || !activeSpot || !activeVehicle) return <div className="p-4"><Card>Receipt unavailable.</Card></div>;
    const elapsedMinutes = Math.floor(activeBooking.elapsedSeconds / 60);
    const overstayMinutes = Math.max(0, elapsedMinutes - activeBooking.durationMinutes);
    const cash = calculateCashTotal(activeVehicle.type === "car" ? activeSpot.carRate : activeSpot.bikeRate, activeBooking.durationMinutes, overstayMinutes);
    return (
      <div className="px-4 pb-8 pt-3">
        <div className="mb-3 text-center"><Pill tone="good"><Check size={13} /> Cash Settled with Host</Pill></div>
        <Card className="py-3"><h2 className="font-semibold text-marine">{activeSpot.name}</h2><p className="mt-1 text-[12px] text-muted-foreground">Host: {activeSpot.host} ({activeSpot.type === "home" ? "Homeowner" : "Commercial Lot"})</p><div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3"><div><p className="text-[10px] uppercase text-muted-foreground">Check-in</p><p className="parkez-number font-semibold text-marine">02:15 PM</p></div><div className="text-right"><p className="text-[10px] uppercase text-muted-foreground">Check-out</p><p className="parkez-number font-semibold text-marine">04:15 PM</p></div></div><div className="mt-3 border-t border-line pt-3 text-[12px]"><p className="flex justify-between"><span className="text-muted-foreground">Duration</span><strong className="text-marine">{formatDuration(elapsedMinutes)}</strong></p><p className="mt-2 flex justify-between"><span className="text-muted-foreground">Vehicle</span><strong className="text-marine">{activeVehicle.name} ({activeVehicle.plate})</strong></p></div></Card>
        <Card className="mt-3"><h3 className="font-semibold text-marine">Settlement Ledger</h3><div className="mt-3 space-y-3 text-[12px]"><p className="flex justify-between"><span className="text-muted-foreground">Locked Base Rate</span><strong className="parkez-number text-marine">{formatMoney(cash.baseAmount)}.00</strong></p><p className="flex justify-between"><span className="text-muted-foreground">Overstay Cash Fee ({overstayMinutes} min)</span><strong className="parkez-number text-marine">{formatMoney(cash.overstayAmount)}.00</strong></p><p className="flex justify-between border-t border-line pt-3"><span className="font-semibold text-marine">Total Cash Paid</span><strong className="parkez-number text-[18px] font-bold text-marine">{formatMoney(cash.totalAmount)}.00</strong></p></div></Card>
        <AppButton onClick={() => { setRatingTarget({ name: activeSpot.host, place: activeSpot.name, direction: activeSpot.type === "home" ? "host" : "lot", twoWay: activeSpot.type === "home" }); resetToScreen("rating"); }} className="mt-3 w-full">Leave Rating & Review ★</AppButton>
        <Card className="mt-3 flex items-center gap-2 bg-terra/5 py-3"><Clock3 size={16} className="shrink-0 text-terra" /><p className="text-[12px] text-marine"><strong>24 hours</strong> remaining in your dispute window</p></Card>
        <AppButton tone="secondary" onClick={() => { setIssueOpen(true); setIssueSeconds(ISSUE_WINDOW_SECONDS); }} className="mt-3 w-full"><ShieldCheck size={16} /> Report Issue (Within 24h Window)</AppButton>
      </div>
    );
  };

  const renderRating = () => (
    <div className="px-4 pb-8 pt-3">
      <p className="text-[13px] text-muted-foreground">Rate your experience with {ratingTarget?.name ?? "ParkEZ"}.</p>
      <Card className="mt-3 flex items-center gap-3 py-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-cobalt/10 text-cobalt"><UserRound size={19} /></span><div><p className="font-semibold text-marine">{ratingTarget?.name ?? "Rajesh K."}</p><p className="text-[12px] text-muted-foreground">{ratingTarget?.place ?? "Greenwood Villa Driveway"} · Today · 2h</p></div></Card>
      <Card className="mt-3 text-center"><div className="flex justify-center gap-2">{[1, 2, 3, 4, 5].map((star) => <AppButton key={star} tone="soft" aria-label={`Rate ${star} stars`} onClick={() => setRatingStars(star)} className="h-11 w-11 min-h-11 rounded-full p-0 text-cobalt"><Star size={23} fill={star <= ratingStars ? "currentColor" : "none"} /></AppButton>)}</div><p className="mt-2 text-[17px] font-semibold text-marine">{ratingStars.toFixed(1)} · {ratingStars === 5 ? "Excellent" : "Thank you"}</p></Card>
      <SectionTitle>What went well</SectionTitle>
      <div className="flex flex-wrap gap-2">{["Punctual Host", "Accurate Spot Size", "Smooth Cash Payment", "Easy Entry/Exit", "Safe Neighborhood"].map((tag) => { const selected = ratingTags.includes(tag); return <AppButton key={tag} tone={selected ? "primary" : "secondary"} aria-pressed={selected} onClick={() => setRatingTags((current) => selected ? current.filter((value) => value !== tag) : [...current, tag])} className="h-10 min-h-10 px-3 text-[11px]">{tag}{selected ? " ✓" : ""}</AppButton>; })}</div>
      <label className="mt-5 block text-[13px] font-semibold text-marine">Your review<Textarea value={ratingText} onChange={(event) => setRatingText(event.target.value)} maxLength={500} placeholder="Share your experience..." className="mt-2 min-h-28 rounded-2xl bg-card text-[13px]" /></label>
      <p className="mt-2 text-[11px] leading-4 text-muted-foreground">Your review builds community reputation and will be visible on {ratingTarget?.name ?? "the profile"}'s public profile.</p>
      <AppButton onClick={() => { announce(ratingTarget?.twoWay ? "Review submitted. The other person can rate this Home Parking session too." : "Review submitted."); resetToScreen(roleLanding(role)); }} className="mt-4 w-full">Submit Review</AppButton>
    </div>
  );

  const renderReportModal = () => (
    <div className="parkez-modal-scrim" role="dialog" aria-modal="true" aria-labelledby="report-title" onClick={() => setIssueOpen(false)}>
      <div className="parkez-modal-panel" onClick={(event) => event.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-marine/20" />
        <div className="flex items-start justify-between gap-3"><div><h2 id="report-title" className="parkez-title text-[20px] font-bold text-marine">Report an Issue</h2><p className="mt-1 text-[12px] text-muted-foreground">File a claim within 24 hours of checkout</p></div><AppButton tone="soft" aria-label="Close report" onClick={() => setIssueOpen(false)} className="h-10 w-10 min-h-10 rounded-full p-0"><X size={18} /></AppButton></div>
        <Pill tone={issueSeconds > 0 ? "good" : "warning"} className="mt-3"><Clock3 size={13} />{formatClock(issueSeconds)} remaining to report this session</Pill>
        <Card className="mt-3 py-3"><p className="font-semibold text-marine">{activeSpot?.name ?? "Greenwood Villa Driveway"}</p><p className="text-[12px] text-muted-foreground">{formatMoney(activeSpot?.carRate ?? 80)} Cash Paid · Today</p></Card>
        <p className="mt-4 text-[11px] font-semibold uppercase text-muted-foreground">Reason</p>
        <div className="mt-2 grid gap-2">{ISSUE_REASONS.map((reason) => <AppButton key={reason} tone={issueReason === reason ? "primary" : "secondary"} aria-pressed={issueReason === reason} onClick={() => setIssueReason(reason)} className="h-auto min-h-11 justify-start rounded-2xl px-3 py-2 text-left text-[11px]">{issueReason === reason ? <Check size={15} /> : null}{reason}</AppButton>)}</div>
        <label className="mt-4 block text-[12px] font-semibold text-marine">Provide incident details & what occurred:<Textarea value={issueDetails} onChange={(event) => setIssueDetails(event.target.value.slice(0, 500))} maxLength={500} placeholder="Describe what happened..." className="mt-2 min-h-24 rounded-2xl bg-card text-[12px]" /></label>
        <div className="mt-3 grid grid-cols-2 gap-2"><label className="grid min-h-24 cursor-pointer place-items-center rounded-2xl border border-dashed border-line bg-soft-blue p-2 text-center"><MessageCircle size={18} className="text-cobalt" /><span className="mt-1 text-[11px] text-marine">Chat screenshot</span><Input type="file" accept="image/*" aria-label="Upload chat screenshot" className="mt-1 h-auto border-0 p-0 text-[10px]" /></label><label className="grid min-h-24 cursor-pointer place-items-center rounded-2xl border border-dashed border-cobalt bg-card p-2 text-center"><Camera size={18} className="text-cobalt" /><span className="mt-1 text-[11px] text-marine">Add photo proof / cash receipt</span><Input type="file" accept="image/*" aria-label="Upload photo proof" onChange={(event) => setIssueFileName(event.target.files?.[0]?.name ?? "")} className="mt-1 h-auto border-0 p-0 text-[10px]" /></label></div>
        {issueFileName ? <p className="mt-2 truncate text-[11px] text-sage">Attached: {issueFileName}</p> : null}
        <Card className="mt-3 flex items-start gap-2 bg-terra/5 py-3"><CircleAlert size={15} className="mt-0.5 shrink-0 text-terra" /><p className="text-[11px] leading-4 text-muted-foreground">ParkEZ investigates all cash-rate discrepancies. Hosts found overcharging face immediate platform suspension.</p></Card>
        <AppButton disabled={issueSeconds === 0} onClick={() => { setIssueOpen(false); setIssueFileName(""); announce("Issue report submitted for review."); }} className="mt-4 w-full">Submit Dispute Ticket</AppButton>
      </div>
    </div>
  );

  const renderMainContent = () => {
    if (screen === "explore") return renderExplore();
    if (screen === "details") return renderDetails();
    if (screen === "public-profile") return renderPublicProfile();
    if (screen === "booking-summary") return renderBookingSummary();
    if (screen === "pending") return renderPending();
    if (screen === "session") return renderSession();
    if (screen === "receipt") return renderReceipt();
    if (screen === "rating") return renderRating();
    if (screen === "bookings") return renderBookings();
    if (screen === "vehicles") return renderVehicles();
    if (screen === "vehicle-form") return renderVehicleForm();
    if (screen === "dashboard" && role === "homeowner") return renderHomeDashboard();
    if (screen === "dashboard" && role === "commercial") return renderLotDashboard();
    if (screen === "dashboard") return renderExplore();
    if (screen === "requests") return renderRequests();
    if (screen === "space") return renderHomeSpace();
    if (screen === "setup") return renderSetup();
    if (screen === "log") return renderLog();
    if (screen === "lot-gate") return renderLotGate();
    if (screen === "profile") return renderProfile();
    if (screen === "chat") return renderChat();
    if (screen === "chat-thread") return renderChatThread();
    if (screen === "verify") return renderVerify();
    if (screen === "welcome") return renderWelcome();
    if (screen === "phone") return renderPhone();
    if (screen === "otp") return renderOtp();
    if (screen === "terms") return renderTerms();
    if (screen === "roles") return renderRoles();
    if (screen === "subscription") return renderSubscription();
    return <Card className="m-4">ParkEZ</Card>;
  };

  const renderRoleMenu = () => (
    <div className="parkez-modal-scrim" role="dialog" aria-modal="true" aria-label="Switch role" onClick={() => setRoleMenuOpen(false)}>
      <div className="parkez-modal-panel" onClick={(event) => event.stopPropagation()}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-marine/20" />
        <div className="flex items-center justify-between"><h2 className="parkez-title text-[20px] font-bold text-marine">Switch Role</h2><AppButton tone="soft" aria-label="Close role switcher" onClick={() => setRoleMenuOpen(false)} className="h-10 w-10 min-h-10 rounded-full p-0"><X size={18} /></AppButton></div>
        <div className="mt-3 grid gap-2">{(["driver", "homeowner", "commercial"] as const).map((option) => <AppButton key={option} tone={role === option ? "primary" : "secondary"} onClick={() => chooseRole(option)} className="w-full justify-between">{ROLE_NAMES[option]}{role === option ? <Check size={16} /> : <ChevronRight size={16} />}</AppButton>)}</div>
      </div>
    </div>
  );

  const showOnboardingHeader = isOnboarding && screen !== "welcome";
  const showAppHeader = (showOnboardingHeader || !isOnboarding) && screen !== "explore";
  const showDeepDock = screen === "details" || screen === "booking-summary" || screen === "receipt";
  const deepDock = screen === "details" && selectedSpot
    ? <AppButton disabled={!selectedVehicle || !selectedFit?.fits || (selectedSpot.type === "commercial" && (() => {
      const total = selectedVehicle?.type === "bike" ? selectedSpot.bikeTotal ?? 0 : selectedSpot.carTotal ?? 0;
      const occupied = selectedVehicle?.type === "bike" ? selectedSpot.bikeOccupied ?? 0 : selectedSpot.carOccupied ?? 0;
      const reserved = selectedVehicle?.type === "bike" ? reservedQuota.bike : reservedQuota.car;
      return total - occupied - reserved <= 0;
    })())} onClick={() => navigate("booking-summary")} className="w-full">{selectedSpot.type === "home" ? "Request Spot" : "Instant Book"} · {formatMoney(selectedVehicle ? (selectedVehicle.type === "car" ? selectedSpot.carRate : selectedSpot.bikeRate) * 2 : 0)} for 2h</AppButton>
    : screen === "booking-summary"
      ? <AppButton disabled={!selectedVehicle || !selectedFit?.fits} onClick={createBooking} className="w-full">{selectedSpot?.type === "home" ? "Send Booking Request" : "Instant Book"}</AppButton>
      : screen === "receipt"
        ? <AppButton onClick={() => { setRatingTarget({ name: activeSpot?.host ?? "Rajesh K.", place: activeSpot?.name ?? "Greenwood Villa Driveway", direction: activeSpot?.type === "commercial" ? "lot" : "host", twoWay: activeSpot?.type === "home" }); resetToScreen("rating"); }} className="w-full">Leave Rating & Review ★</AppButton>
        : null;

  return (
    <div className="parkez-stage">
      <div className="parkez-device" data-testid="parkez-device">
        <div className="parkez-status" aria-label="iOS status bar"><span>9:41</span><span className="parkez-island" aria-hidden="true" /><span className="flex items-center gap-1"><span className="text-[11px]">●●●</span><span className="h-3 w-5 rounded-sm border border-current p-0.5"><span className="block h-full w-3/4 rounded-[1px] bg-current" /></span></span></div>
        {showAppHeader ? (
          <header className="relative z-20 flex h-14 flex-shrink-0 items-center gap-2 border-b border-line/70 bg-card/85 px-3 backdrop-blur-xl">
            {showBack ? <AppButton tone="soft" aria-label="Go back" onClick={goBack} className="h-11 w-11 min-h-11 shrink-0 rounded-full p-0"><ArrowLeft size={19} /></AppButton> : <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cobalt/10 text-cobalt"><ShieldCheck size={19} /></div>}
            <div className="min-w-0 flex-1 text-center"><h1 className="parkez-title truncate text-[16px] font-semibold text-marine">{visibleTitle}</h1>{screenSubtitle ? <p className="truncate text-[11px] text-muted-foreground">{screenSubtitle}</p> : null}</div>
            {!isOnboarding ? <AppButton tone="soft" aria-label="Switch role" onClick={() => setRoleMenuOpen(true)} className="h-11 w-11 min-h-11 shrink-0 rounded-full p-0 text-cobalt"><Settings2 size={19} /></AppButton> : <div className="h-11 w-11 shrink-0" />}
          </header>
        ) : null}
        <main className={cn("parkez-screen-scroll", hasTabs ? "pb-28" : showDeepDock ? "pb-24" : "pb-4")}>
          {renderMainContent()}
        </main>
        {hasTabs ? <MainTabs role={role} activeScreen={screen} onSelect={updateTab} /> : null}
        {showDeepDock && deepDock ? <div className="absolute inset-x-4 bottom-7 z-30 rounded-full p-1 parkez-glass">{deepDock}</div> : null}
        {screen === "session" && activeBooking?.checkedIn ? <div className="absolute inset-x-4 bottom-7 z-30 rounded-full p-1 parkez-glass"><AppButton onClick={finishSession} className="w-full">{role === "homeowner" ? `Complete Session & Confirm Cash (${formatMoney(activeBooking && activeSpot && activeVehicle ? calculateCashTotal(activeVehicle.type === "car" ? activeSpot.carRate : activeSpot.bikeRate, activeBooking.durationMinutes).totalAmount : 0)})` : "Scan Exit QR · Complete Check-Out"}</AppButton></div> : null}
        {filtersOpen ? renderFilters() : null}
        {roleMenuOpen ? renderRoleMenu() : null}
        {issueOpen ? renderReportModal() : null}
        {notice ? <div role="status" className="absolute left-4 right-4 top-[64px] z-[80] rounded-2xl bg-marine px-4 py-3 text-center text-[12px] font-medium text-primary-foreground shadow-lg">{notice}</div> : null}
        <div className="parkez-home-indicator" aria-hidden="true" />
      </div>
    </div>
  );
}