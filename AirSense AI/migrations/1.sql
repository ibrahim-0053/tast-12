
CREATE TABLE locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  country TEXT,
  state TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE air_quality_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  location_id INTEGER NOT NULL,
  aqi INTEGER,
  pm25 REAL,
  pm10 REAL,
  co REAL,
  no2 REAL,
  so2 REAL,
  o3 REAL,
  quality_level TEXT,
  recorded_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  location_id INTEGER,
  has_respiratory_condition BOOLEAN DEFAULT 0,
  condition_type TEXT,
  notification_threshold INTEGER DEFAULT 100,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE health_recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  aqi_range_min INTEGER NOT NULL,
  aqi_range_max INTEGER NOT NULL,
  has_condition BOOLEAN NOT NULL,
  recommendation TEXT NOT NULL,
  severity_level TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_air_quality_location_time ON air_quality_data(location_id, recorded_at);
CREATE INDEX idx_locations_coords ON locations(latitude, longitude);
CREATE INDEX idx_user_preferences_user ON user_preferences(user_id);
