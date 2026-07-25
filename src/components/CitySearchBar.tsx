import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  X,
  Loader2,
  AlertCircle,
  Navigation,
  Globe,
} from "lucide-react";
import { CityResult } from "../types/weather";
import { searchCities } from "../services/weatherApi";

interface CitySearchBarProps {
  onSelectCity: (city: CityResult) => void;
  isLoading?: boolean;
}

const POPULAR_CITIES: CityResult[] = [
  { id: 1001, name: "London", latitude: 51.5074, longitude: -0.1278, country: "United Kingdom", country_code: "GB" },
  { id: 1002, name: "New York", latitude: 40.7128, longitude: -74.006, country: "United States", country_code: "US", admin1: "New York" },
  { id: 1003, name: "Tokyo", latitude: 35.6762, longitude: 139.6503, country: "Japan", country_code: "JP" },
  { id: 1004, name: "Paris", latitude: 48.8566, longitude: 2.3522, country: "France", country_code: "FR" },
  { id: 1005, name: "Sydney", latitude: -33.8688, longitude: 151.2093, country: "Australia", country_code: "AU" },
  { id: 1006, name: "Dubai", latitude: 25.2048, longitude: 55.2708, country: "United Arab Emirates", country_code: "AE" },
  { id: 1007, name: "Singapore", latitude: 1.3521, longitude: 103.8198, country: "Singapore", country_code: "SG" },
];

export const CitySearchBar: React.FC<CitySearchBarProps> = ({
  onSelectCity,
  isLoading = false,
}) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<CityResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search logic
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      setErrorMsg(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setErrorMsg(null);
      try {
        const results = await searchCities(query);
        setSuggestions(results);
        setIsOpen(true);
        if (results.length === 0) {
          setErrorMsg(`No cities found matching "${query}". Check spelling and try again.`);
        }
      } catch (err: any) {
        setErrorMsg("Unable to search city locations. Please check your network connection.");
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (city: CityResult) => {
    setQuery("");
    setSuggestions([]);
    setIsOpen(false);
    setErrorMsg(null);
    onSelectCity(city);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode fallback or set generic current location city
          const customCity: CityResult = {
            id: Date.now(),
            name: "Current Location",
            latitude,
            longitude,
            country: "GPS Coordinates",
          };
          onSelectCity(customCity);
          setQuery("");
          setIsOpen(false);
        } catch (err) {
          setErrorMsg("Could not fetch location weather data.");
        } finally {
          setIsLocating(false);
        }
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setErrorMsg("Location access was denied. Please search for a city manually.");
        } else {
          setErrorMsg("Could not determine your current location. Please search manually.");
        }
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-3" ref={wrapperRef}>
      {/* Search Bar Input Container */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none text-[#6A7180] group-focus-within:text-white transition-colors">
          {isSearching || isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
          placeholder="SEARCH CITY LOCATION..."
          className="w-full pl-8 pr-32 py-3 bg-transparent border-b border-white/20 text-[#E0E2E6] placeholder-[#6A7180] focus:outline-none focus:border-white transition-colors text-sm tracking-widest uppercase font-mono"
        />

        {/* Clear & My Location Actions */}
        <div className="absolute inset-y-0 right-0 pr-1 flex items-center space-x-2">
          {query && (
            <button
              onClick={() => {
                setQuery("");
                setSuggestions([]);
                setErrorMsg(null);
              }}
              className="p-1 rounded text-[#6A7180] hover:text-white transition-colors"
              title="Clear input"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleUseMyLocation}
            disabled={isLocating}
            title="Use current GPS location"
            className="flex items-center space-x-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/15 text-[#E0E2E6] rounded-xs text-[11px] font-mono tracking-wider uppercase transition-all focus:outline-none disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">GPS Location</span>
          </button>
        </div>

        {/* Search Suggestions Dropdown */}
        {isOpen && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[#0A0D14] border border-white/20 rounded-sm shadow-2xl overflow-hidden z-50 divide-y divide-white/10 backdrop-blur-xl animate-in fade-in duration-200 font-mono">
            {suggestions.map((item) => (
              <button
                key={`${item.id}-${item.latitude}-${item.longitude}`}
                onClick={() => handleSelect(item)}
                className="w-full text-left px-4 py-3 hover:bg-white/10 flex items-center justify-between group transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 rounded-xs bg-white/5 text-[#6A7180] group-hover:text-white transition-colors">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-white text-xs flex items-center space-x-2">
                      <span className="uppercase tracking-wider">{item.name}</span>
                      {item.country_code && (
                        <span className="text-[10px] px-1 py-0.2 rounded-xs bg-white/10 text-slate-300 border border-white/20 uppercase">
                          {item.country_code}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6A7180]">
                      {[item.admin1, item.country].filter(Boolean).join(", ")}
                    </div>
                  </div>
                </div>

                <span className="text-[10px] text-[#6A7180] group-hover:text-white">
                  {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error Alert Box */}
      {errorMsg && (
        <div className="p-3 bg-red-950/30 border border-red-500/30 rounded-xs flex items-start space-x-2.5 text-red-200 text-xs font-mono animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">{errorMsg}</div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-red-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick City Chips / Popular Destinations */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar text-xs font-mono">
        <div className="flex items-center text-[#6A7180] shrink-0 font-bold space-x-1 pl-1 text-[10px] uppercase tracking-widest">
          <Globe className="w-3 h-3 text-[#6A7180]" />
          <span>Quick Select:</span>
        </div>
        {POPULAR_CITIES.map((city) => (
          <button
            key={city.id}
            onClick={() => onSelectCity(city)}
            className="px-2.5 py-1 rounded-xs bg-white/5 hover:bg-white/15 border border-white/10 text-[#E0E2E6] hover:text-white shrink-0 text-[10px] uppercase tracking-wider transition-all active:scale-95"
          >
            {city.name}
          </button>
        ))}
      </div>
    </div>
  );
};
