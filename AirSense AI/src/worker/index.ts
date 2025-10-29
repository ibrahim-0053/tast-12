import { Hono } from "hono";
import { cors } from "hono/cors";
import OpenAI from "openai";
import {
  GetAirQualityRequestSchema,
  GetHealthRecommendationRequestSchema,
  getAQILevel,
} from "@/shared/types";
import type {
  OpenWeatherPollutionResponse,
  OpenWeatherGeoResponse,
  OpenWeatherForecastResponse,
} from "./types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Get air quality data for a location
app.post("/api/air-quality", async (c) => {
  try {
    const body = await c.req.json();
    const { latitude, longitude } = GetAirQualityRequestSchema.parse(body);

    // Get air quality data from OpenWeather API
    const apiKey = c.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      return c.json({ error: "OpenWeather API key not configured" }, 500);
    }

    const response = await fetch(
      `http://api.openweathermap.org/data/2.5/air_pollution?lat=${latitude}&lon=${longitude}&appid=${apiKey}`
    );

    if (!response.ok) {
      throw new Error(`OpenWeather API error: ${response.status}`);
    }

    const data = await response.json() as OpenWeatherPollutionResponse;
    const pollutionData = data.list[0];

    // Convert to our format
    const aqi = pollutionData.main.aqi * 50; // Convert 1-5 scale to AQI
    const components = pollutionData.components;

    const airQualityData = {
      id: 1,
      location_id: 1,
      aqi,
      pm25: components.pm2_5,
      pm10: components.pm10,
      co: components.co,
      no2: components.no2,
      so2: components.so2,
      o3: components.o3,
      quality_level: getAQILevel(aqi).label,
      recorded_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Get location name from reverse geocoding
    const geoResponse = await fetch(
      `http://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${apiKey}`
    );

    let locationName = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
    if (geoResponse.ok) {
      const geoData = await geoResponse.json() as OpenWeatherGeoResponse[];
      if (geoData.length > 0) {
        const place = geoData[0];
        locationName = `${place.name}, ${place.state || place.country}`;
      }
    }

    const location = {
      id: 1,
      name: locationName,
      latitude,
      longitude,
      country: "",
      state: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Generate forecast (mock data for now)
    const forecast = Array.from({ length: 7 }, (_, i) => ({
      ...airQualityData,
      id: i + 2,
      aqi: Math.max(0, aqi + (Math.random() - 0.5) * 40),
      recorded_at: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString(),
    }));

    return c.json({
      location,
      current: airQualityData,
      forecast,
      recommendations: [],
    });
  } catch (error) {
    console.error("Air quality API error:", error);
    return c.json({ error: "Failed to fetch air quality data" }, 500);
  }
});

// Get AI-powered health recommendations
app.post("/api/health-recommendations", async (c) => {
  try {
    const body = await c.req.json();
    const { aqi, has_condition, condition_type } = GetHealthRecommendationRequestSchema.parse(body);

    const openai = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY,
    });

    if (!c.env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    const aqiLevel = getAQILevel(aqi);
    const conditionText = has_condition ? ` with ${condition_type || "respiratory condition"}` : "";

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a health expert providing personalized air quality recommendations. 
          Always provide practical, actionable advice based on current air quality conditions.
          Format your response as JSON with: recommendation (main advice), severity_level (low/medium/high), and tips (array of 3-5 specific actionable tips).`
        },
        {
          role: "user",
          content: `The current Air Quality Index is ${aqi} (${aqiLevel.label}) for someone${conditionText}. 
          Provide personalized health recommendations and safety tips.`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const aiResponse = JSON.parse(response.choices[0].message.content || "{}");

    return c.json({
      recommendation: aiResponse.recommendation || "Stay informed about air quality conditions.",
      severity_level: aiResponse.severity_level || "medium",
      tips: aiResponse.tips || [
        "Check air quality regularly",
        "Stay indoors during poor air quality",
        "Use air purifiers if available"
      ],
    });
  } catch (error) {
    console.error("Health recommendations API error:", error);
    return c.json({ error: "Failed to generate health recommendations" }, 500);
  }
});

// Get air quality forecast predictions using AI
app.post("/api/air-quality-forecast", async (c) => {
  try {
    const body = await c.req.json();
    const { latitude, longitude } = GetAirQualityRequestSchema.parse(body);

    const openai = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY,
    });

    if (!c.env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    // Get weather forecast to help with prediction
    const apiKey = c.env.OPENWEATHER_API_KEY;
    const weatherResponse = await fetch(
      `http://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}`
    );

    let weatherContext = "";
    if (weatherResponse.ok) {
      const weatherData = await weatherResponse.json() as OpenWeatherForecastResponse;
      weatherContext = `Weather forecast: ${weatherData.list.slice(0, 3).map((item) => 
        `${item.weather[0].description}, wind speed: ${item.wind.speed}m/s`
      ).join("; ")}`;
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an environmental scientist predicting air quality trends. 
          Provide realistic AQI predictions for the next 3 days based on weather patterns.
          Format as JSON array with: date, predicted_aqi, confidence_level, factors affecting quality.`
        },
        {
          role: "user",
          content: `Predict air quality for coordinates ${latitude}, ${longitude} for the next 3 days.
          ${weatherContext}
          Consider seasonal patterns, weather conditions, and typical pollution sources.`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.5,
    });

    const aiResponse = JSON.parse(response.choices[0].message.content || "{}");

    return c.json({
      predictions: aiResponse.predictions || [],
      confidence: aiResponse.confidence || "medium",
      factors: aiResponse.factors || ["Weather patterns", "Seasonal trends"],
    });
  } catch (error) {
    console.error("Forecast API error:", error);
    return c.json({ error: "Failed to generate forecast" }, 500);
  }
});

export default app;
