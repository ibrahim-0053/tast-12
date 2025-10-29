import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { format } from "date-fns";
import { getAQILevel, type AirQualityDataType } from "@/shared/types";

interface ForecastChartProps {
  data: AirQualityDataType[];
}

export default function ForecastChart({ data }: ForecastChartProps) {
  const chartData = data.map(item => ({
    date: format(new Date(item.recorded_at), "MMM dd"),
    aqi: item.aqi || 0,
    pm25: item.pm25 || 0,
    fullDate: item.recorded_at,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const aqi = payload[0].value;
      const aqiLevel = getAQILevel(aqi);
      
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-medium">{label}</p>
          <div className="flex items-center space-x-2 mt-1">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: aqiLevel.color }}
            />
            <span className="text-sm">AQI: {aqi} ({aqiLevel.label})</span>
          </div>
          {payload[1] && (
            <p className="text-sm text-gray-600 mt-1">
              PM2.5: {payload[1].value.toFixed(1)} μg/m³
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">7-Day Air Quality Forecast</h3>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
              label={{ value: 'AQI', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Reference lines for AQI levels */}
            <ReferenceLine y={50} stroke="#00e400" strokeDasharray="2 2" strokeOpacity={0.5} />
            <ReferenceLine y={100} stroke="#ffff00" strokeDasharray="2 2" strokeOpacity={0.5} />
            <ReferenceLine y={150} stroke="#ff7e00" strokeDasharray="2 2" strokeOpacity={0.5} />
            <ReferenceLine y={200} stroke="#ff0000" strokeDasharray="2 2" strokeOpacity={0.5} />
            
            <Line
              type="monotone"
              dataKey="aqi"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2, fill: "white" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-green-400"></div>
          <span>Good (0-50)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
          <span>Moderate (51-100)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-orange-400"></div>
          <span>Unhealthy for Sensitive (101-150)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-red-400"></div>
          <span>Unhealthy (151+)</span>
        </div>
      </div>
    </div>
  );
}
