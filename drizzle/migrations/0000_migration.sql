CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL,
  user_id uuid NOT NULL,
  email text,
  phone text NOT NULL,
  address text NOT NULL,
  telegram text,
  comment text,
  items jsonb NOT NULL,
  total integer NOT NULL,
  status text NOT NULL DEFAULT 'Qabul qilindi',
  telegram_sent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own orders read" ON public.orders FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE INDEX orders_user_idx ON public.orders(user_id, created_at DESC);