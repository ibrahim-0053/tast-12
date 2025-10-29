import { getAQILevel, type AirQualityDataType } from "@/shared/types";
import { Wind, Eye } from "lucide-react";

interface AirQualityCardProps {
  data: AirQualityDataType;
  location?: string;
}

export default function AirQualityCard({ data, location }: AirQualityCardProps) {
  const aqiLevel = getAQILevel(data.aqi || 0);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{location || "Current Location"}</h3>
          <p className="text-sm text-gray-500">Air Quality Index</p>
        </div>
        <div className="text-right">
          <div 
            className="text-3xl font-bold text-white px-4 py-2 rounded-lg"
            style={{ backgroundColor: aqiLevel.color }}
          >
            {data.aqi || 0}
          </div>
          <p className="text-xs mt-1 text-gray-600">{aqiLevel.label}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center">
              <Wind className="w-4 h-4 mr-1" />
              PM2.5
            </span>
            <span className="font-medium">{data.pm25?.toFixed(1) || "N/A"} μg/m³</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center">
              <Eye className="w-4 h-4 mr-1" />
              PM10
            </span>
            <span className="font-medium">{data.pm10?.toFixed(1) || "N/A"} μg/m³</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">NO₂</span>
            <span className="font-medium">{data.no2?.toFixed(1) || "N/A"} μg/m³</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">O₃</span>
            <span className="font-medium">{data.o3?.toFixed(1) || "N/A"} μg/m³</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          Last updated: {new Date(data.recorded_at).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}
