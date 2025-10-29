import { useState } from "react";
import { Settings, User, Heart, Bell } from "lucide-react";

interface UserPreferencesProps {
  onPreferencesChange: (preferences: {
    hasCondition: boolean;
    conditionType?: string;
    notificationThreshold: number;
  }) => void;
  initialPreferences?: {
    hasCondition: boolean;
    conditionType?: string;
    notificationThreshold: number;
  };
}

export default function UserPreferences({ onPreferencesChange, initialPreferences }: UserPreferencesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasCondition, setHasCondition] = useState(initialPreferences?.hasCondition || false);
  const [conditionType, setConditionType] = useState(initialPreferences?.conditionType || "");
  const [notificationThreshold, setNotificationThreshold] = useState(initialPreferences?.notificationThreshold || 100);

  const handleSave = () => {
    onPreferencesChange({
      hasCondition,
      conditionType: hasCondition ? conditionType : undefined,
      notificationThreshold,
    });
    setIsOpen(false);
  };

  const conditionOptions = [
    "Asthma",
    "COPD",
    "Heart Disease",
    "Allergies",
    "Other Respiratory Condition",
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow"
        title="User Preferences"
      >
        <Settings className="w-5 h-5 text-gray-600" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <User className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold text-gray-800">Health Preferences</h3>
            </div>

            <div className="space-y-4">
              {/* Respiratory Condition */}
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={hasCondition}
                    onChange={(e) => setHasCondition(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700 flex items-center">
                    <Heart className="w-4 h-4 mr-1 text-red-500" />
                    I have a respiratory condition
                  </span>
                </label>

                {hasCondition && (
                  <div className="mt-2 ml-6">
                    <select
                      value={conditionType}
                      onChange={(e) => setConditionType(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select condition type</option>
                      {conditionOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Notification Threshold */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Bell className="w-4 h-4 inline mr-1 text-blue-500" />
                  Alert when AQI exceeds: {notificationThreshold}
                </label>
                <input
                  type="range"
                  min="50"
                  max="200"
                  step="10"
                  value={notificationThreshold}
                  onChange={(e) => setNotificationThreshold(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>50 (Good)</span>
                  <span>100 (Moderate)</span>
                  <span>150 (Unhealthy)</span>
                  <span>200 (Very Unhealthy)</span>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSave}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save Preferences
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
