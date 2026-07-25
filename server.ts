import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily/safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Fallback Rule-Based Planner when AI key is absent or on error
function generateRuleBasedRecommendations(weatherData: any) {
  const { current, daily, city, unit = "celsius" } = weatherData;
  const temp = current?.temperature ?? 20;
  const wind = current?.windspeed ?? 10;
  const weathercode = current?.weathercode ?? 0;
  const isF = unit === "fahrenheit";
  const tempC = isF ? (temp - 32) * (5 / 9) : temp;

  const recs: string[] = [];
  let clothing = "Comfortable layered clothing.";
  let score = 8;
  let summary = `Expect pleasant conditions in ${city || "your area"}.`;
  let alerts: string[] = [];

  // Weather code interpretation
  // 0: Clear, 1-3: Partly Cloudy, 45,48: Fog, 51-67: Drizzle/Rain, 71-77: Snow, 80-82: Showers, 95-99: Thunderstorm
  const isRain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(weathercode);
  const isSnow = [71, 73, 75, 77, 85, 86].includes(weathercode);
  const isThunderstorm = [95, 96, 99].includes(weathercode);

  if (isRain) {
    recs.push("🌧️ Bring an umbrella or waterproof jacket as rain/showers are expected.");
    recs.push("🚗 Drive carefully on wet roads with reduced tire traction.");
    clothing = "Waterproof rain coat, water-resistant footwear, and an umbrella.";
    score -= 3;
    summary = `Rainy conditions anticipated in ${city || "your area"}. Stay dry!`;
  } else if (isSnow) {
    recs.push("❄️ Bundle up! Snowy conditions ahead — wear warm insulated layers.");
    recs.push("🧤 Wear thermal gloves and non-slip boots for icy footpaths.");
    clothing = "Heavy winter coat, thermal base layers, gloves, and snow boots.";
    score -= 4;
    summary = `Snowy weather expected in ${city || "your location"}. Keep warm!`;
  } else if (weathercode === 0) {
    recs.push("☀️ Bright sunny day! Ideal time for outdoor strolls, cycling, or picnics.");
    recs.push("🕶️ Wear sunglasses and apply SPF 30+ sunscreen if out during peak afternoon.");
    clothing = "Light breathable cotton or linen fabrics with UV sunglasses.";
    score = 9;
    summary = `Glorious clear skies and sunshine ahead in ${city || "your city"}.`;
  } else {
    recs.push("🌤️ Mild partly cloudy weather. Great conditions for general outdoor plans.");
    clothing = "Light jacket or sweater over a casual shirt.";
    summary = `Comfortable, moderate weather conditions in ${city || "your area"}.`;
  }

  if (tempC > 30) {
    recs.push("💧 Stay well-hydrated! Avoid intense physical outdoor activity around mid-day.");
    clothing = "Lightweight, moisture-wicking summer clothes, hat, and sunglasses.";
    alerts.push("High heat warning: Seek shade and keep cool.");
    if (score > 6) score = 6;
  } else if (tempC < 5) {
    recs.push("🧣 Cold temperatures! Keep thermal gloves and a warm beanie handy.");
    alerts.push("Chilly conditions: Guard against wind chill.");
    if (score > 6) score = 6;
  }

  if (wind > 30) {
    recs.push("💨 Gusty winds above 30 km/h — secure loose items outdoors and hold umbrellas tight.");
    alerts.push("Wind advisory: Expect strong gusts.");
  }

  if (isThunderstorm) {
    recs.push("⚡ Thunderstorm danger — minimize outdoor trips and seek indoors during lightning.");
    alerts.push("Severe Weather Alert: Lightning and thunderstorms probable.");
    score = 3;
  }

  return {
    summary,
    recommendations: recs,
    clothingAdvice: clothing,
    activityScore: Math.max(1, Math.min(10, score)),
    healthAlerts: alerts,
    isAiGenerated: false,
  };
}

// API Route for AI Smart Weather Planning
app.post("/api/recommendations", async (req, res) => {
  try {
    const { city, current, daily, hourly, unit = "celsius" } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.json(generateRuleBasedRecommendations(req.body));
    }

    const prompt = `You are an expert Weather Intelligence & Smart Planning AI Assistant.
Analyze the following weather details for ${city || "the target city"}:

- Current Temperature: ${current?.temperature}° (${unit})
- Wind Speed: ${current?.windspeed} km/h
- Weather Code: ${current?.weathercode}
- Daily Highs: ${daily?.temperature_2m_max?.slice(0, 3)?.join(", ")}°
- Daily Lows: ${daily?.temperature_2m_min?.slice(0, 3)?.join(", ")}°

Return a strict valid JSON object with the following fields (NO markdown fences or extra text):
{
  "summary": "Concise 1-2 sentence executive overview of weather outlook and vibe.",
  "recommendations": ["4 specific, actionable tips for clothing, travel, outdoor plans, and umbrella/gear needs."],
  "clothingAdvice": "Detailed, stylish outfit and layering suggestions.",
  "activityScore": 8, // Integer 1-10 rating outdoor feasibility
  "healthAlerts": ["Any UV, temperature, wind, or storm alerts or empty array"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text?.trim() || "";
    try {
      const parsed = JSON.parse(responseText);
      return res.json({
        ...parsed,
        isAiGenerated: true,
      });
    } catch (parseError) {
      console.warn("Failed to parse Gemini JSON output, using rule-based fallback:", responseText);
      return res.json(generateRuleBasedRecommendations(req.body));
    }
  } catch (err) {
    console.error("Error generating weather recommendations:", err);
    return res.json(generateRuleBasedRecommendations(req.body));
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
