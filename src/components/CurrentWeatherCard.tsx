import React from "react";
import {
  Wind,
  Droplets,
  Eye,
  Sun,
  Sunrise,
  Sunset,
  Compass,
  Thermometer,
  ShieldAlert,
} from "lucide-react";
import { WeatherData } from "../types/weather";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface CurrentWeatherCardProps {
  weather: WeatherData;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({ weather }) => {
  const { current_weather, daily, city, unit } = weather;
  const weatherInfo = getWeatherCodeInfo(current_weather.weathercode, current_weather.is_day);
  const IconComponent = weatherInfo.icon;

  const unitSymbol = unit === "fahrenheit" ? "°F" : "°C";
  const speedUnit = unit === "fahrenheit" ? "mph" : "km/h";

  const maxTemp = daily.temperature_2m_max?.[0] ?? current_weather.temperature;
  const minTemp = daily.temperature_2m_min?.[0] ?? current_weather.temperature;

  const sunriseTime = daily.sunrise?.[0]
    ? new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--:--";
  const sunsetTime = daily.sunset?.[0]
    ? new Date(daily.sunset[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "--:--";

  return (
    <div className="relative overflow-hidden rounded-sm bg-[#0A0D14] border border-white/10 p-6 sm:p-8 text-[#E0E2E6] shadow-2xl flex flex-col justify-between h-full space-y-6">
      {/* Editorial Header Tag */}
      <div>
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-white">
              {city.name}
            </h2>
            <p className="text-[10px] tracking-[0.35em] uppercase text-[#6A7180] font-mono mt-1">
              {city.latitude.toFixed(4)}° N, {city.longitude.toFixed(4)}° E {city.country ? `• ${city.country}` : ""}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#6A7180] block font-mono">
              Observation
            </span>
            <span className="text-xs font-mono text-white font-bold flex items-center justify-end space-x-1.5 mt-0.5">
              <IconComponent className="w-4 h-4 text-slate-300" />
              <span>{weatherInfo.label}</span>
            </span>
          </div>
        </div>

        {/* Large Editorial Temperature Display */}
        <div className="py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div className="relative">
            <div className="flex items-baseline">
              <span className="text-[90px] sm:text-[120px] font-light leading-none tracking-tighter -ml-2 text-white font-sans">
                {Math.round(current_weather.temperature)}°
              </span>
              <span className="text-2xl font-mono text-[#6A7180] ml-2">{unitSymbol}</span>
            </div>
            <p className="text-2xl sm:text-3xl font-light italic font-serif text-[#C4C7D0] -mt-2">
              {weatherInfo.label}
            </p>
          </div>

          <div className="flex sm:flex-col items-start sm:items-end justify-between font-mono text-xs text-[#6A7180] space-y-1">
            <div>
              Feels Like: <span className="text-white font-bold">{Math.round(current_weather.apparent_temperature ?? current_weather.temperature)}°</span>
            </div>
            <div className="flex space-x-2">
              <span>High: <strong className="text-white">{Math.round(maxTemp)}°</strong></span>
              <span>•</span>
              <span>Low: <strong className="text-slate-400">{Math.round(minTemp)}°</strong></span>
            </div>
          </div>
        </div>

        {/* Editorial Metrics Table / Lines */}
        <div className="space-y-3 pt-2">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6A7180]">Wind Velocity</span>
            <span className="text-xs font-mono text-white">
              {current_weather.windspeed} {speedUnit} ({current_weather.winddirection}°)
            </span>
          </div>

          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6A7180]">Precipitation Risk</span>
            <span className="text-xs font-mono text-white">
              {current_weather.precipitation_probability ?? 0}%
            </span>
          </div>

          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6A7180]">Solar UV Exposure</span>
            <span className="text-xs font-mono text-white">
              Index {current_weather.uv_index ?? 3} ({ (current_weather.uv_index ?? 3) >= 8 ? "Very High" : (current_weather.uv_index ?? 3) >= 6 ? "High" : "Moderate" })
            </span>
          </div>

          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6A7180]">Sun Schedule</span>
            <span className="text-xs font-mono text-white">
              {sunriseTime} ↑ / {sunsetTime} ↓
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
