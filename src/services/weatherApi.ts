import { CityResult, WeatherData, UnitSystem, AIRecommendation } from "../types/weather";

const GEOCODING_BASE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE_URL = "https://api.open-meteo.com/v1/forecast";

export async function searchCities(query: string): Promise<CityResult[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  try {
    const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=10&language=en&format=json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Geocoding search failed with status ${response.status}`);
    }

    const data = await response.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      elevation: item.elevation,
      country_code: item.country_code,
      country: item.country,
      admin1: item.admin1,
      timezone: item.timezone,
    }));
  } catch (error: any) {
    console.error("Geocoding search error:", error);
    throw new Error(
      error.message || "Failed to search city locations. Please check your network connection."
    );
  }
}

export async function fetchWeatherForecast(
  city: CityResult,
  unit: UnitSystem = "celsius"
): Promise<WeatherData> {
  try {
    const tempUnitParam = unit === "fahrenheit" ? "fahrenheit" : "celsius";
    const windUnitParam = unit === "fahrenheit" ? "mph" : "kmh";

    const params = new URLSearchParams({
      latitude: city.latitude.toString(),
      longitude: city.longitude.toString(),
      current_weather: "true",
      hourly:
        "temperature_2m,apparent_temperature,precipitation_probability,weathercode,windspeed_10m,uv_index",
      daily:
        "weathercode,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,windspeed_10m_max,uv_index_max,sunrise,sunset",
      temperature_unit: tempUnitParam,
      windspeed_unit: windUnitParam,
      timezone: "auto",
    });

    const url = `${FORECAST_BASE_URL}?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Weather data request failed with status ${response.status}`);
    }

    const data = await response.json();

    // Enrich current weather with current hourly metric if available
    const currentHourIndex = new Date().getHours();
    const currentEnriched = {
      ...data.current_weather,
      apparent_temperature: data.hourly?.apparent_temperature?.[currentHourIndex] ?? data.current_weather.temperature,
      humidity: data.hourly?.relative_humidity_2m?.[currentHourIndex] ?? 50,
      uv_index: data.hourly?.uv_index?.[currentHourIndex] ?? 3,
      precipitation_probability: data.hourly?.precipitation_probability?.[currentHourIndex] ?? 0,
    };

    return {
      latitude: data.latitude,
      longitude: data.longitude,
      generationtime_ms: data.generationtime_ms,
      utc_offset_seconds: data.utc_offset_seconds,
      timezone: data.timezone,
      timezone_abbreviation: data.timezone_abbreviation,
      elevation: data.elevation,
      current_weather: currentEnriched,
      daily: data.daily,
      hourly: data.hourly,
      city,
      unit,
    };
  } catch (error: any) {
    console.error("Fetch weather forecast error:", error);
    throw new Error(
      error.message || `Failed to retrieve weather forecast for ${city.name}.`
    );
  }
}

export async function fetchAIRecommendation(weatherData: WeatherData): Promise<AIRecommendation> {
  try {
    const response = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: `${weatherData.city.name}${weatherData.city.country ? `, ${weatherData.city.country}` : ""}`,
        current: weatherData.current_weather,
        daily: weatherData.daily,
        hourly: weatherData.hourly,
        unit: weatherData.unit,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI Service HTTP error ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.warn("AI recommendation request failed, fallbacking local heuristics:", err);
    return {
      summary: `Current weather in ${weatherData.city.name} shows ${weatherData.current_weather.temperature}°${weatherData.unit === "fahrenheit" ? "F" : "C"}.`,
      recommendations: [
        "Check local conditions before heading outdoors.",
        "Keep hydrated and dress appropriately for current temperatures.",
      ],
      clothingAdvice: "Layer according to current temperature.",
      activityScore: 7,
      healthAlerts: [],
      isAiGenerated: false,
    };
  }
}
