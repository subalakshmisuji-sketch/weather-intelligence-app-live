export type UnitSystem = "celsius" | "fahrenheit";

export interface CityResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string; // State / Region
  timezone?: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  is_day: number;
  // Enriched metrics from hourly current
  apparent_temperature?: number;
  humidity?: number;
  uv_index?: number;
  precipitation_probability?: number;
}

export interface DailyForecast {
  time: string[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max?: number[];
  apparent_temperature_min?: number[];
  precipitation_sum?: number[];
  precipitation_probability_max?: number[];
  windspeed_10m_max?: number[];
  uv_index_max?: number[];
  sunrise?: string[];
  sunset?: string[];
}

export interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  weathercode: number[];
  windspeed_10m: number[];
  uv_index: number[];
}

export interface WeatherData {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_weather: CurrentWeather;
  daily: DailyForecast;
  hourly: HourlyForecast;
  city: CityResult;
  unit: UnitSystem;
}

export interface AIRecommendation {
  summary: string;
  recommendations: string[];
  clothingAdvice: string;
  activityScore: number;
  healthAlerts: string[];
  isAiGenerated?: boolean;
}
