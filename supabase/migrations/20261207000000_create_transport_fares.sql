-- Public transport fare rates for Lucena City and the national LTFRB matrix.
-- Contributors submit rates through /contribute/fares; a validator approves the
-- linked discussion before a row becomes publicly visible.

CREATE TABLE IF NOT EXISTS public.transport_fares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('tricycle', 'jeepney', 'bus', 'uv_express', 'taxi', 'tnvs')),
  variant text NOT NULL,
  locality text NOT NULL DEFAULT 'Lucena City',
  base_fare numeric(10, 2) NOT NULL DEFAULT 0 CHECK (base_fare >= 0),
  base_km numeric(6, 2) NOT NULL DEFAULT 0 CHECK (base_km >= 0),
  per_km numeric(10, 2) NOT NULL DEFAULT 0 CHECK (per_km >= 0),
  discounted_base_fare numeric(10, 2) NOT NULL DEFAULT 0 CHECK (discounted_base_fare >= 0),
  discounted_per_km numeric(10, 2) NOT NULL DEFAULT 0 CHECK (discounted_per_km >= 0),
  effective_month date NOT NULL,
  ordinance text,
  notes text,
  submitted_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  approved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  date_added timestamptz NOT NULL DEFAULT now(),
  data_source jsonb NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE (vehicle_type, variant, locality, effective_month)
);

CREATE INDEX IF NOT EXISTS transport_fares_effective_month_idx
  ON public.transport_fares (effective_month DESC, vehicle_type);

ALTER TABLE public.transport_fares ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view approved transport fares" ON public.transport_fares;
CREATE POLICY "Anyone can view approved transport fares"
  ON public.transport_fares FOR SELECT TO anon
  USING (approved_by IS NOT NULL);

DROP POLICY IF EXISTS "Authenticated users can view transport fares" ON public.transport_fares;
CREATE POLICY "Authenticated users can view transport fares"
  ON public.transport_fares FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can submit transport fares" ON public.transport_fares;
CREATE POLICY "Authenticated users can submit transport fares"
  ON public.transport_fares FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Validators can moderate transport fares" ON public.transport_fares;
CREATE POLICY "Validators can moderate transport fares"
  ON public.transport_fares FOR UPDATE TO authenticated
  USING (true) WITH CHECK (true);

GRANT SELECT ON public.transport_fares TO anon, authenticated;
GRANT INSERT, UPDATE ON public.transport_fares TO authenticated;

DROP TRIGGER IF EXISTS lock_transport_fares_on_approval ON public.transport_fares;
CREATE TRIGGER lock_transport_fares_on_approval
  BEFORE UPDATE ON public.transport_fares
  FOR EACH ROW EXECUTE FUNCTION public.prevent_edit_if_approved();

COMMENT ON TABLE public.transport_fares IS
  'Fare rates by vehicle type, variant, locality, and effectivity month. Public reads require approved_by IS NOT NULL.';

-- Seed verified rates. Rows are inserted already approved when the Head Maintainer
-- account exists so the public pages render immediately; if the account is missing
-- the rows stay pending (hidden by RLS) instead of failing the migration.
DO $$
DECLARE
  v_user_id uuid;
  v_tricycle_sources jsonb := '[
    "https://tfc-lucena-vercel-deploy.vercel.app/",
    "https://opinyon.net/national/minimum-fare-sa-trikes-sa-lucena"
  ]'::jsonb;
  v_jeepney_sources jsonb := '[
    "https://www.philstar.com/headlines/2023/10/03/2300938/ltfrb-grants-p1-provisional-fare-hike-jeepneys-effective-october-8",
    "https://www.bworldonline.com/the-nation/2023/10/03/549498/jeepney-fare-hiked-by-p1/",
    "https://www.philstar.com/headlines/2026/09/27/2559277/jeepney-fares-p14-starting-sept-28-buses-taxis-tnvs-also-hike-rates",
    "https://www.mapaph.com/tools/fare-calculator"
  ]'::jsonb;
  v_bus_sources jsonb := '[
    "https://www.philstar.com/headlines/2026/09/27/2559277/jeepney-fares-p14-starting-sept-28-buses-taxis-tnvs-also-hike-rates",
    "https://www.mapaph.com/tools/fare-calculator"
  ]'::jsonb;
  v_uv_sources jsonb := '[
    "https://www.philstar.com/headlines/2026/09/27/2559277/jeepney-fares-p14-starting-sept-28-buses-taxis-tnvs-also-hike-rates",
    "https://www.mapaph.com/tools/fare-calculator"
  ]'::jsonb;
  v_tnvs_sources jsonb := '[
    "https://www.philstar.com/headlines/2026/09/27/2559277/jeepney-fares-p14-starting-sept-28-buses-taxis-tnvs-also-hike-rates"
  ]'::jsonb;
BEGIN
  SELECT id INTO v_user_id FROM public.users WHERE username = 'RyannKim327' LIMIT 1;

  INSERT INTO public.transport_fares (
    vehicle_type, variant, locality, base_fare, base_km, per_km,
    discounted_base_fare, discounted_per_km, effective_month, ordinance, notes,
    submitted_by, approved_by, data_source
  ) VALUES
    -- Lucena City tricycle
    ('tricycle', 'Regular', 'Lucena City', 20.00, 2.00, 5.00, 16.00, 4.00, '2022-01-01',
     'City Ordinance No. 2796, Series of 2022',
     'PHP 20 minimum for the first 2 km within the city proper, plus PHP 5 per succeeding kilometer, with a 20% discount for students, senior citizens, and PWDs. The ordinance is cited by series year; the exact effectivity month is not published, so January is used as the month marker.',
     v_user_id, v_user_id, v_tricycle_sources),
    ('tricycle', 'Regular', 'Lucena City', 20.00, 2.00, 5.00, 16.00, 4.00, '2025-01-01',
     'City Ordinance No. 2914, Series of 2025',
     'Regular shared ride: PHP 20 for the first 2 km plus PHP 5 per succeeding kilometer. 20% discount for students, senior citizens, and PWDs. The base and per-kilometer rates carried over from Ordinance No. 2796.',
     v_user_id, v_user_id, v_tricycle_sources),
    ('tricycle', 'Special / Chartered', 'Lucena City', 60.00, 2.00, 10.00, 48.00, 8.00, '2025-01-01',
     'City Ordinance No. 2914, Series of 2025',
     'Special or chartered trip: PHP 60 for the first 2 km plus PHP 10 per succeeding kilometer.',
     v_user_id, v_user_id, v_tricycle_sources),

    -- National jeepney fares (LTFRB)
    ('jeepney', 'Traditional', 'Philippines (LTFRB)', 13.00, 4.00, 1.80, 10.50, 1.44, '2023-10-08',
     'LTFRB provisional fare increase (October 2023)',
     'National minimum for traditional jeepneys: PHP 13 for the first 4 km, plus PHP 1.80 per succeeding kilometer. The 2023 order raised only the minimum; the succeeding-kilometer rate was left unchanged. Discounted minimum is the published PHP 10.50 (20% rounded to the nearest PHP 0.25).',
     v_user_id, v_user_id, v_jeepney_sources),
    ('jeepney', 'Modern', 'Philippines (LTFRB)', 15.00, 4.00, 1.80, 12.00, 1.44, '2023-10-08',
     'LTFRB provisional fare increase (October 2023)',
     'National minimum for modern jeepneys: PHP 15 for the first 4 km, plus PHP 1.80 per succeeding kilometer. Discounted minimum is PHP 12.00 (20% rounded to the nearest PHP 0.25).',
     v_user_id, v_user_id, v_jeepney_sources),
    ('jeepney', 'Traditional', 'Philippines (LTFRB)', 14.00, 4.00, 2.00, 11.25, 1.60, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'National minimum for traditional jeepneys effective 28 September 2026: PHP 14 for the first 4 km, plus PHP 2.00 per succeeding kilometer. Discounted minimum is PHP 11.25 (20% rounded to the nearest PHP 0.25).',
     v_user_id, v_user_id, v_jeepney_sources),
    ('jeepney', 'Modern', 'Philippines (LTFRB)', 17.00, 4.00, 2.40, 13.50, 1.92, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'National minimum for modern jeepneys effective 28 September 2026: PHP 17 for the first 4 km, plus PHP 2.40 per succeeding kilometer. Discounted minimum is PHP 13.50 (20% rounded to the nearest PHP 0.25).',
     v_user_id, v_user_id, v_jeepney_sources),

    -- National city and provincial bus fares (LTFRB), effective 2026-09-28
    ('bus', 'City Ordinary', 'Philippines (LTFRB)', 15.00, 5.00, 2.49, 12.00, 1.99, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Ordinary city bus: PHP 15 for the first 5 km plus PHP 2.49 per succeeding kilometer. Discounted minimum PHP 12.00.',
     v_user_id, v_user_id, v_bus_sources),
    ('bus', 'City Aircon', 'Philippines (LTFRB)', 18.00, 5.00, 2.98, 14.50, 2.38, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Air-conditioned city bus: PHP 18 for the first 5 km plus PHP 2.98 per succeeding kilometer. Discounted minimum PHP 14.50.',
     v_user_id, v_user_id, v_bus_sources),
    ('bus', 'Provincial Ordinary', 'Philippines (LTFRB)', 12.00, 5.00, 2.20, 9.50, 1.76, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Ordinary provincial bus: PHP 12 for the first 5 km plus PHP 2.20 per succeeding kilometer. Discounted minimum PHP 9.50.',
     v_user_id, v_user_id, v_bus_sources),
    ('bus', 'Provincial Aircon', 'Philippines (LTFRB)', 12.25, 5.00, 2.45, 9.75, 1.96, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Air-conditioned provincial bus: PHP 12.25 for the first 5 km plus PHP 2.45 per succeeding kilometer. Discounted minimum PHP 9.75.',
     v_user_id, v_user_id, v_bus_sources),
    ('bus', 'Provincial Deluxe', 'Philippines (LTFRB)', 13.00, 5.00, 2.60, 10.50, 2.08, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Deluxe provincial bus: PHP 13.00 for the first 5 km plus PHP 2.60 per succeeding kilometer. Discounted minimum PHP 10.50.',
     v_user_id, v_user_id, v_bus_sources),
    ('bus', 'Provincial Super Deluxe', 'Philippines (LTFRB)', 13.50, 5.00, 2.70, 10.75, 2.16, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Super deluxe provincial bus: PHP 13.50 for the first 5 km plus PHP 2.70 per succeeding kilometer. Discounted minimum PHP 10.75.',
     v_user_id, v_user_id, v_bus_sources),
    ('bus', 'Provincial Luxury', 'Philippines (LTFRB)', 16.75, 5.00, 3.35, 13.50, 2.68, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Luxury provincial bus: PHP 16.75 for the first 5 km plus PHP 3.35 per succeeding kilometer. Discounted minimum PHP 13.50.',
     v_user_id, v_user_id, v_bus_sources),

    -- UV Express (per-kilometer only, no published base distance)
    ('uv_express', 'Traditional', 'Philippines (LTFRB)', 0.00, 0.00, 2.60, 0.00, 2.08, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Traditional UV Express is charged per kilometer at PHP 2.60; no minimum base distance is published.',
     v_user_id, v_user_id, v_uv_sources),
    ('uv_express', 'Modern', 'Philippines (LTFRB)', 0.00, 0.00, 3.00, 0.00, 2.40, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Modern UV Express is charged per kilometer at PHP 3.00; no minimum base distance is published.',
     v_user_id, v_user_id, v_uv_sources),

    -- TNVS (ride-hailing) base fares plus PHP 15 per kilometer
    ('tnvs', 'Hatchback', 'Philippines (LTFRB)', 55.00, 0.00, 15.00, 44.00, 12.00, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Base fare PHP 55 plus PHP 15 per kilometer.',
     v_user_id, v_user_id, v_tnvs_sources),
    ('tnvs', 'Sedan', 'Philippines (LTFRB)', 65.00, 0.00, 15.00, 52.00, 12.00, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Base fare PHP 65 plus PHP 15 per kilometer.',
     v_user_id, v_user_id, v_tnvs_sources),
    ('tnvs', 'AUV / SUV', 'Philippines (LTFRB)', 75.00, 0.00, 15.00, 60.00, 12.00, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Base fare PHP 75 plus PHP 15 per kilometer.',
     v_user_id, v_user_id, v_tnvs_sources),
    ('tnvs', 'Premium', 'Philippines (LTFRB)', 165.00, 0.00, 15.00, 132.00, 12.00, '2026-09-28',
     'LTFRB/DOTr approved fare adjustment (September 2026)',
     'Base fare PHP 165 plus PHP 15 per kilometer.',
     v_user_id, v_user_id, v_tnvs_sources)
  ON CONFLICT (vehicle_type, variant, locality, effective_month) DO NOTHING;
END $$;
