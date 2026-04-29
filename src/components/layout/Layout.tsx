import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import BackgroundTiles from "@/components/ui/BackgroundTiles";

export default function Layout() {
  return (
    <div
      className="min-h-screen"
      style={{ background: "#080808", color: "#e5e7eb" }}
    >
      {/* Animated tile background */}
      <BackgroundTiles />

      {/* Navbar */}
      <Navbar />

      {/* Main content - above background layers */}
      <main
        className="relative pt-14"
        style={{ zIndex: 2 }}
      >
        <Outlet />
      </main>
    </div>
  );
}
