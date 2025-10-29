import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { Icon } from "leaflet";
import { getAQILevel, type GetAirQualityResponse } from "@/shared/types";

interface AirQualityMapProps {
  onLocationSelect: (lat: number, lng: number) => void;
  airQualityData?: GetAirQualityResponse;
}

// Custom marker icon based on AQI level
const createAQIIcon = (aqi: number) => {
  const level = getAQILevel(aqi);
  return new Icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="${level.color}" stroke="white" stroke-width="2"/>
        <text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">${aqi}</text>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

function LocationMarker({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationSelect(lat, lng);
    },
    locationfound(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationSelect(lat, lng);
      map.flyTo([lat, lng], 13);
    },
  });

  useEffect(() => {
    map.locate();
  }, [map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>You are here</Popup>
    </Marker>
  );
}

export default function AirQualityMap({ onLocationSelect, airQualityData }: AirQualityMapProps) {
  const [center, setCenter] = useState<[number, number]>([40.7128, -74.0060]); // Default to NYC

  useEffect(() => {
    if (airQualityData?.location) {
      setCenter([airQualityData.location.latitude, airQualityData.location.longitude]);
    }
  }, [airQualityData]);

  return (
    <div className="h-96 w-full rounded-xl overflow-hidden shadow-lg">
      <MapContainer 
        center={center} 
        zoom={10} 
        className="h-full w-full"
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <LocationMarker onLocationSelect={onLocationSelect} />
        
        {airQualityData && (
          <Marker 
            position={[airQualityData.location.latitude, airQualityData.location.longitude]}
            icon={createAQIIcon(airQualityData.current.aqi || 0)}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-lg">{airQualityData.location.name}</h3>
                <p className="text-sm text-gray-600">
                  AQI: {airQualityData.current.aqi} ({airQualityData.current.quality_level})
                </p>
                <div className="mt-2 text-xs">
                  <p>PM2.5: {airQualityData.current.pm25?.toFixed(1)} μg/m³</p>
                  <p>PM10: {airQualityData.current.pm10?.toFixed(1)} μg/m³</p>
                </div>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
