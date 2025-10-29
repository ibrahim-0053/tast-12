import { useState, useEffect } from "react";
import { Heart, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { type GetHealthRecommendationResponse } from "@/shared/types";

interface HealthRecommendationsProps {
  aqi: number;
  hasCondition?: boolean;
  conditionType?: string;
}

export default function HealthRecommendations({ aqi, hasCondition = false, conditionType }: HealthRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<GetHealthRecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/health-recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            aqi,
            has_condition: hasCondition,
            condition_type: conditionType,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setRecommendations(data);
        }
      } catch (error) {
        console.error("Failed to fetch recommendations:", error);
      } finally {
        setLoading(false);
      }
    };

    if (aqi > 0) {
      fetchRecommendations();
    }
  }, [aqi, hasCondition, conditionType]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center space-x-2 mb-4">
          <Heart className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold text-gray-800">Health Recommendations</h3>
        </div>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (!recommendations) {
    return null;
  }

  const getSeverityIcon = (level: string) => {
    switch (level) {
      case "high":
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case "medium":
        return <Info className="w-5 h-5 text-yellow-500" />;
      case "low":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getSeverityColor = (level: string) => {
    switch (level) {
      case "high":
        return "border-red-200 bg-red-50";
      case "medium":
        return "border-yellow-200 bg-yellow-50";
      case "low":
        return "border-green-200 bg-green-50";
      default:
        return "border-blue-200 bg-blue-50";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center space-x-2 mb-4">
        <Heart className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold text-gray-800">Health Recommendations</h3>
      </div>

      <div className={`p-4 rounded-lg border-2 ${getSeverityColor(recommendations.severity_level)} mb-4`}>
        <div className="flex items-start space-x-3">
          {getSeverityIcon(recommendations.severity_level)}
          <div>
            <p className="font-medium text-gray-800">{recommendations.recommendation}</p>
            {hasCondition && (
              <p className="text-sm text-gray-600 mt-1">
                ⚕️ Personalized for {conditionType || "respiratory condition"}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-medium text-gray-700">Recommended Actions:</h4>
        <ul className="space-y-2">
          {recommendations.tips.map((tip, index) => (
            <li key={index} className="flex items-start space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-700">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500">
          💡 Recommendations are AI-generated and personalized based on current air quality conditions.
          Always consult healthcare professionals for medical advice.
        </p>
      </div>
    </div>
  );
}
