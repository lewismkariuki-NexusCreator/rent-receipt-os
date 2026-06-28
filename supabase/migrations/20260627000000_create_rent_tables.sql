-- 1. Create properties table
CREATE TABLE IF NOT EXISTS rent_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landlord_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  county TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE rent_properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Landlords can CRUD their own properties"
  ON rent_properties
  FOR ALL
  USING (auth.uid() = landlord_id);

-- 2. Create units table
CREATE TABLE IF NOT EXISTS rent_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES rent_properties(id) ON DELETE CASCADE NOT NULL,
  unit_name TEXT NOT NULL,
  tenant_name TEXT NOT NULL,
  tenant_phone TEXT NOT NULL,
  rent_amount NUMERIC NOT NULL,
  credit_score INTEGER DEFAULT 700,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE rent_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Landlords can CRUD their own units"
  ON rent_units
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM rent_properties
      WHERE rent_properties.id = rent_units.property_id
      AND rent_properties.landlord_id = auth.uid()
    )
  );

-- 3. Create receipts table
CREATE TABLE IF NOT EXISTS rent_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID REFERENCES rent_units(id) ON DELETE CASCADE NOT NULL,
  mpesa_ref TEXT UNIQUE NOT NULL,
  period TEXT NOT NULL, -- e.g. "June 2026"
  amount NUMERIC NOT NULL,
  sha256_hash TEXT NOT NULL,
  reconciled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE rent_receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Landlords can CRUD receipts via unit hierarchy"
  ON rent_receipts
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM rent_units
      JOIN rent_properties ON rent_properties.id = rent_units.property_id
      WHERE rent_units.id = rent_receipts.unit_id
      AND rent_properties.landlord_id = auth.uid()
    )
  );
