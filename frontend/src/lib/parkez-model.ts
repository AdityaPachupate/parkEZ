export type Role = "driver" | "homeowner" | "commercial";
export type VehicleType = "car" | "bike";
export type ParkingType = "home" | "commercial";

export type TabId = "explore" | "bookings" | "vehicles" | "dashboard" | "space" | "setup" | "log" | "chat-profile" | "profile";

export interface RoleTab {
  id: TabId;
  label: string;
  icon: "map" | "ticket" | "car" | "person" | "home" | "sliders" | "clock";
}

export const ROLE_TABS: Record<Role, readonly RoleTab[]> = {
  driver: [
    { id: "explore", label: "Explore", icon: "map" },
    { id: "bookings", label: "My Bookings", icon: "ticket" },
    { id: "vehicles", label: "My Vehicles", icon: "car" },
    { id: "chat-profile", label: "Chat & Profile", icon: "person" },
  ],
  homeowner: [
    { id: "dashboard", label: "Dashboard", icon: "home" },
    { id: "space", label: "My Space & Pricing", icon: "sliders" },
    { id: "log", label: "Parking Log", icon: "clock" },
    { id: "chat-profile", label: "Chat & Profile", icon: "person" },
  ],
  commercial: [
    { id: "dashboard", label: "Lot Dashboard", icon: "home" },
    { id: "setup", label: "Lot Setup & Quota", icon: "sliders" },
    { id: "log", label: "Parking Log", icon: "clock" },
    { id: "profile", label: "Profile & Settings", icon: "person" },
  ],
};

export const SETTLEMENT_METHODS = ["Cash at spot"] as const;

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  category: string;
  plate: string;
  color: string;
  lengthM: number;
  widthM: number;
  heightM: number;
  primary: boolean;
}

export interface ParkingSpot {
  id: string;
  name: string;
  type: ParkingType;
  area: string;
  address: string;
  distanceKm: number;
  rating: number;
  reviews: number;
  phone: string;
  host: string;
  verified: boolean;
  availability: "empty" | "occupied";
  carRate: number;
  bikeRate: number;
  dailyCarRate: number;
  monthlyCarRate: number;
  maxLengthM: number;
  maxWidthM: number;
  maxHeightM: number;
  carTotal?: number;
  carOccupied?: number;
  bikeTotal?: number;
  bikeOccupied?: number;
  imageKey: "home" | "commercial";
  amenities: readonly string[];
  rules: readonly string[];
}

export const INITIAL_VEHICLES: readonly Vehicle[] = [
  {
    id: "bmw-330i",
    name: "BMW 330i",
    type: "car",
    category: "Sedan",
    plate: "KA-01-MJ-4421",
    color: "Mineral Grey",
    lengthM: 4.71,
    widthM: 1.83,
    heightM: 1.44,
    primary: true,
  },
  {
    id: "tesla-model-y",
    name: "Tesla Model Y",
    type: "car",
    category: "Compact SUV",
    plate: "KA-05-NB-8812",
    color: "Pearl White",
    lengthM: 4.75,
    widthM: 1.92,
    heightM: 1.62,
    primary: false,
  },
  {
    id: "ducati-scrambler",
    name: "Ducati Scrambler",
    type: "bike",
    category: "Standard",
    plate: "KA-03-EX-9009",
    color: "Deep Black",
    lengthM: 2.1,
    widthM: 0.84,
    heightM: 1.15,
    primary: false,
  },
];

export const INITIAL_SPOTS: readonly ParkingSpot[] = [
  {
    id: "greenwood-driveway",
    name: "Greenwood Villa Covered Driveway",
    type: "home",
    area: "Koramangala 4th Block",
    address: "Greenwood Villa, 4th Block",
    distanceKm: 0.35,
    rating: 4.97,
    reviews: 48,
    phone: "+91 98450 12345",
    host: "Rajesh K.",
    verified: true,
    availability: "empty",
    carRate: 40,
    bikeRate: 20,
    dailyCarRate: 250,
    monthlyCarRate: 4500,
    maxLengthM: 5.2,
    maxWidthM: 2.4,
    maxHeightM: 2.2,
    imageKey: "home",
    amenities: ["Covered Roof", "CCTV 24/7", "EV Fast Charging", "Gated Entry"],
    rules: ["Reverse parking required", "Please close outer gate upon parking"],
  },
  {
    id: "oakview-driveway",
    name: "Oakview Private Driveway",
    type: "home",
    area: "HSR Layout",
    address: "Sector 2, HSR Layout",
    distanceKm: 1.8,
    rating: 4.86,
    reviews: 31,
    phone: "+91 98450 21376",
    host: "Ananya S.",
    verified: true,
    availability: "empty",
    carRate: 35,
    bikeRate: 18,
    dailyCarRate: 220,
    monthlyCarRate: 3900,
    maxLengthM: 4.5,
    maxWidthM: 2,
    maxHeightM: 1.9,
    imageKey: "home",
    amenities: ["Covered Roof", "Lighting", "CCTV"],
    rules: ["Park within marked bay", "Keep the entry clear"],
  },
  {
    id: "indiranagar-metro-deck",
    name: "Indiranagar Metro Commercial Deck",
    type: "commercial",
    area: "Indiranagar",
    address: "100ft Road, Metro Pillar #124",
    distanceKm: 0.6,
    rating: 4.8,
    reviews: 184,
    phone: "+91 80 2525 9900",
    host: "Metro Deck Attendant",
    verified: true,
    availability: "empty",
    carRate: 30,
    bikeRate: 15,
    dailyCarRate: 200,
    monthlyCarRate: 3500,
    maxLengthM: 5,
    maxWidthM: 2.3,
    maxHeightM: 2.4,
    carTotal: 10,
    carOccupied: 7,
    bikeTotal: 15,
    bikeOccupied: 12,
    imageKey: "commercial",
    amenities: ["24/7 Security Guard", "CCTV Surveillance", "Covered Roof", "Fast EV Charging"],
    rules: ["Maximum height 2.4m", "Follow marked bay and exit arrows"],
  },
  {
    id: "mg-road-forum-lot",
    name: "MG Road Forum Parking Hub",
    type: "commercial",
    area: "MG Road",
    address: "MG Road, near Trinity Metro",
    distanceKm: 2.4,
    rating: 4.76,
    reviews: 92,
    phone: "+91 80 2210 4455",
    host: "Forum Lot Attendant",
    verified: true,
    availability: "empty",
    carRate: 40,
    bikeRate: 20,
    dailyCarRate: 240,
    monthlyCarRate: 4200,
    maxLengthM: 5.1,
    maxWidthM: 2.35,
    maxHeightM: 2.3,
    carTotal: 18,
    carOccupied: 14,
    bikeTotal: 28,
    bikeOccupied: 18,
    imageKey: "commercial",
    amenities: ["Guard", "CCTV", "24/7 Access", "Lighting"],
    rules: ["Keep the drive aisle clear", "Follow attendant directions"],
  },
];

export interface VehicleFit {
  fits: boolean;
  reason: string;
}

export function checkVehicleFit(vehicle: Vehicle, spot: ParkingSpot): VehicleFit {
  if (vehicle.type === "bike") return { fits: true, reason: "Fits this bike bay" };
  if (vehicle.lengthM > spot.maxLengthM) {
    return { fits: false, reason: `Vehicle length exceeds ${spot.maxLengthM.toFixed(1)}m bay` };
  }
  if (vehicle.widthM > spot.maxWidthM) {
    return { fits: false, reason: `Vehicle width exceeds ${spot.maxWidthM.toFixed(1)}m bay` };
  }
  if (vehicle.heightM > spot.maxHeightM) {
    return { fits: false, reason: `Vehicle height exceeds ${spot.maxHeightM.toFixed(1)}m clearance` };
  }
  return { fits: true, reason: `Fits ${vehicle.name}` };
}

export interface CashTotal {
  baseAmount: number;
  overstayAmount: number;
  totalAmount: number;
  method: "Cash at spot";
}

export function calculateCashTotal(
  hourlyRate: number,
  durationMinutes: number,
  overstayMinutes = 0,
): CashTotal {
  const baseAmount = Math.round((hourlyRate * durationMinutes) / 60);
  const overstayAmount = Math.max(0, Math.round(overstayMinutes));
  return {
    baseAmount,
    overstayAmount,
    totalAmount: baseAmount + overstayAmount,
    method: "Cash at spot",
  };
}

export interface SpotFilters {
  vehicleType: VehicleType;
  area: string;
  parkingType: "all" | ParkingType;
  amenities: readonly string[];
  emptyNow: boolean;
  radiusKm?: number;
}

const AMENITY_ALIASES: Record<string, readonly string[]> = {
  "CCTV 24/7": ["CCTV 24/7", "CCTV Surveillance", "CCTV"],
  "EV Fast Charging": ["EV Fast Charging", "Fast EV Charging", "EV Charging"],
  "Security Guard": ["Security Guard", "24/7 Security Guard", "Guard"],
  "24/7 Access": ["24/7 Access", "Gated Entry"],
};

export function filterSpots(spots: readonly ParkingSpot[], filters: SpotFilters): ParkingSpot[] {
  return spots.filter((spot) => {
    const hasVehicleQuota =
      filters.vehicleType === "car"
        ? spot.type === "home" || (spot.carTotal ?? 0) > (spot.carOccupied ?? 0)
        : spot.type === "home" || (spot.bikeTotal ?? 0) > (spot.bikeOccupied ?? 0);
    const matchesArea = filters.area === "All areas" || spot.area.includes(filters.area);
    const matchesType = filters.parkingType === "all" || spot.type === filters.parkingType;
    const matchesEmpty =
      !filters.emptyNow ||
      (spot.type === "home"
        ? spot.availability === "empty"
        : filters.vehicleType === "car"
          ? (spot.carTotal ?? 0) > (spot.carOccupied ?? 0)
          : (spot.bikeTotal ?? 0) > (spot.bikeOccupied ?? 0));
    const matchesAmenities = filters.amenities.every((amenity) =>
      (AMENITY_ALIASES[amenity] ?? [amenity]).some((alias) => spot.amenities.includes(alias)),
    );
    const matchesRadius = filters.radiusKm === undefined || spot.distanceKm <= filters.radiusKm;
    return hasVehicleQuota && matchesArea && matchesType && matchesEmpty && matchesAmenities && matchesRadius;
  });
}

export function getRoleTabs(role: Role): readonly RoleTab[] {
  return ROLE_TABS[role];
}