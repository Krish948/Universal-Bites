-- Persist application data currently stored in localStorage.

CREATE TABLE IF NOT EXISTS public.wallet_accounts (
  user_email text PRIMARY KEY,
  balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
  default_payment_mode text NOT NULL DEFAULT 'online' CHECK (default_payment_mode IN ('online', 'offline', 'wallet')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id text PRIMARY KEY,
  placed_by_user_id uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  placed_by_email text NULL,
  ordered_for_name text,
  ordered_for_email text,
  total numeric(10, 2) NOT NULL DEFAULT 0,
  status text NOT NULL CHECK (status IN ('pending', 'preparing', 'cooking', 'packing', 'ready', 'completed', 'rejected')),
  token_number integer NOT NULL,
  queue_position integer NOT NULL DEFAULT 0,
  estimated_time integer NOT NULL DEFAULT 0,
  payment_mode text NOT NULL CHECK (payment_mode IN ('online', 'offline', 'wallet')),
  coupon_applied text,
  discount numeric(10, 2) NOT NULL DEFAULT 0,
  rating integer,
  review text,
  placed_by_role text CHECK (placed_by_role IN ('student', 'admin')),
  placed_at timestamptz NOT NULL DEFAULT now(),
  stage_updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id bigserial PRIMARY KEY,
  order_id text NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  item_id text NOT NULL,
  item_name text NOT NULL,
  item_price numeric(10, 2) NOT NULL,
  item_category text,
  item_image text,
  item_is_veg boolean,
  quantity integer NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id text PRIMARY KEY,
  user_email text NOT NULL,
  tx_type text NOT NULL CHECK (tx_type IN ('credit', 'debit')),
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  reason text NOT NULL,
  order_id text NULL REFERENCES public.orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.feedbacks (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  user_name text NOT NULL,
  message text NOT NULL,
  feedback_type text NOT NULL CHECK (feedback_type IN ('feedback', 'suggestion')),
  suggested_price numeric(10, 2),
  suggested_category text CHECK (suggested_category IN ('breakfast', 'lunch', 'snacks', 'beverages')),
  status text NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_by uuid NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.set_generic_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_orders_updated_at ON public.orders;
CREATE TRIGGER set_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.set_generic_updated_at();

DROP TRIGGER IF EXISTS set_wallet_accounts_updated_at ON public.wallet_accounts;
CREATE TRIGGER set_wallet_accounts_updated_at
BEFORE UPDATE ON public.wallet_accounts
FOR EACH ROW
EXECUTE FUNCTION public.set_generic_updated_at();

DROP TRIGGER IF EXISTS set_feedbacks_updated_at ON public.feedbacks;
CREATE TRIGGER set_feedbacks_updated_at
BEFORE UPDATE ON public.feedbacks
FOR EACH ROW
EXECUTE FUNCTION public.set_generic_updated_at();

ALTER TABLE public.wallet_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wallet_accounts_select" ON public.wallet_accounts;
CREATE POLICY "wallet_accounts_select"
ON public.wallet_accounts
FOR SELECT
USING (
  public.is_admin()
  OR lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

DROP POLICY IF EXISTS "wallet_accounts_upsert" ON public.wallet_accounts;
CREATE POLICY "wallet_accounts_upsert"
ON public.wallet_accounts
FOR ALL
USING (
  public.is_admin()
  OR lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
)
WITH CHECK (
  public.is_admin()
  OR lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

DROP POLICY IF EXISTS "orders_select" ON public.orders;
CREATE POLICY "orders_select"
ON public.orders
FOR SELECT
USING (
  public.is_admin()
  OR lower(coalesce(ordered_for_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
  OR placed_by_user_id = auth.uid()
);

DROP POLICY IF EXISTS "orders_insert" ON public.orders;
CREATE POLICY "orders_insert"
ON public.orders
FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND (
    public.is_admin()
    OR lower(coalesce(ordered_for_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
);

DROP POLICY IF EXISTS "orders_update" ON public.orders;
CREATE POLICY "orders_update"
ON public.orders
FOR UPDATE
USING (public.is_admin() OR placed_by_user_id = auth.uid())
WITH CHECK (public.is_admin() OR placed_by_user_id = auth.uid());

DROP POLICY IF EXISTS "orders_delete" ON public.orders;
CREATE POLICY "orders_delete"
ON public.orders
FOR DELETE
USING (public.is_admin());

DROP POLICY IF EXISTS "order_items_all" ON public.order_items;
CREATE POLICY "order_items_all"
ON public.order_items
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE o.id = order_id
      AND (
        public.is_admin()
        OR lower(coalesce(o.ordered_for_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
        OR o.placed_by_user_id = auth.uid()
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE o.id = order_id
      AND (
        public.is_admin()
        OR lower(coalesce(o.ordered_for_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
        OR o.placed_by_user_id = auth.uid()
      )
  )
);

DROP POLICY IF EXISTS "wallet_transactions_all" ON public.wallet_transactions;
CREATE POLICY "wallet_transactions_all"
ON public.wallet_transactions
FOR ALL
USING (
  public.is_admin()
  OR lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
)
WITH CHECK (
  public.is_admin()
  OR lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

DROP POLICY IF EXISTS "feedbacks_select" ON public.feedbacks;
CREATE POLICY "feedbacks_select"
ON public.feedbacks
FOR SELECT
USING (
  public.is_admin()
  OR user_id = coalesce(auth.jwt() ->> 'email', auth.uid()::text)
);

DROP POLICY IF EXISTS "feedbacks_insert" ON public.feedbacks;
CREATE POLICY "feedbacks_insert"
ON public.feedbacks
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "feedbacks_update" ON public.feedbacks;
CREATE POLICY "feedbacks_update"
ON public.feedbacks
FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "app_settings_select" ON public.app_settings;
CREATE POLICY "app_settings_select"
ON public.app_settings
FOR SELECT
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "app_settings_modify" ON public.app_settings;
CREATE POLICY "app_settings_modify"
ON public.app_settings
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_orders_ordered_for_email ON public.orders (ordered_for_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_user_email ON public.wallet_transactions (user_email);
CREATE INDEX IF NOT EXISTS idx_feedbacks_status ON public.feedbacks (status);
