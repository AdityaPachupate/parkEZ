import { createFileRoute } from "@tanstack/react-router";
import { ParkEZApp } from "@/features/parkez/ParkEZApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ParkEZ — Neighborhood Parking" },
      {
        name: "description",
        content: "Find and manage trusted neighborhood parking in Bengaluru with clear cash-only pricing.",
      },
      { property: "og:title", content: "ParkEZ — Neighborhood Parking" },
      {
        property: "og:description",
        content: "Find and manage trusted neighborhood parking in Bengaluru with clear cash-only pricing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParkEZApp,
});
