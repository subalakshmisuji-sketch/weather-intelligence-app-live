import React, { useState } from "react";
import {
  Calendar,
  CloudRain,
  Wind,
  Sun,
  ChevronDown,
  ChevronUp,
  Sunrise,
  Sunset,
  Umbrella,
} from "lucide-react";
import { WeatherData } from "../types/weather";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface SevenDayForecastProps {
  weather: WeatherData;
}

export const SevenDayForecast: React.FC<SevenDayForecastProps> = ({ weather }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const { daily, unit } = weather;
  const unitSymbol = unit === "fahrenheit" ? "°F" : "°C";
  const speedUnit = unit === "fahrenheit" ? "mph" : "km/h";

  // Calculate overall min and max for relative range bar calculation
  const allMax = Math.max(...daily.temperature_2m_max);
  const allMin = Math.min(...daily.temperature_2m_min);
  const totalSpan = Math.max(1, allMax - allMin);

  const toggleExpand = (idx: number) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  return (
    <div className="rounded-sm bg-[#0A0D14] border border-white/10 p-6 sm:p-8 text-[#E0E2E6] shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h3 className="font-bold text-xs uppercase tracking-[0.3em] text-white font-mono">
            7-Day Atmospheric Outlook
          </h3>
        </div>
      </div>

      {/* Daily Cards List */}
      <div className="space-y-2 font-mono">
        {daily.time.map((timeStr, idx) => {
          const dateObj = new Date(timeStr);
          const dayName = idx === 0 ? "Today" : idx === 1 ? "Tomorrow" : dateObj.toLocaleDateString([], { weekday: "short" }).toUpperCase();
          const formattedDate = dateObj.toLocaleDateString([], { month: "short", day: "numeric" }).toUpperCase();

          const maxTemp = Math.round(daily.temperature_2m_max[idx]);
          const minTemp = Math.round(daily.temperature_2m_min[idx]);
          const weatherCode = daily.weathercode[idx];
          const rainProb = daily.precipitation_probability_max?.[idx] ?? 0;
          const rainSum = daily.precipitation_sum?.[idx] ?? 0;
          const maxWind = daily.windspeed_10m_max?.[idx] ?? 0;
          const uvMax = daily.uv_index_max?.[idx] ?? 3;

          const weatherInfo = getWeatherCodeInfo(weatherCode, 1);
          const IconComp = weatherInfo.icon;
          const isExpanded = expandedIndex === idx;

          // Calculate bar offsets
          const leftPercent = Math.max(0, Math.min(100, ((minTemp - allMin) / totalSpan) * 100));
          const widthPercent = Math.max(5, Math.min(100, ((maxTemp - minTemp) / totalSpan) * 100));

          const sunriseTime = daily.sunrise?.[idx]
            ? new Date(daily.sunrise[idx]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "--:--";
          const sunsetTime = daily.sunset?.[idx]
            ? new Date(daily.sunset[idx]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "--:--";

          return (
            <div
              key={timeStr}
              className={`rounded-xs transition-all border ${
                isExpanded
                  ? "bg-white/5 border-white/20"
                  : "bg-white/[0.02] hover:bg-white/5 border-white/10"
              }`}
            >
              {/* Main Card Summary Line */}
              <button
                onClick={() => toggleExpand(idx)}
                className="w-full p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left focus:outline-none"
              >
                {/* Day Name & Date */}
                <div className="w-full sm:w-36 shrink-0">
                  <div className="font-bold text-white text-xs flex items-center space-x-2">
                    <span className="uppercase tracking-widest">{dayName}</span>
                    {idx === 0 && (
                      <span className="px-1 py-0.2 text-[9px] uppercase font-bold rounded-xs bg-white/20 text-white">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#6A7180]">{formattedDate}</div>
                </div>

                {/* Condition Icon & Label */}
                <div className="flex items-center space-x-2.5 w-full sm:w-44 shrink-0">
                  <IconComp className="w-4 h-4 text-slate-300" />
                  <div>
                    <div className="text-xs font-medium text-slate-200 uppercase">
                      {weatherInfo.label}
                    </div>
                    {rainProb > 0 && (
                      <div className="text-[10px] text-[#6A7180]">
                        {rainProb}% rain
                      </div>
                    )}
                  </div>
                </div>

                {/* Relative Temperature Range Bar */}
                <div className="flex-1 w-full flex items-center space-x-3 px-2">
                  <span className="text-xs text-[#6A7180] w-8 text-right font-mono">
                    {minTemp}°
                  </span>

                  <div className="flex-1 h-1 bg-white/10 rounded-none relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 bg-white"
                      style={{
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs font-bold text-white w-8 font-mono">
                    {maxTemp}°
                  </span>
                </div>

                {/* Expand Toggle Chevron */}
                <div className="p-1 text-[#6A7180] hover:text-white shrink-0 hidden sm:block">
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
              </button>

              {/* Detailed Breakdown Drawer */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] font-mono text-[#6A7180]">
                  <div className="p-2.5 rounded-xs bg-white/[0.02] border border-white/5 space-y-1">
                    <div>Max Wind</div>
                    <div className="font-bold text-white">
                      {maxWind} {speedUnit}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xs bg-white/[0.02] border border-white/5 space-y-1">
                    <div>Precipitation</div>
                    <div className="font-bold text-white">
                      {rainSum} mm
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xs bg-white/[0.02] border border-white/5 space-y-1">
                    <div>UV Index</div>
                    <div className="font-bold text-white">
                      {uvMax}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xs bg-white/[0.02] border border-white/5 space-y-1">
                    <div>Sun Cycle</div>
                    <div className="font-bold text-white text-[10px]">
                      {sunriseTime} / {sunsetTime}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
