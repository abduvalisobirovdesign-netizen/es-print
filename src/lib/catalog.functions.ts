import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canManageAllOrders } from './service-catalog';

const categories = ['taklifnoma', 'etiketka', 'dizayn', 'vizitka', 'buklet', 'futbolka', 'kepka', 'akril'] as const;

export const listCatalogProducts = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.enum(categories).parse(d))
  .handler(async ({ context, data }) => {
    const { data: rows, error } = await context.supabase.from('admin_products').select('*').eq('category', data).order('created_at', { ascending: true });
    if (error) throw new Error('Mahsulotlarni yuklab bo‘lmadi');
    return Promise.all((rows ?? []).map(async row => {
      const paths = row.image_paths?.length ? row.image_paths : row.image_path ? [row.image_path] : [];
      if (!paths.length) return { ...row, image_urls: [] as string[] };
      const { data: signed } = await context.supabase.storage.from('brand-images').createSignedUrls(paths, 3600);
      return { ...row, image_urls: (signed ?? []).flatMap(s => s.signedUrl ? [s.signedUrl] : []) };
    }));
  });

const schema = z.object({
  id: z.string().uuid().optional(),
  category: z.enum(categories),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000),
  section: z.string().trim().max(80),
  image_paths: z.array(z.string().max(300).regex(/^catalog\//)).max(10),
  min_qty: z.number().int().min(1).max(100000),
  tiers: z.array(z.object({ min: z.number().int().min(1).max(100000), price: z.number().int().min(1).max(100000000) })).min(1).max(6),
  active: z.boolean(),
});

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data: roles, error } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
  if (error || !canManageAllOrders((roles ?? []).map((r: { role: string }) => r.role))) throw new Error('Admin huquqi kerak');
}

export const saveCatalogProduct = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => schema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { id, ...rest } = data;
    const values = { ...rest, image_path: rest.image_paths[0] ?? null };
    const query = id ? context.supabase.from('admin_products').update(values).eq('id', id) : context.supabase.from('admin_products').insert(values);
    const { data: row, error } = await query.select('id').single();
    if (error || !row) throw new Error('Mahsulot saqlanmadi');
    return row;
  });

export const deleteCatalogProduct = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(d => z.string().uuid().parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from('admin_products').delete().eq('id', data);
    if (error) throw new Error('Mahsulot o‘chirilmadi');
    return { ok: true };
  });
