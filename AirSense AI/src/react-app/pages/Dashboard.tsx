import { useState, useEffect } from "react";
import { MapPin, Loader2, RefreshCw, Wind } from "lucide-react";
import AirQualityMap from "@/react-app/components/AirQualityMap";
import AirQualityCard from "@/react-app/components/AirQualityCard";
import HealthRecommendations from "@/react-app/components/HealthRecommendations";
import ForecastChart from "@/react-app/components/ForecastChart";
import UserPreferences from "@/react-app/components/UserPreferences";
import { type GetAirQualityResponse } from "@/shared/types";

interface UserPrefs {
  hasCondition: boolean;
  conditionType?: string;
  notificationThreshold: number;
}

export default function Dashboard() {
  const [airQualityData, setAirQualityData] = useState<GetAirQualityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userPreferences, setUserPreferences] = useState<UserPrefs>({
    hasCondition: false,
    notificationThreshold: 100,
  });

  const fetchAirQuality = async (latitude: number, longitude: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/air-quality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude, longitude }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch air quality data");
      }

      const data = await response.json();
      setAirQualityData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    fetchAirQuality(lat, lng);
  };

  const handleRefresh = () => {
    if (airQualityData?.location) {
      fetchAirQuality(airQualityData.location.latitude, airQualityData.location.longitude);
    }
  };

  const handlePreferencesChange = (preferences: UserPrefs) => {
    setUserPreferences(preferences);
    // In a real app, you'd save this to local storage or a backend
    localStorage.setItem("airSensePreferences", JSON.stringify(preferences));
  };

  // Load preferences from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("airSensePreferences");
    if (saved) {
      try {
        setUserPreferences(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved preferences");
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-500 to-green-500 p-2 rounded-lg">
                <Wind className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AirSense AI</h1>
                <p className="text-sm text-gray-600">Real-time air quality monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleRefresh}
                disabled={loading || !airQualityData}
                className="p-2 bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow disabled:opacity-50"
                title="Refresh Data"
              >
                <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? "animate-spin" : ""}`} />
              </button>
              
              <UserPreferences
                onPreferencesChange={handlePreferencesChange}
                initialPreferences={userPreferences}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Map */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-blue-500" />
                  Interactive Air Quality Map
                </h2>
                {loading && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </div>
                )}
              </div>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-red-700">⚠️ {error}</p>
                </div>
              )}
              
              <AirQualityMap
                onLocationSelect={handleLocationSelect}
                airQualityData={airQualityData || undefined}
              />
              
              <div className="mt-4 text-sm text-gray-600">
                <p>💡 Click anywhere on the map to get air quality data for that location</p>
              </div>
            </div>

            {/* Forecast Chart */}
            {airQualityData?.forecast && airQualityData.forecast.length > 0 && (
              <ForecastChart data={airQualityData.forecast} />
            )}
          </div>

          {/* Right Column - Data & Recommendations */}
          <div className="space-y-6">
            {/* Current Air Quality */}
            {airQualityData && (
              <AirQualityCard
                data={airQualityData.current}
                location={airQualityData.location.name}
              />
            )}

            {/* Health Recommendations */}
            {airQualityData && (
              <HealthRecommendations
                aqi={airQualityData.current.aqi || 0}
                hasCondition={userPreferences.hasCondition}
                conditionType={userPreferences.conditionType}
              />
            )}

            {/* Welcome message when no data */}
            {!airQualityData && !loading && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 text-center">
                <div className="bg-gradient-to-r from-blue-500 to-green-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Wind className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Welcome to AirSense AI</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Get real-time air quality data and personalized health recommendations powered by AI.
                </p>
                <p className="text-xs text-gray-500">
                  Click on the map or allow location access to get started
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
