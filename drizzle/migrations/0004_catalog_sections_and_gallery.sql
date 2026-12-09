ALTER TABLE public.admin_products ADD COLUMN IF NOT EXISTS section text NOT NULL DEFAULT '';
ALTER TABLE public.admin_products ADD COLUMN IF NOT EXISTS image_paths text[] NOT NULL DEFAULT '{}';
UPDATE public.admin_products SET image_paths = ARRAY[image_path] WHERE image_path IS NOT NULL AND cardinality(image_paths) = 0;