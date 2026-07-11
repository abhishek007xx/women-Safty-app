-- ============================================================
-- SafeHer — Supabase PostGIS Migration
-- Paste this entire file into Supabase SQL Editor and run.
-- ============================================================

-- ============================================================
-- 0. ENABLE PostGIS EXTENSION
-- ============================================================
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================
-- 1. RISK ZONES
-- ============================================================
CREATE TABLE IF NOT EXISTS risk_zones (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  risk_score  INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  type        TEXT NOT NULL DEFAULT 'general',
  geom        GEOMETRY(Polygon, 4326) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_risk_zones_geom ON risk_zones USING GIST (geom);

-- ============================================================
-- 2. SAFE PLACES
-- ============================================================
CREATE TABLE IF NOT EXISTS safe_places (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('police', 'hospital', 'metro')),
  geom        GEOMETRY(Point, 4326) NOT NULL,
  osm_id      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_safe_places_geom ON safe_places USING GIST (geom);
CREATE INDEX idx_safe_places_type ON safe_places (type);

-- ============================================================
-- 3. TRIPS
-- ============================================================
CREATE TABLE IF NOT EXISTS trips (
  id              SERIAL PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  start_lat       FLOAT8 NOT NULL,
  start_lng       FLOAT8 NOT NULL,
  end_lat         FLOAT8 NOT NULL,
  end_lng         FLOAT8 NOT NULL,
  route_polyline  GEOMETRY(LineString, 4326),
  status          TEXT NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'completed', 'emergency', 'cancelled')),
  mode            TEXT NOT NULL DEFAULT 'walk'
                    CHECK (mode IN ('walk', 'cab', 'public_transit')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_trips_user    ON trips (user_id);
CREATE INDEX idx_trips_status  ON trips (status);

-- ============================================================
-- 4. ACTIVE LOCATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS active_locations (
  id          SERIAL PRIMARY KEY,
  trip_id     INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL,
  lat         FLOAT8 NOT NULL,
  lng         FLOAT8 NOT NULL,
  battery     INTEGER CHECK (battery >= 0 AND battery <= 100),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_active_locations_trip ON active_locations (trip_id);
CREATE INDEX idx_active_locations_user ON active_locations (user_id);

-- ============================================================
-- 5. ANOMALIES
-- ============================================================
CREATE TABLE IF NOT EXISTS anomalies (
  id          SERIAL PRIMARY KEY,
  trip_id     INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  type        TEXT NOT NULL
                CHECK (type IN ('route_deviation', 'unexpected_stop', 'offline', 'low_battery')),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved    BOOLEAN NOT NULL DEFAULT false,
  lat         FLOAT8,
  lng         FLOAT8
);

CREATE INDEX idx_anomalies_trip     ON anomalies (trip_id);
CREATE INDEX idx_anomalies_resolved ON anomalies (resolved);

-- ============================================================
-- 6. EMERGENCY CONTACTS
-- ============================================================
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id        SERIAL PRIMARY KEY,
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  phone     TEXT NOT NULL,
  relation  TEXT
);

CREATE INDEX idx_emergency_contacts_user ON emergency_contacts (user_id);

-- ============================================================
-- 7. PostGIS FUNCTION: calculate_route_safety
--    Input:  route geometry (LineString, SRID 4326)
--    Output: integer 0–100 (higher = safer)
-- ============================================================
CREATE OR REPLACE FUNCTION calculate_route_safety(route_geom GEOMETRY)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  route_length_m  FLOAT8;
  total_risk      FLOAT8 := 0;
  zone_rec        RECORD;
  intersection_m  FLOAT8;
  raw_score       FLOAT8;
BEGIN
  -- Total route length in meters
  route_length_m := ST_Length(route_geom::geography);

  -- Guard against zero-length routes
  IF route_length_m < 1 THEN
    RETURN 100;
  END IF;

  -- Sum weighted intersection lengths
  FOR zone_rec IN
    SELECT rz.geom, rz.risk_score
    FROM risk_zones rz
    WHERE ST_Intersects(route_geom, rz.geom)
  LOOP
    intersection_m := ST_Length(
      ST_Intersection(route_geom, zone_rec.geom)::geography
    );
    total_risk := total_risk + (intersection_m * zone_rec.risk_score);
  END LOOP;

  -- Normalise: score = 100 - (weighted_risk / route_length * 100)
  raw_score := 100.0 - ((total_risk / route_length_m) * 100.0);

  RETURN GREATEST(0, LEAST(100, raw_score::INTEGER));
END;
$$;

-- ============================================================
-- 7b. HELPER RPC FUNCTIONS FOR EDGE FUNCTION
-- ============================================================

-- Overload calculate_route_safety to accept GeoJSON text directly
CREATE OR REPLACE FUNCTION calculate_route_safety(route_geojson TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  route_geom GEOMETRY;
BEGIN
  route_geom := ST_SetSRID(ST_GeomFromGeoJSON(route_geojson), 4326);
  RETURN calculate_route_safety(route_geom);
END;
$$;

-- Return risk zones intersecting a route
CREATE OR REPLACE FUNCTION get_intersecting_risk_zones(route_geojson TEXT)
RETURNS TABLE (
  id         INTEGER,
  name       TEXT,
  risk_score INTEGER,
  geojson    TEXT
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  route_geom GEOMETRY;
BEGIN
  route_geom := ST_SetSRID(ST_GeomFromGeoJSON(route_geojson), 4326);

  RETURN QUERY
    SELECT
      rz.id,
      rz.name,
      rz.risk_score,
      ST_AsGeoJSON(rz.geom)::TEXT AS geojson
    FROM risk_zones rz
    WHERE ST_Intersects(rz.geom, route_geom)
    ORDER BY rz.risk_score DESC;
END;
$$;

-- ============================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- risk_zones & safe_places: public read, admin write
ALTER TABLE risk_zones    ENABLE ROW LEVEL SECURITY;
ALTER TABLE safe_places   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read risk_zones"
  ON risk_zones FOR SELECT USING (true);

CREATE POLICY "Anyone can read safe_places"
  ON safe_places FOR SELECT USING (true);

-- trips: users see only their own
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own trips"
  ON trips FOR ALL USING (auth.uid() = user_id);

-- active_locations: users see only their own
ALTER TABLE active_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own locations"
  ON active_locations FOR ALL USING (auth.uid() = user_id);

-- anomalies: users see anomalies for their own trips
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own trip anomalies"
  ON anomalies FOR SELECT
  USING (
    trip_id IN (SELECT id FROM trips WHERE user_id = auth.uid())
  );

CREATE POLICY "System can insert anomalies"
  ON anomalies FOR INSERT WITH CHECK (true);

-- emergency_contacts: users manage their own
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own contacts"
  ON emergency_contacts FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 9. SEED DATA — 25 DELHI RISK ZONES
-- ============================================================
INSERT INTO risk_zones (name, risk_score, type, geom) VALUES
  ('Connaught Place Central', 25, 'commercial',
    ST_GeomFromText('POLYGON((77.213 28.631, 77.215 28.631, 77.215 28.633, 77.213 28.633, 77.213 28.631))', 4326)),

  ('Paharganj Tourist District', 72, 'tourist',
    ST_GeomFromText('POLYGON((77.215 28.643, 77.218 28.643, 77.218 28.646, 77.215 28.646, 77.215 28.643))', 4326)),

  ('Karol Bagh Market', 55, 'commercial',
    ST_GeomFromText('POLYGON((77.188 28.644, 77.192 28.644, 77.192 28.648, 77.188 28.648, 77.188 28.644))', 4326)),

  ('Chandni Chowk Old Delhi', 68, 'heritage',
    ST_GeomFromText('POLYGON((77.228 28.655, 77.232 28.655, 77.232 28.659, 77.228 28.659, 77.228 28.655))', 4326)),

  ('Jama Masjid Surroundings', 65, 'heritage',
    ST_GeomFromText('POLYGON((77.232 28.647, 77.235 28.647, 77.235 28.650, 77.232 28.650, 77.232 28.647))', 4326)),

  ('Lajpat Nagar Central', 35, 'commercial',
    ST_GeomFromText('POLYGON((77.237 28.565, 77.240 28.565, 77.240 28.569, 77.237 28.569, 77.237 28.565))', 4326)),

  ('Saket District Centre', 22, 'commercial',
    ST_GeomFromText('POLYGON((77.213 28.524, 77.216 28.524, 77.216 28.527, 77.213 28.527, 77.213 28.524))', 4326)),

  ('Malviya Nagar', 30, 'residential',
    ST_GeomFromText('POLYGON((77.210 28.535, 77.214 28.535, 77.214 28.539, 77.210 28.539, 77.210 28.535))', 4326)),

  ('Vasant Kunj Sector A', 15, 'residential',
    ST_GeomFromText('POLYGON((77.150 28.540, 77.155 28.540, 77.155 28.545, 77.150 28.545, 77.150 28.540))', 4326)),

  ('Dwarka Sector 10', 28, 'residential',
    ST_GeomFromText('POLYGON((77.070 28.585, 77.075 28.585, 77.075 28.590, 77.070 28.590, 77.070 28.585))', 4326)),

  ('Rohini Sector 7', 42, 'residential',
    ST_GeomFromText('POLYGON((77.120 28.700, 77.125 28.700, 77.125 28.705, 77.120 28.705, 77.120 28.700))', 4326)),

  ('Shahdara Main Market', 58, 'commercial',
    ST_GeomFromText('POLYGON((77.280 28.670, 77.285 28.670, 77.285 28.675, 77.280 28.675, 77.280 28.670))', 4326)),

  ('Badarpur Border', 75, 'border',
    ST_GeomFromText('POLYGON((77.300 28.500, 77.305 28.500, 77.305 28.505, 77.300 28.505, 77.300 28.500))', 4326)),

  ('Okhla Industrial Area', 60, 'industrial',
    ST_GeomFromText('POLYGON((77.270 28.550, 77.275 28.550, 77.275 28.555, 77.270 28.555, 77.270 28.550))', 4326)),

  ('Kalkaji Temple Area', 48, 'heritage',
    ST_GeomFromText('POLYGON((77.255 28.540, 77.260 28.540, 77.260 28.545, 77.255 28.545, 77.255 28.540))', 4326)),

  ('Greater Kailash Enclave', 18, 'residential',
    ST_GeomFromText('POLYGON((77.235 28.540, 77.240 28.540, 77.240 28.545, 77.235 28.545, 77.235 28.540))', 4326)),

  ('Pitampura District', 32, 'residential',
    ST_GeomFromText('POLYGON((77.130 28.690, 77.135 28.690, 77.135 28.695, 77.130 28.695, 77.130 28.690))', 4326)),

  ('Janakpuri District Centre', 38, 'commercial',
    ST_GeomFromText('POLYGON((77.085 28.625, 77.090 28.625, 77.090 28.630, 77.085 28.630, 77.085 28.625))', 4326)),

  ('Rajouri Garden Market', 45, 'commercial',
    ST_GeomFromText('POLYGON((77.120 28.640, 77.125 28.640, 77.125 28.645, 77.120 28.645, 77.120 28.640))', 4326)),

  ('Narela Industrial Zone', 70, 'industrial',
    ST_GeomFromText('POLYGON((77.080 28.800, 77.090 28.800, 77.090 28.810, 77.080 28.810, 77.080 28.800))', 4326)),

  ('Dilshad Garden', 50, 'residential',
    ST_GeomFromText('POLYGON((77.310 28.680, 77.315 28.680, 77.315 28.685, 77.310 28.685, 77.310 28.680))', 4326)),

  ('Anand Vihar ISBT', 62, 'transit',
    ST_GeomFromText('POLYGON((77.315 28.650, 77.320 28.650, 77.320 28.655, 77.315 28.655, 77.315 28.650))', 4326)),

  ('Seelampur Chowk', 65, 'commercial',
    ST_GeomFromText('POLYGON((77.270 28.670, 77.275 28.670, 77.275 28.675, 77.270 28.675, 77.270 28.670))', 4326)),

  ('Uttam Nagar East', 55, 'residential',
    ST_GeomFromText('POLYGON((77.060 28.620, 77.065 28.620, 77.065 28.625, 77.060 28.625, 77.060 28.620))', 4326)),

  ('Jahangirpuri', 68, 'residential',
    ST_GeomFromText('POLYGON((77.160 28.720, 77.165 28.720, 77.165 28.725, 77.160 28.725, 77.160 28.720))', 4326));

-- ============================================================
-- 10. SEED DATA — 60 SAFE PLACES
-- ============================================================

-- ---- 20 Police Stations ----
INSERT INTO safe_places (name, type, geom) VALUES
  ('Connaught Place PS',    'police', ST_SetSRID(ST_MakePoint(77.2183, 28.6324), 4326)),
  ('Parliament Street PS',  'police', ST_SetSRID(ST_MakePoint(77.2150, 28.6224), 4326)),
  ('Lajpat Nagar PS',       'police', ST_SetSRID(ST_MakePoint(77.2430, 28.5678), 4326)),
  ('Saket PS',              'police', ST_SetSRID(ST_MakePoint(77.2165, 28.5245), 4326)),
  ('Malviya Nagar PS',      'police', ST_SetSRID(ST_MakePoint(77.2105, 28.5372), 4326)),
  ('Vasant Kunj PS',        'police', ST_SetSRID(ST_MakePoint(77.1520, 28.5420), 4326)),
  ('Dwarka Sector 11 PS',   'police', ST_SetSRID(ST_MakePoint(77.0720, 28.5870), 4326)),
  ('Rohini Sector 8 PS',    'police', ST_SetSRID(ST_MakePoint(77.1220, 28.7020), 4326)),
  ('Shahdara PS',           'police', ST_SetSRID(ST_MakePoint(77.2820, 28.6720), 4326)),
  ('Badarpur PS',           'police', ST_SetSRID(ST_MakePoint(77.3020, 28.5020), 4326)),
  ('Okhla PS',              'police', ST_SetSRID(ST_MakePoint(77.2720, 28.5520), 4326)),
  ('Kalkaji PS',            'police', ST_SetSRID(ST_MakePoint(77.2575, 28.5425), 4326)),
  ('Greater Kailash PS',    'police', ST_SetSRID(ST_MakePoint(77.2375, 28.5420), 4326)),
  ('Pitampura PS',          'police', ST_SetSRID(ST_MakePoint(77.1320, 28.6920), 4326)),
  ('Janakpuri PS',          'police', ST_SetSRID(ST_MakePoint(77.0875, 28.6275), 4326)),
  ('Rajouri Garden PS',     'police', ST_SetSRID(ST_MakePoint(77.1225, 28.6425), 4326)),
  ('Narela PS',             'police', ST_SetSRID(ST_MakePoint(77.0850, 28.8050), 4326)),
  ('Dilshad Garden PS',     'police', ST_SetSRID(ST_MakePoint(77.3125, 28.6825), 4326)),
  ('Anand Vihar PS',        'police', ST_SetSRID(ST_MakePoint(77.3175, 28.6525), 4326)),
  ('Uttam Nagar PS',        'police', ST_SetSRID(ST_MakePoint(77.0625, 28.6225), 4326));

-- ---- 15 Hospitals ----
INSERT INTO safe_places (name, type, geom) VALUES
  ('AIIMS',                       'hospital', ST_SetSRID(ST_MakePoint(77.2100, 28.5672), 4326)),
  ('Safdarjung Hospital',         'hospital', ST_SetSRID(ST_MakePoint(77.2050, 28.5705), 4326)),
  ('Apollo Sarita Vihar',         'hospital', ST_SetSRID(ST_MakePoint(77.2850, 28.5250), 4326)),
  ('Max Saket',                   'hospital', ST_SetSRID(ST_MakePoint(77.2180, 28.5255), 4326)),
  ('Fortis Vasant Kunj',          'hospital', ST_SetSRID(ST_MakePoint(77.1580, 28.5400), 4326)),
  ('Deen Dayal Upadhyay Hospital','hospital', ST_SetSRID(ST_MakePoint(77.1150, 28.6450), 4326)),
  ('Lok Nayak Hospital',          'hospital', ST_SetSRID(ST_MakePoint(77.2380, 28.6380), 4326)),
  ('G B Pant Hospital',           'hospital', ST_SetSRID(ST_MakePoint(77.2355, 28.6355), 4326)),
  ('Rajiv Gandhi Cancer Rohini',  'hospital', ST_SetSRID(ST_MakePoint(77.1250, 28.7050), 4326)),
  ('Batra Tughlakabad',           'hospital', ST_SetSRID(ST_MakePoint(77.2650, 28.5150), 4326)),
  ('Holy Family Okhla',           'hospital', ST_SetSRID(ST_MakePoint(77.2600, 28.5600), 4326)),
  ('St Stephen''s Hospital',      'hospital', ST_SetSRID(ST_MakePoint(77.2280, 28.6680), 4326)),
  ('BLK Max Rajendra Place',      'hospital', ST_SetSRID(ST_MakePoint(77.1780, 28.6420), 4326)),
  ('Sir Ganga Ram Hospital',      'hospital', ST_SetSRID(ST_MakePoint(77.1905, 28.6385), 4326)),
  ('Moolchand Lajpat Nagar',      'hospital', ST_SetSRID(ST_MakePoint(77.2350, 28.5650), 4326));

-- ---- 25 Metro Stations ----
INSERT INTO safe_places (name, type, geom) VALUES
  ('Rajiv Chowk Metro',           'metro', ST_SetSRID(ST_MakePoint(77.2197, 28.6328), 4326)),
  ('Kashmere Gate Metro',         'metro', ST_SetSRID(ST_MakePoint(77.2280, 28.6675), 4326)),
  ('Central Secretariat Metro',   'metro', ST_SetSRID(ST_MakePoint(77.2119, 28.6147), 4326)),
  ('Chandni Chowk Metro',         'metro', ST_SetSRID(ST_MakePoint(77.2280, 28.6578), 4326)),
  ('Lajpat Nagar Metro',          'metro', ST_SetSRID(ST_MakePoint(77.2430, 28.5695), 4326)),
  ('Saket Metro',                  'metro', ST_SetSRID(ST_MakePoint(77.2185, 28.5220), 4326)),
  ('Malviya Nagar Metro',         'metro', ST_SetSRID(ST_MakePoint(77.2065, 28.5285), 4326)),
  ('Vasant Vihar Metro',          'metro', ST_SetSRID(ST_MakePoint(77.1585, 28.5575), 4326)),
  ('Dwarka Sector 12 Metro',      'metro', ST_SetSRID(ST_MakePoint(77.0425, 28.5875), 4326)),
  ('Rohini East Metro',           'metro', ST_SetSRID(ST_MakePoint(77.1250, 28.6950), 4326)),
  ('Shahdara Metro',              'metro', ST_SetSRID(ST_MakePoint(77.2900, 28.6730), 4326)),
  ('Badarpur Metro',              'metro', ST_SetSRID(ST_MakePoint(77.3030, 28.4930), 4326)),
  ('Okhla NSIC Metro',            'metro', ST_SetSRID(ST_MakePoint(77.2630, 28.5480), 4326)),
  ('Kalkaji Mandir Metro',        'metro', ST_SetSRID(ST_MakePoint(77.2580, 28.5500), 4326)),
  ('Greater Kailash Metro',       'metro', ST_SetSRID(ST_MakePoint(77.2390, 28.5410), 4326)),
  ('Pitampura Metro',             'metro', ST_SetSRID(ST_MakePoint(77.1320, 28.7030), 4326)),
  ('Janakpuri East Metro',        'metro', ST_SetSRID(ST_MakePoint(77.0850, 28.6330), 4326)),
  ('Rajouri Garden Metro',        'metro', ST_SetSRID(ST_MakePoint(77.1230, 28.6430), 4326)),
  ('Dilshad Garden Metro',        'metro', ST_SetSRID(ST_MakePoint(77.3200, 28.6840), 4326)),
  ('Anand Vihar Metro',           'metro', ST_SetSRID(ST_MakePoint(77.3160, 28.6470), 4326)),
  ('Uttam Nagar East Metro',      'metro', ST_SetSRID(ST_MakePoint(77.0580, 28.6240), 4326)),
  ('Jahangirpuri Metro',          'metro', ST_SetSRID(ST_MakePoint(77.1620, 28.7220), 4326)),
  ('Nehru Place Metro',           'metro', ST_SetSRID(ST_MakePoint(77.2500, 28.5500), 4326)),
  ('Huda City Centre Metro',      'metro', ST_SetSRID(ST_MakePoint(77.0720, 28.4590), 4326)),
  ('Noida City Centre Metro',     'metro', ST_SetSRID(ST_MakePoint(77.3560, 28.5740), 4326));

-- ============================================================
-- 11. VERIFICATION QUERIES (optional — run to confirm)
-- ============================================================
-- SELECT count(*) AS risk_zone_count  FROM risk_zones;   -- → 25
-- SELECT count(*) AS safe_place_count FROM safe_places;   -- → 60
-- SELECT type, count(*) FROM safe_places GROUP BY type;
--   police   → 20
--   hospital → 15
--   metro    → 25
--
-- Test route safety function (CP → Lajpat Nagar straight line):
-- SELECT calculate_route_safety(
--   ST_MakeLine(
--     ST_SetSRID(ST_MakePoint(77.2190, 28.6320), 4326),
--     ST_SetSRID(ST_MakePoint(77.2430, 28.5690), 4326)
--   )
-- );
