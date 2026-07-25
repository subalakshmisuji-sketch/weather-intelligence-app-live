import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CloudSun,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  MapPin,
  TrendingUp,
} from "lucide-react";
import {
  CityResult,
  WeatherData,
  UnitSystem,
  AIRecommendation,
} from "./types/weather";
import {
  fetchWeatherForecast,
  fetchAIRecommendation,
} from "./services/weatherApi";
import { Navbar } from "./components/Navbar";
import { CitySearchBar } from "./components/CitySearchBar";
import { CurrentWeatherCard } from "./components/CurrentWeatherCard";
import { SmartPlanningCard } from "./components/SmartPlanningCard";
import { TemperatureTrendChart } from "./components/TemperatureTrendChart";
import { SevenDayForecast } from "./components/SevenDayForecast";
import { FavoriteCitiesBar } from "./components/FavoriteCitiesBar";

const DEFAULT_CITY: CityResult = {
  id: 2643743,
  name: "London",
  latitude: 51.5074,
  longitude: -0.1278,
  country: "United Kingdom",
  country_code: "GB",
};

export default function App() {
  const [unit, setUnit] = useState<UnitSystem>(() => {
    const saved = localStorage.getItem("weather_unit");
    return saved === "fahrenheit" ? "fahrenheit" : "celsius";
  });

  const [activeCity, setActiveCity] = useState<CityResult>(() => {
    const saved = localStorage.getItem("weather_active_city");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_CITY;
      }
    }
    return DEFAULT_CITY;
  });

  const [favorites, setFavorites] = useState<CityResult[]>(() => {
    const saved = localStorage.getItem("weather_favorites");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [DEFAULT_CITY];
      }
    }
    return [
      DEFAULT_CITY,
      { id: 1002, name: "New York", latitude: 40.7128, longitude: -74.006, country: "United States" },
      { id: 1003, name: "Tokyo", latitude: 35.6762, longitude: 139.6503, country: "Japan" },
    ];
  });

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [aiRecommendation, setAiRecommendation] = useState<AIRecommendation | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem("weather_unit", unit);
  }, [unit]);

  useEffect(() => {
    localStorage.setItem("weather_active_city", JSON.stringify(activeCity));
  }, [activeCity]);

  useEffect(() => {
    localStorage.setItem("weather_favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Main Data Loading Handler
  const loadWeatherData = useCallback(
    async (city: CityResult, currentUnit: UnitSystem) => {
      setIsLoading(true);
      setErrorMsg(null);

      try {
        // Fetch weather forecast from Open-Meteo
        const forecast = await fetchWeatherForecast(city, currentUnit);
        setWeatherData(forecast);

        // Concurrently request AI Smart Recommendations
        setIsAiLoading(true);
        try {
          const aiRes = await fetchAIRecommendation(forecast);
          setAiRecommendation(aiRes);
        } catch (aiErr) {
          console.warn("AI Recommendation fetch error:", aiErr);
        } finally {
          setIsAiLoading(false);
        }
      } catch (err: any) {
        console.error("Error loading weather data:", err);
        setErrorMsg(
          err.message || "Failed to load weather forecast. Please check your connection."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Initial load or city/unit change
  useEffect(() => {
    loadWeatherData(activeCity, unit);
  }, [activeCity, unit, loadWeatherData]);

  // Refresh AI recommendation independently
  const handleRefreshAI = async () => {
    if (!weatherData) return;
    setIsAiLoading(true);
    try {
      const aiRes = await fetchAIRecommendation(weatherData);
      setAiRecommendation(aiRes);
    } catch (err) {
      console.warn("Failed to refresh AI recommendations:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Toggle unit
  const handleToggleUnit = (newUnit: UnitSystem) => {
    setUnit(newUnit);
  };

  // Select city
  const handleSelectCity = (city: CityResult) => {
    setActiveCity(city);
  };

  // Bookmark handlers
  const isCurrentFavorite = favorites.some((f) => f.id === activeCity.id);

  const handleToggleFavorite = () => {
    if (isCurrentFavorite) {
      setFavorites(favorites.filter((f) => f.id !== activeCity.id));
    } else {
      setFavorites([...favorites, activeCity]);
    }
  };

  const handleRemoveFavorite = (cityId: number) => {
    setFavorites(favorites.filter((f) => f.id !== cityId));
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-[#E0E2E6] font-sans selection:bg-white/20 selection:text-white flex flex-col">
      {/* Top Navbar */}
      <Navbar
        unit={unit}
        onToggleUnit={handleToggleUnit}
        onRefresh={() => loadWeatherData(activeCity, unit)}
        cityName={activeCity.name}
        isRefreshing={isLoading}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* City Search Bar & Popular Pills */}
        <section>
          <CitySearchBar
            onSelectCity={handleSelectCity}
            isLoading={isLoading}
          />
        </section>

        {/* Favorite Cities Bar */}
        <section>
          <FavoriteCitiesBar
            favorites={favorites}
            activeCityId={activeCity.id}
            onSelectCity={handleSelectCity}
            onRemoveFavorite={handleRemoveFavorite}
            onAddFavorite={handleToggleFavorite}
            isCurrentFavorite={isCurrentFavorite}
          />
        </section>

        {/* Error Alert View */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xs bg-red-950/30 border border-red-500/30 text-red-200 font-mono text-xs flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => loadWeatherData(activeCity, unit)}
              className="px-3 py-1 bg-white text-black font-bold uppercase tracking-wider text-[10px] rounded-xs hover:bg-slate-200 transition-colors shrink-0"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* Loading Spinner Skeleton */}
        {isLoading && !weatherData && (
          <div className="p-12 text-center space-y-4 font-mono">
            <div className="inline-p-4 rounded-xs bg-white/5 text-white border border-white/10">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-white" />
            </div>
            <p className="text-[#6A7180] text-xs uppercase tracking-widest">
              Retrieving atmospheric observations & Gemini AI analysis...
            </p>
          </div>
        )}

        {/* Weather Dashboard View */}
        {weatherData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Top Grid: Current Weather & Smart AI Recommendation */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6">
                <CurrentWeatherCard weather={weatherData} />
              </div>
              <div className="lg:col-span-6">
                <SmartPlanningCard
                  recommendation={aiRecommendation}
                  isLoading={isAiLoading}
                  onRefreshAI={handleRefreshAI}
                />
              </div>
            </div>

            {/* Visual Temperature Trend Chart */}
            <section>
              <TemperatureTrendChart weather={weatherData} />
            </section>

            {/* 7-Day Forecast */}
            <section>
              <SevenDayForecast weather={weatherData} />
            </section>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 p-6 bg-white/[0.02] border-t border-white/10 flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase tracking-[0.2em] font-mono text-[#6A7180] gap-3">
        <div className="flex flex-wrap gap-4 sm:gap-8">
          <span>Source: Open-Meteo Geocoding</span>
          <span>Forecast ID: 9920-XJ-01</span>
          <span>Gemini Climate Intelligence</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          <span>System Live</span>
        </div>
      </footer>
    </div>
  );
}
