-- 1. જૂના અધૂરા ટેબલ્સ સાફ કરો
DROP TABLE IF EXISTS bookings, vehicles, parking_slots, ev_stations, notifications, violations, locations, pricing_rates, system_settings, users CASCADE;

-- 2. Users ટેબલ (Register, Login, Admin, Operator)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(30) DEFAULT '',
  password_hash TEXT NOT NULL,
  role VARCHAR(30) DEFAULT 'user',
  is_blocked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. Vehicles ટેબલ (My Vehicles)
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  plate_number VARCHAR(30) NOT NULL,
  model VARCHAR(100) NOT NULL,
  vehicle_type VARCHAR(30) DEFAULT 'Car',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. Locations ટેબલ (Parking Locations)
CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address TEXT NOT NULL,
  total_slots INTEGER DEFAULT 1000,
  status VARCHAR(30) DEFAULT 'Active',
  closing_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 5. Parking Slots ટેબલ (Live Slots)
CREATE TABLE parking_slots (
  id SERIAL PRIMARY KEY,
  location_id INTEGER DEFAULT 1,
  slot_number VARCHAR(30) UNIQUE NOT NULL,
  slot_type VARCHAR(30) DEFAULT 'Car',
  is_ev BOOLEAN DEFAULT FALSE,
  status VARCHAR(30) DEFAULT 'available',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 6. Bookings ટેબલ (Book Parking, Active Sessions, Vehicle Exit)
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER DEFAULT 1,
  booking_code VARCHAR(50) UNIQUE,
  ticket_id VARCHAR(50),
  user_email VARCHAR(150) DEFAULT '',
  owner_name VARCHAR(150) DEFAULT '',
  location VARCHAR(150) DEFAULT 'Central Mall Parking',
  slot_number VARCHAR(30) NOT NULL,
  slot_code VARCHAR(30),
  plate_number VARCHAR(30) NOT NULL,
  vehicle_number VARCHAR(30),
  category VARCHAR(50) DEFAULT 'Car',
  booking_date VARCHAR(30),
  entry_time VARCHAR(30),
  exit_time VARCHAR(30),
  booked_hours NUMERIC DEFAULT 1,
  ev_charging BOOLEAN DEFAULT FALSE,
  initial_fee NUMERIC DEFAULT 0,
  total_amount NUMERIC DEFAULT 0,
  total_fee NUMERIC DEFAULT 0,
  extra_hours NUMERIC DEFAULT 0,
  extra_fee_paid NUMERIC DEFAULT 0,
  status VARCHAR(30) DEFAULT 'Upcoming',
  parked_at TIMESTAMP DEFAULT NOW(),
  exited_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 7. EV Stations ટેબલ
CREATE TABLE ev_stations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(150) NOT NULL,
  charger_type VARCHAR(50) DEFAULT '60 kW DC Fast',
  rate_per_hour NUMERIC DEFAULT 50,
  available_ports INTEGER DEFAULT 8,
  status VARCHAR(30) DEFAULT 'Online',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 8. Notifications ટેબલ
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER DEFAULT 1,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 9. Pricing Rates & System Settings & Violations
CREATE TABLE pricing_rates (
  category VARCHAR(30) PRIMARY KEY,
  hourly_rate NUMERIC NOT NULL
);

CREATE TABLE system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value VARCHAR(255) NOT NULL,
  description VARCHAR(255) DEFAULT ''
);

CREATE TABLE violations (
  id VARCHAR(50) PRIMARY KEY,
  vehicle_number VARCHAR(30) NOT NULL,
  slot_code VARCHAR(30) NOT NULL,
  reason TEXT NOT NULL,
  fine NUMERIC DEFAULT 0,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
-- 7. Live Parking Slots ટેબલ
CREATE TABLE IF NOT EXISTS parking_slots (
  id SERIAL PRIMARY KEY,
  location_id INTEGER DEFAULT 1,
  slot_number VARCHAR(30) UNIQUE NOT NULL,
  slot_type VARCHAR(30) DEFAULT 'Car',
  is_ev BOOLEAN DEFAULT FALSE,
  status VARCHAR(30) DEFAULT 'available',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 8. EV Charging Stations ટેબલ
CREATE TABLE IF NOT EXISTS ev_stations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(150) NOT NULL,
  charger_type VARCHAR(50) DEFAULT '60 kW DC Fast',
  rate_per_hour NUMERIC DEFAULT 50,
  available_ports INTEGER DEFAULT 8,
  status VARCHAR(30) DEFAULT 'Online',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 9. Live Alerts & Notifications ટેબલ
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER DEFAULT 1,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 10. Admin System Settings ટેબલ
CREATE TABLE IF NOT EXISTS system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value VARCHAR(255) NOT NULL,
  description VARCHAR(255) DEFAULT ''
);

-- ડિફોલ્ટ સ્લોટ્સ, EV સ્ટેશન અને સેટિંગ્સ ઉમેરવા માટે
INSERT INTO parking_slots (slot_number, slot_type, is_ev, status) VALUES
  ('A1', 'Car', FALSE, 'available'),
  ('A2', 'Car', FALSE, 'available'),
  ('A3', 'Car', FALSE, 'available'),
  ('A4', 'Car', FALSE, 'available'),
  ('B1', 'EV', TRUE, 'available'),
  ('B2', 'EV', TRUE, 'available'),
  ('B3', 'EV', TRUE, 'available'),
  ('B4', 'EV', TRUE, 'available')
ON CONFLICT (slot_number) DO NOTHING;

INSERT INTO ev_stations (name, location, charger_type, rate_per_hour, available_ports, status) VALUES
  ('Central Mall Fast Charger', 'Central Mall Parking', '60 kW DC Fast', 50, 8, 'Online'),
  ('VR Mall Supercharger', 'VR Mall Parking', '120 kW Supercharger', 50, 5, 'Online'),
  ('Alpha One Green Station', 'Alpha One Mall', '30 kW AC', 50, 10, 'Online');

INSERT INTO system_settings (key, value, description) VALUES
  ('platform_name', 'SlotPoint', 'Platform brand name'),
  ('currency', 'INR', 'Default currency'),
  ('currency_symbol', '₹', 'Currency symbol'),
  ('tax_gst_percent', '18', 'Tax/GST percentage'),
  ('grace_period_minutes', '15', 'Grace period before overtime')
ON CONFLICT (key) DO NOTHING;
