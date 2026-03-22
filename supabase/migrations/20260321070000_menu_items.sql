-- Menu items catalog stored in database for dynamic updates
CREATE TABLE IF NOT EXISTS public.menu_items (
  id text PRIMARY KEY,
  name text NOT NULL,
  price integer NOT NULL CHECK (price > 0),
  category text NOT NULL CHECK (category IN ('breakfast', 'lunch', 'snacks', 'beverages')),
  available boolean NOT NULL DEFAULT true,
  image text,
  calories integer,
  protein integer,
  fats integer,
  is_veg boolean NOT NULL DEFAULT true,
  is_daily_special boolean NOT NULL DEFAULT false,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for filtering and sorting
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items(category);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON public.menu_items(available);
CREATE INDEX IF NOT EXISTS idx_menu_items_daily_special ON public.menu_items(is_daily_special);

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS set_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER set_menu_items_updated_at
BEFORE UPDATE ON public.menu_items
FOR EACH ROW
EXECUTE FUNCTION public.set_generic_updated_at();

-- RLS: Allow all authenticated users to read menu (public), admins to manage
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "menu_items_select" ON public.menu_items;
CREATE POLICY "menu_items_select"
ON public.menu_items
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "menu_items_modify" ON public.menu_items;
CREATE POLICY "menu_items_modify"
ON public.menu_items
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());
