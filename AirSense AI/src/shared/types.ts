import z from "zod";

// Location schemas
export const LocationSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  state: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type LocationType = z.infer<typeof LocationSchema>;

// Air Quality schemas
export const AirQualityDataSchema = z.object({
  id: z.number(),
  location_id: z.number(),
  aqi: z.number().optional(),
  pm25: z.number().optional(),
  pm10: z.number().optional(),
  co: z.number().optional(),
  no2: z.number().optional(),
  so2: z.number().optional(),
  o3: z.number().optional(),
  quality_level: z.string().optional(),
  recorded_at: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type AirQualityDataType = z.infer<typeof AirQualityDataSchema>;

// User Preferences schemas
export const UserPreferencesSchema = z.object({
  id: z.number(),
  user_id: z.string().optional(),
  location_id: z.number().optional(),
  has_respiratory_condition: z.boolean(),
  condition_type: z.string().optional(),
  notification_threshold: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserPreferencesType = z.infer<typeof UserPreferencesSchema>;

// Health Recommendations schemas
export const HealthRecommendationSchema = z.object({
  id: z.number(),
  aqi_range_min: z.number(),
  aqi_range_max: z.number(),
  has_condition: z.boolean(),
  recommendation: z.string(),
  severity_level: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type HealthRecommendationType = z.infer<typeof HealthRecommendationSchema>;

// API request/response schemas
export const GetAirQualityRequestSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});

export const GetAirQualityResponseSchema = z.object({
  location: LocationSchema,
  current: AirQualityDataSchema,
  forecast: z.array(AirQualityDataSchema),
  recommendations: z.array(HealthRecommendationSchema),
});

export const GetHealthRecommendationRequestSchema = z.object({
  aqi: z.number(),
  has_condition: z.boolean(),
  condition_type: z.string().optional(),
});

export const GetHealthRecommendationResponseSchema = z.object({
  recommendation: z.string(),
  severity_level: z.string(),
  tips: z.array(z.string()),
});

// Export types
export type GetAirQualityRequest = z.infer<typeof GetAirQualityRequestSchema>;
export type GetAirQualityResponse = z.infer<typeof GetAirQualityResponseSchema>;
export type GetHealthRecommendationRequest = z.infer<typeof GetHealthRecommendationRequestSchema>;
export type GetHealthRecommendationResponse = z.infer<typeof GetHealthRecommendationResponseSchema>;

// Air Quality Index levels
export const AQI_LEVELS = {
  GOOD: { min: 0, max: 50, label: "Good", color: "#00e400" },
  MODERATE: { min: 51, max: 100, label: "Moderate", color: "#ffff00" },
  UNHEALTHY_SENSITIVE: { min: 101, max: 150, label: "Unhealthy for Sensitive Groups", color: "#ff7e00" },
  UNHEALTHY: { min: 151, max: 200, label: "Unhealthy", color: "#ff0000" },
  VERY_UNHEALTHY: { min: 201, max: 300, label: "Very Unhealthy", color: "#8f3f97" },
  HAZARDOUS: { min: 301, max: 500, label: "Hazardous", color: "#7e0023" },
} as const;

export function getAQILevel(aqi: number) {
  if (aqi <= 50) return AQI_LEVELS.GOOD;
  if (aqi <= 100) return AQI_LEVELS.MODERATE;
  if (aqi <= 150) return AQI_LEVELS.UNHEALTHY_SENSITIVE;
  if (aqi <= 200) return AQI_LEVELS.UNHEALTHY;
  if (aqi <= 300) return AQI_LEVELS.VERY_UNHEALTHY;
  return AQI_LEVELS.HAZARDOUS;
}
