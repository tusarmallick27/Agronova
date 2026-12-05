-- ============================================================================
-- AGRONOVA — Enterprise Agricultural Intelligence Database Schema (PostgreSQL / Supabase)
-- Includes tables, foreign keys, indexes, and Row Level Security (RLS) policies.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Farmer Profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.farmer_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Farm Owner',
  phone TEXT,
  location TEXT NOT NULL DEFAULT 'Ludhiana, Punjab',
  state TEXT NOT NULL DEFAULT 'Punjab',
  district TEXT NOT NULL DEFAULT 'Ludhiana',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'bn')),
  avatar_url TEXT,
  notification_prefs JSONB NOT NULL DEFAULT '{"weather": true, "tasks": true, "cropHealth": true, "irrigation": true, "market": true}'::jsonb,
  theme_prefs JSONB NOT NULL DEFAULT '{"reducedMotion": false, "density": "comfortable"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Farms
CREATE TABLE IF NOT EXISTS public.farms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES public.farmer_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location_name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL DEFAULT 30.9010,
  longitude DOUBLE PRECISION NOT NULL DEFAULT 75.8573,
  total_area_hectares NUMERIC(10, 2) NOT NULL DEFAULT 0,
  added_this_month_hectares NUMERIC(10, 2) NOT NULL DEFAULT 0,
  primary_crops TEXT[] NOT NULL DEFAULT ARRAY['Wheat', 'Rice'],
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Fields
CREATE TABLE IF NOT EXISTS public.fields (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  area_hectares NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  crop_type TEXT NOT NULL,
  soil_condition TEXT NOT NULL DEFAULT 'Loamy — Balanced',
  moisture_pct NUMERIC(5, 2) NOT NULL DEFAULT 58,
  health_score NUMERIC(5, 2) NOT NULL DEFAULT 85,
  irrigation_status TEXT NOT NULL DEFAULT 'optimal' CHECK (irrigation_status IN ('optimal', 'scheduled', 'attention', 'off')),
  marker_x NUMERIC(5, 2) NOT NULL DEFAULT 50,
  marker_y NUMERIC(5, 2) NOT NULL DEFAULT 50,
  polygon_coords JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_monitored_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Crops
CREATE TABLE IF NOT EXISTS public.crops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  variety TEXT,
  season TEXT NOT NULL DEFAULT 'Rabi',
  stage TEXT NOT NULL DEFAULT 'Vegetative',
  area_hectares NUMERIC(10, 2) NOT NULL,
  planted_at DATE NOT NULL,
  expected_harvest_at DATE NOT NULL,
  health_score NUMERIC(5, 2) NOT NULL DEFAULT 84,
  status TEXT NOT NULL DEFAULT 'growing' CHECK (status IN ('growing', 'harvested', 'planned', 'attention')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Crop Health Records
CREATE TABLE IF NOT EXISTS public.crop_health_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES public.crops(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE CASCADE,
  health_score NUMERIC(5, 2) NOT NULL,
  status TEXT NOT NULL,
  notes TEXT,
  data_source TEXT NOT NULL DEFAULT 'field_observation',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Soil Test Records
CREATE TABLE IF NOT EXISTS public.soil_test_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  nitrogen_kg_ha NUMERIC(6, 2) NOT NULL,
  phosphorus_kg_ha NUMERIC(6, 2) NOT NULL,
  potassium_kg_ha NUMERIC(6, 2) NOT NULL,
  ph NUMERIC(4, 2) NOT NULL,
  organic_matter_pct NUMERIC(5, 2) NOT NULL,
  moisture_pct NUMERIC(5, 2) NOT NULL,
  classification TEXT NOT NULL,
  recommendations TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  source TEXT NOT NULL DEFAULT 'manual_entry' CHECK (source IN ('manual_entry', 'lab_report', 'sample_demo')),
  tested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Weather Records (Cached snapshots)
CREATE TABLE IF NOT EXISTS public.weather_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  temperature_c NUMERIC(5, 2) NOT NULL,
  condition TEXT NOT NULL,
  humidity_pct NUMERIC(5, 2) NOT NULL,
  wind_kmh NUMERIC(5, 2) NOT NULL,
  rain_prob_pct NUMERIC(5, 2) NOT NULL,
  forecast_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  source TEXT NOT NULL DEFAULT 'sample_demo',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Irrigation Schedules
CREATE TABLE IF NOT EXISTS public.irrigation_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE CASCADE,
  method TEXT NOT NULL DEFAULT 'Drip Irrigation',
  scheduled_time TEXT NOT NULL,
  duration_mins INTEGER NOT NULL DEFAULT 45,
  water_liters INTEGER NOT NULL DEFAULT 12000,
  moisture_threshold_pct NUMERIC(5, 2) NOT NULL DEFAULT 45,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'paused')),
  last_run_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Farm Tasks
CREATE TABLE IF NOT EXISTS public.farm_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('irrigation', 'fertilizer', 'pest', 'inspection', 'harvest', 'maintenance')),
  scheduled_for TIMESTAMPTZ NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Equipment
CREATE TABLE IF NOT EXISTS public.equipment (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  model TEXT,
  status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'maintenance_due', 'in_repair', 'idle')),
  hours_used NUMERIC(8, 1) NOT NULL DEFAULT 0,
  last_service_at DATE,
  next_service_at DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. AI Crop Analyses
CREATE TABLE IF NOT EXISTS public.ai_crop_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.farmer_profiles(id) ON DELETE CASCADE,
  crop_selected TEXT,
  identified_crop TEXT NOT NULL,
  condition_name TEXT NOT NULL,
  confidence_pct NUMERIC(5, 2) NOT NULL,
  severity TEXT NOT NULL DEFAULT 'moderate',
  symptoms JSONB NOT NULL DEFAULT '[]'::jsonb,
  next_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  prevention JSONB NOT NULL DEFAULT '[]'::jsonb,
  seek_expert_when TEXT NOT NULL,
  disclaimer TEXT NOT NULL,
  image_url TEXT,
  model_used TEXT NOT NULL,
  is_demo_fallback BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Market Price Records (Public read for authenticated users)
CREATE TABLE IF NOT EXISTS public.market_price_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  commodity TEXT NOT NULL,
  variety TEXT,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  market_name TEXT NOT NULL,
  min_price NUMERIC(10, 2) NOT NULL,
  max_price NUMERIC(10, 2) NOT NULL,
  modal_price NUMERIC(10, 2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'INR / Quintal',
  arrival_date DATE NOT NULL,
  source TEXT NOT NULL DEFAULT 'sample_demo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.farmer_profiles(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('weather', 'task', 'crop_health', 'irrigation', 'market')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical', 'success')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.farmer_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  report_type TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_farms_owner ON public.farms(owner_id);
CREATE INDEX IF NOT EXISTS idx_fields_farm ON public.fields(farm_id);
CREATE INDEX IF NOT EXISTS idx_crops_farm ON public.crops(farm_id);
CREATE INDEX IF NOT EXISTS idx_soil_farm ON public.soil_test_records(farm_id, tested_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_farm_status ON public.farm_tasks(farm_id, status, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_irrigation_farm ON public.irrigation_schedules(farm_id);
CREATE INDEX IF NOT EXISTS idx_equipment_farm ON public.equipment(farm_id);
CREATE INDEX IF NOT EXISTS idx_analyses_user ON public.ai_crop_analyses(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_commodity_state ON public.market_price_records(commodity, state, arrival_date DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soil_test_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.irrigation_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_crop_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_price_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Policies: users can access only their own profile & owned farms
CREATE POLICY "Users view own profile" ON public.farmer_profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users manage own farms" ON public.farms FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Users manage farm fields" ON public.fields FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage farm crops" ON public.crops FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage crop health" ON public.crop_health_records FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage soil tests" ON public.soil_test_records FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage weather logs" ON public.weather_records FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage irrigation" ON public.irrigation_schedules FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage tasks" ON public.farm_tasks FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage equipment" ON public.equipment FOR ALL
  USING (EXISTS (SELECT 1 FROM public.farms f WHERE f.id = farm_id AND f.owner_id = auth.uid()));
CREATE POLICY "Users manage analyses" ON public.ai_crop_analyses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Authenticated users read market prices" ON public.market_price_records FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users manage notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage reports" ON public.reports FOR ALL USING (auth.uid() = user_id);
