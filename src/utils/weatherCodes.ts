import {
  Sun,
  SunDim,
  Cloud,
  CloudSun,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Sparkles,
  LucideIcon,
} from "lucide-react";

export interface WeatherCodeInfo {
  label: string;
  icon: LucideIcon;
  gradient: string;
  cardBg: string;
  badgeBg: string;
  badgeText: string;
  description: string;
}

export function getWeatherCodeInfo(code: number, isDay = 1): WeatherCodeInfo {
  switch (code) {
    case 0:
      return {
        label: isDay ? "Clear Sky" : "Clear Night",
        icon: Sun,
        gradient: isDay
          ? "from-amber-400 via-orange-400 to-sky-500"
          : "from-slate-900 via-indigo-950 to-purple-950",
        cardBg: "bg-amber-500/10 border-amber-500/20",
        badgeBg: "bg-amber-100 dark:bg-amber-900/40",
        badgeText: "text-amber-800 dark:text-amber-200",
        description: "Optimal sunshine and crisp visibility.",
      };
    case 1:
      return {
        label: "Mainly Clear",
        icon: SunDim,
        gradient: "from-sky-400 via-blue-400 to-indigo-500",
        cardBg: "bg-sky-500/10 border-sky-500/20",
        badgeBg: "bg-sky-100 dark:bg-sky-900/40",
        badgeText: "text-sky-800 dark:text-sky-200",
        description: "Mostly clear with pleasant light breeze.",
      };
    case 2:
      return {
        label: "Partly Cloudy",
        icon: CloudSun,
        gradient: "from-blue-400 via-sky-500 to-slate-600",
        cardBg: "bg-blue-500/10 border-blue-500/20",
        badgeBg: "bg-blue-100 dark:bg-blue-900/40",
        badgeText: "text-blue-800 dark:text-blue-200",
        description: "Scattered clouds with filtered sunlight.",
      };
    case 3:
      return {
        label: "Overcast",
        icon: Cloud,
        gradient: "from-slate-500 via-slate-600 to-gray-700",
        cardBg: "bg-slate-500/10 border-slate-500/20",
        badgeBg: "bg-slate-100 dark:bg-slate-800",
        badgeText: "text-slate-800 dark:text-slate-200",
        description: "Dense cloud cover shielding direct sun.",
      };
    case 45:
    case 48:
      return {
        label: "Foggy",
        icon: CloudFog,
        gradient: "from-slate-400 via-gray-500 to-zinc-600",
        cardBg: "bg-zinc-500/10 border-zinc-500/20",
        badgeBg: "bg-zinc-100 dark:bg-zinc-800",
        badgeText: "text-zinc-800 dark:text-zinc-200",
        description: "Reduced visibility due to mist and rime fog.",
      };
    case 51:
    case 53:
    case 55:
      return {
        label: "Drizzle",
        icon: CloudDrizzle,
        gradient: "from-teal-400 via-cyan-600 to-blue-700",
        cardBg: "bg-cyan-500/10 border-cyan-500/20",
        badgeBg: "bg-cyan-100 dark:bg-cyan-900/40",
        badgeText: "text-cyan-800 dark:text-cyan-200",
        description: "Light misting drizzle throughout the day.",
      };
    case 56:
    case 57:
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        icon: CloudDrizzle,
        gradient: "from-indigo-400 via-sky-600 to-blue-900",
        cardBg: "bg-indigo-500/10 border-indigo-500/20",
        badgeBg: "bg-indigo-100 dark:bg-indigo-900/40",
        badgeText: "text-indigo-800 dark:text-indigo-200",
        description: "Freezing precipitation forming icy surfaces.",
      };
    case 61:
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return {
        label: "Rain Showers",
        icon: CloudRain,
        gradient: "from-blue-600 via-sky-700 to-slate-800",
        cardBg: "bg-blue-600/10 border-blue-600/20",
        badgeBg: "bg-blue-100 dark:bg-blue-900/40",
        badgeText: "text-blue-800 dark:text-blue-200",
        description: "Steady rainfall and occasional downpours.",
      };
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return {
        label: "Snowfall",
        icon: CloudSnow,
        gradient: "from-blue-300 via-sky-400 to-indigo-600",
        cardBg: "bg-sky-400/10 border-sky-400/20",
        badgeBg: "bg-sky-100 dark:bg-sky-900/40",
        badgeText: "text-sky-800 dark:text-sky-200",
        description: "Crisp snowfall and winter precipitation.",
      };
    case 95:
    case 96:
    case 99:
      return {
        label: "Thunderstorm",
        icon: CloudLightning,
        gradient: "from-purple-900 via-indigo-900 to-slate-900",
        cardBg: "bg-purple-500/10 border-purple-500/20",
        badgeBg: "bg-purple-100 dark:bg-purple-900/40",
        badgeText: "text-purple-800 dark:text-purple-200",
        description: "Severe atmospheric instability with lightning.",
      };
    default:
      return {
        label: "Variable Weather",
        icon: Sparkles,
        gradient: "from-blue-500 via-indigo-600 to-slate-700",
        cardBg: "bg-blue-500/10 border-blue-500/20",
        badgeBg: "bg-blue-100 dark:bg-blue-900/40",
        badgeText: "text-blue-800 dark:text-blue-200",
        description: "Mixed atmospheric conditions.",
      };
  }
}
