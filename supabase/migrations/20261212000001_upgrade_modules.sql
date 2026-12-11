-- Migration: Add tables for Verified Medicine Marketplace, Mandi Prices Cache, MSP References, Grain Listings, and Admin Roles

-- 1. Verified Medicine Suppliers
CREATE TABLE IF NOT EXISTS public.medicine_suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT true,
    license_number TEXT,
    website_url TEXT NOT NULL,
    support_phone TEXT,
    region TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Verified Medicine Products
CREATE TABLE IF NOT EXISTS public.medicine_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    manufacturer TEXT NOT NULL,
    category TEXT NOT NULL,
    active_ingredients TEXT[] NOT NULL DEFAULT '{}',
    supported_crops TEXT[] NOT NULL DEFAULT '{}',
    target_diseases TEXT[] NOT NULL DEFAULT '{}',
    registration_number TEXT NOT NULL,
    safety_instructions TEXT NOT NULL,
    dosage_guide TEXT NOT NULL,
    image_url TEXT,
    description TEXT NOT NULL,
    offers JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_verified BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Mandi Prices Cache (Last Verified Agmarknet / e-NAM data)
CREATE TABLE IF NOT EXISTS public.mandi_prices_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grain TEXT NOT NULL,
    variety TEXT,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    market TEXT NOT NULL,
    min_price_per_quintal NUMERIC(10, 2) NOT NULL,
    max_price_per_quintal NUMERIC(10, 2) NOT NULL,
    modal_price_per_quintal NUMERIC(10, 2) NOT NULL,
    arrival_date DATE NOT NULL,
    source TEXT NOT NULL,
    is_live BOOLEAN NOT NULL DEFAULT false,
    last_updated TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_mandi_grain_state ON public.mandi_prices_cache(grain, state);

-- 4. Government MSP References
CREATE TABLE IF NOT EXISTS public.msp_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grain TEXT NOT NULL,
    season TEXT NOT NULL,
    msp_per_quintal NUMERIC(10, 2) NOT NULL,
    source TEXT NOT NULL,
    announced_date DATE NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Grain Quality Listings
CREATE TABLE IF NOT EXISTS public.grain_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL,
    final_grain_type TEXT NOT NULL,
    final_quality_category TEXT NOT NULL,
    ai_analysis JSONB NOT NULL,
    farmer_details JSONB NOT NULL,
    mandi_average_per_quintal NUMERIC(10, 2),
    suggested_price_per_quintal NUMERIC(10, 2),
    farmer_expected_price_per_quintal NUMERIC(10, 2),
    estimated_total_value NUMERIC(12, 2),
    price_explanation TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'flagged', 'approved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE public.medicine_suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicine_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_prices_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.msp_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grain_listings ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for verified reference data
CREATE POLICY "Public read medicine_suppliers" ON public.medicine_suppliers FOR SELECT USING (true);
CREATE POLICY "Public read medicine_products" ON public.medicine_products FOR SELECT USING (is_verified = true);
CREATE POLICY "Public read mandi_prices_cache" ON public.mandi_prices_cache FOR SELECT USING (true);
CREATE POLICY "Public read msp_references" ON public.msp_references FOR SELECT USING (true);
CREATE POLICY "Public read published grain_listings" ON public.grain_listings FOR SELECT USING (status IN ('published', 'approved'));
CREATE POLICY "Farmers can insert grain_listings" ON public.grain_listings FOR INSERT WITH CHECK (session_id IS NOT NULL);
