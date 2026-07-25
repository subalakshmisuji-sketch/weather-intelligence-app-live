import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Bar,
  ComposedChart,
} from "recharts";
import { Thermometer, CloudRain, Clock, Calendar } from "lucide-react";
import { WeatherData } from "../types/weather";
import { getWeatherCodeInfo } from "../utils/weatherCodes";

interface TemperatureTrendChartProps {
  weather: WeatherData;
}

export const TemperatureTrendChart: React.FC<TemperatureTrendChartProps> = ({ weather }) => {
  const [viewMode, setViewMode] = useState<"24h" | "7d">("24h");
  const { hourly, daily, unit } = weather;
  const unitSymbol = unit === "fahrenheit" ? "°F" : "°C";

  // Prepare 24-hour chart data
  const hourlyChartData = hourly.time.slice(0, 24).map((timeStr, idx) => {
    const dateObj = new Date(timeStr);
    const timeLabel = dateObj.toLocaleTimeString([], { hour: "numeric" });
    return {
      time: timeLabel,
      temp: Math.round(hourly.temperature_2m[idx]),
      feelsLike: Math.round(hourly.apparent_temperature[idx]),
      rainProb: hourly.precipitation_probability[idx] || 0,
      code: hourly.weathercode[idx],
    };
  });

  // Prepare 7-day chart data
  const dailyChartData = daily.time.map((timeStr, idx) => {
    const dateObj = new Date(timeStr);
    const dayLabel = idx === 0 ? "Today" : dateObj.toLocaleDateString([], { weekday: "short" });
    return {
      time: dayLabel,
      maxTemp: Math.round(daily.temperature_2m_max[idx]),
      minTemp: Math.round(daily.temperature_2m_min[idx]),
      rainProb: daily.precipitation_probability_max?.[idx] || 0,
      code: daily.weathercode[idx],
    };
  });

  return (
    <div className="rounded-sm bg-[#0A0D14] border border-white/10 p-6 sm:p-8 text-[#E0E2E6] shadow-2xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-xs uppercase tracking-[0.3em] text-white font-mono">
              Temperature Variance & Precipitation Curve
            </h3>
          </div>
        </div>

        {/* View Switcher: 24-Hour vs 7-Day */}
        <div className="flex items-center bg-white/5 border border-white/10 p-0.5 rounded-xs space-x-1 font-mono text-xs">
          <button
            onClick={() => setViewMode("24h")}
            className={`flex items-center space-x-1 px-3 py-1 rounded-xs font-bold uppercase tracking-wider transition-all ${
              viewMode === "24h"
                ? "bg-white text-black font-extrabold shadow-sm"
                : "text-[#6A7180] hover:text-white"
            }`}
          >
            <Clock className="w-3 h-3" />
            <span>24-Hour</span>
          </button>
          <button
            onClick={() => setViewMode("7d")}
            className={`flex items-center space-x-1 px-3 py-1 rounded-xs font-bold uppercase tracking-wider transition-all ${
              viewMode === "7d"
                ? "bg-white text-black font-extrabold shadow-sm"
                : "text-[#6A7180] hover:text-white"
            }`}
          >
            <Calendar className="w-3 h-3" />
            <span>7-Day</span>
          </button>
        </div>
      </div>

      {/* Recharts Graphical Chart Area */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === "24h" ? (
            <ComposedChart data={hourlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                stroke="#6A7180"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              />
              <YAxis
                stroke="#6A7180"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                unit={unitSymbol}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#0A0D14] border border-white/20 p-3 rounded-xs text-xs font-mono space-y-1 shadow-2xl text-[#E0E2E6]">
                        <div className="font-bold uppercase tracking-widest text-white">{label} Observation</div>
                        <div>Temperature: <strong className="text-white">{data.temp}{unitSymbol}</strong></div>
                        <div>Feels Like: {data.feelsLike}{unitSymbol}</div>
                        <div>Precipitation: {data.rainProb}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="rainProb" fill="#ffffff" opacity={0.15} radius={[0, 0, 0, 0]} barSize={8} />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#ffffff"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
            </ComposedChart>
          ) : (
            <ComposedChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="maxGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                stroke="#6A7180"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              />
              <YAxis
                stroke="#6A7180"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                unit={unitSymbol}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#0A0D14] border border-white/20 p-3 rounded-xs text-xs font-mono space-y-1 shadow-2xl text-[#E0E2E6]">
                        <div className="font-bold uppercase tracking-widest text-white">{label} Range</div>
                        <div>Max High: <strong className="text-white">{data.maxTemp}{unitSymbol}</strong></div>
                        <div>Min Low: <span className="text-slate-400">{data.minTemp}{unitSymbol}</span></div>
                        <div>Rain Prob: {data.rainProb}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="rainProb" fill="#ffffff" opacity={0.15} radius={[0, 0, 0, 0]} barSize={10} />
              <Area
                type="monotone"
                dataKey="maxTemp"
                stroke="#ffffff"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#maxGradient)"
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Hourly Scannable Timeline */}
      <div className="space-y-2 pt-2 border-t border-white/10 font-mono">
        <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6A7180]">
          Hourly Timeline
        </h4>
        <div className="flex space-x-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          {hourlyChartData.map((hour, idx) => {
            const codeInfo = getWeatherCodeInfo(hour.code, 1);
            const HourIcon = codeInfo.icon;
            return (
              <div
                key={idx}
                className="shrink-0 w-20 p-2.5 rounded-xs bg-white/[0.02] border border-white/10 hover:border-white/30 text-center space-y-1 transition-all"
              >
                <div className="text-[10px] font-semibold text-[#6A7180] uppercase">{hour.time}</div>
                <div className="flex justify-center text-white py-1">
                  <HourIcon className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-white">
                  {hour.temp}{unitSymbol}
                </div>
                {hour.rainProb > 0 && (
                  <div className="text-[9px] text-[#6A7180]">
                    {hour.rainProb}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
