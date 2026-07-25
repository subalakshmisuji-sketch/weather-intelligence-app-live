import React from "react";
import { RefreshCw, MapPin } from "lucide-react";
import { UnitSystem } from "../types/weather";

interface NavbarProps {
  unit: UnitSystem;
  onToggleUnit: (unit: UnitSystem) => void;
  onRefresh: () => void;
  cityName?: string;
  isRefreshing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  unit,
  onToggleUnit,
  onRefresh,
  cityName,
  isRefreshing = false,
}) => {
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <header className="sticky top-0 z-40 bg-[#0A0D14]/90 backdrop-blur-md border-b border-white/10 text-[#E0E2E6] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 flex items-center justify-between">
        {/* Brand Header: Editorial Volume Title */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-[#6A7180]">
            Climate Intelligence
          </span>
          <span className="hidden sm:inline-block h-[1px] w-8 sm:w-12 bg-[#6A7180]/60"></span>
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] text-[#E0E2E6]/90 hidden md:inline-block font-mono">
            Vol. 24 / Q1
          </span>
        </div>

        {/* Center: Current Location Indicator */}
        {cityName && (
          <div className="hidden sm:flex items-center space-x-2 px-3.5 py-1.5 rounded-sm bg-white/5 border border-white/10 text-xs font-mono text-[#E0E2E6]">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate max-w-[150px] font-medium">{cityName}</span>
            <span className="text-[#6A7180]">•</span>
            <span className="text-[#6A7180] text-[11px] uppercase tracking-wider">{currentDate}</span>
          </div>
        )}

        {/* Right Controls: Unit Toggle & Refresh */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh climate observations"
            className="p-2 rounded-sm bg-white/5 hover:bg-white/10 border border-white/10 text-[#E0E2E6] transition-all focus:outline-none disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-white" : "opacity-70"}`} />
          </button>

          {/* Unit Switcher */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-sm p-0.5 space-x-1 font-mono text-xs">
            <button
              onClick={() => onToggleUnit("celsius")}
              className={`px-2.5 py-1 font-bold rounded-xs transition-all ${
                unit === "celsius"
                  ? "bg-white text-black font-extrabold shadow-sm"
                  : "text-[#6A7180] hover:text-white"
              }`}
            >
              °C
            </button>
            <button
              onClick={() => onToggleUnit("fahrenheit")}
              className={`px-2.5 py-1 font-bold rounded-xs transition-all ${
                unit === "fahrenheit"
                  ? "bg-white text-black font-extrabold shadow-sm"
                  : "text-[#6A7180] hover:text-white"
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

