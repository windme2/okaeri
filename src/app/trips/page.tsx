import type { Metadata } from "next";
import { MyTrips } from "@/components/my-trips";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "My trips | Okaeri",
  description: "Your Okaeri bookings and passes.",
};

export default function TripsPage() {
  return (
    <>
      <Navbar />
      <MyTrips />
    </>
  );
}
