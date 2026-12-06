import { describe, expect, it } from "vitest";

import {
  INITIAL_SPOTS,
  INITIAL_VEHICLES,
  ROLE_TABS,
  SETTLEMENT_METHODS,
  calculateCashTotal,
  checkVehicleFit,
  filterSpots,
} from "@/lib/parkez-model";

describe("ParkEZ product rules", () => {
  it("keeps exactly four role tabs and excludes commercial chat", () => {
    expect(ROLE_TABS.driver.map((tab) => tab.label)).toEqual([
      "Explore",
      "My Bookings",
      "My Vehicles",
      "Chat & Profile",
    ]);
    expect(ROLE_TABS.homeowner.map((tab) => tab.label)).toEqual([
      "Dashboard",
      "My Space & Pricing",
      "Parking Log",
      "Chat & Profile",
    ]);
    expect(ROLE_TABS.commercial.map((tab) => tab.label)).toEqual([
      "Lot Dashboard",
      "Lot Setup & Quota",
      "Parking Log",
      "Profile & Settings",
    ]);
    expect(ROLE_TABS.commercial.some((tab) => tab.id === "chat-profile")).toBe(false);
  });

  it("offers cash at the spot only and totals the agreed two-hour rate without fees", () => {
    expect(SETTLEMENT_METHODS).toEqual(["Cash at spot"]);
    expect(calculateCashTotal(40, 120)).toEqual({
      baseAmount: 80,
      overstayAmount: 0,
      totalAmount: 80,
      method: "Cash at spot",
    });
  });

  it("adds the shown one-rupee-per-minute overstay to the cash total", () => {
    expect(calculateCashTotal(40, 120, 20).totalAmount).toBe(100);
  });

  it("blocks the Tesla from the short HSR bay while allowing the BMW in the Greenwood bay", () => {
    const tesla = INITIAL_VEHICLES.find((vehicle) => vehicle.id === "tesla-model-y");
    const bmw = INITIAL_VEHICLES.find((vehicle) => vehicle.id === "bmw-330i");
    const shortBay = INITIAL_SPOTS.find((spot) => spot.id === "oakview-driveway");
    const greenwood = INITIAL_SPOTS.find((spot) => spot.id === "greenwood-driveway");

    expect(tesla && shortBay ? checkVehicleFit(tesla, shortBay).fits : true).toBe(false);
    expect(bmw && greenwood ? checkVehicleFit(bmw, greenwood).fits : false).toBe(true);
  });

  it("keeps spots beyond the selected 2 km radius out of results", () => {
    const nearbySpots = filterSpots(INITIAL_SPOTS, {
      vehicleType: "car",
      area: "All areas",
      parkingType: "all",
      amenities: [],
      emptyNow: false,
      radiusKm: 2,
    });

    expect(nearbySpots.map((spot) => spot.id)).toEqual([
      "greenwood-driveway",
      "oakview-driveway",
      "indiranagar-metro-deck",
    ]);
  });

  it("matches the same EV amenity across homeowner and commercial listing labels", () => {
    const evSpots = filterSpots(INITIAL_SPOTS, {
      vehicleType: "car",
      area: "All areas",
      parkingType: "all",
      amenities: ["EV Fast Charging"],
      emptyNow: false,
    });

    expect(evSpots.map((spot) => spot.id)).toEqual([
      "greenwood-driveway",
      "indiranagar-metro-deck",
    ]);
  });
});