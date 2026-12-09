CREATE TABLE public.admin_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_path text,
  min_qty integer NOT NULL DEFAULT 1,
  tiers jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_products TO authenticated;
GRANT ALL ON public.admin_products TO service_role;
ALTER TABLE public.admin_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in see active products" ON public.admin_products FOR SELECT TO authenticated USING (active OR public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin inserts products" ON public.admin_products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin updates products" ON public.admin_products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin deletes products" ON public.admin_products FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin uploads catalog images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'brand-images' AND (storage.foldername(name))[1] = 'catalog' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admin deletes catalog images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'brand-images' AND (storage.foldername(name))[1] = 'catalog' AND public.has_role(auth.uid(), 'admin'::app_role));