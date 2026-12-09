import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canManageAllOrders, canManageBrand, ORDER_STATUSES } from './service-catalog';

export const getMyRoles = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
  if (error) throw new Error('Hisob turini o‘qib bo‘lmadi');
  return (data ?? []).map(row => row.role);
});
export const chooseAccountMode = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((data) => z.enum(['customer', 'brand']).parse(data))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('user_roles').insert({ user_id: context.userId, role: data });
    if (error && error.code !== '23505') throw new Error('Hisob turini saqlab bo‘lmadi');
    return { ok: true };
  });
const productSchema = z.object({ id: z.string().uuid().optional(), brand_name: z.string().trim().min(2).max(80), name: z.string().trim().min(2).max(120), description: z.string().trim().max(2000), price: z.number().int().min(0).max(100000000), image_path: z.string().max(300).nullable() });
export const saveBrandProduct = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => productSchema.parse(data)).handler(async ({ context, data }) => {
    const { data: roles } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
    if (!canManageBrand((roles ?? []).map(row => row.role))) throw new Error('Brend hisobi kerak');
    if (data.image_path && !data.image_path.startsWith(`${context.userId}/`)) throw new Error('Rasm sizning hisobingizga tegishli emas');
    const { id, ...values } = data;
    const query = id ? context.supabase.from('brand_products').update(values).eq('id', id).eq('user_id', context.userId) : context.supabase.from('brand_products').insert({ ...values, user_id: context.userId });
    const { data: row, error } = await query.select('id').single();
    if (error || !row) throw new Error('Xizmatni saqlab bo‘lmadi');
    return row;
  });
export const listBrandProducts = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('brand_products').select('*').order('created_at', { ascending: false });
  if (error) throw new Error('Brend xizmatlarini yuklab bo‘lmadi');
  return Promise.all((data ?? []).map(async row => {
    if (!row.image_path) return { ...row, image_url: null };
    const { data: signed } = await context.supabase.storage.from('brand-images').createSignedUrl(row.image_path, 3600);
    return { ...row, image_url: signed?.signedUrl ?? null };
  }));
});
export const deleteBrandProduct = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.string().uuid().parse(data)).handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('brand_products').delete().eq('id', data).eq('user_id', context.userId);
    if (error) throw new Error('Xizmat o‘chirilmadi');
    return { ok: true };
  });
export const listAdminOrders = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
  if (roleError || !canManageAllOrders((roles ?? []).map(row => row.role))) throw new Error('Admin huquqi kerak');
  const { data, error } = await context.supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200);
  if (error) throw new Error('Buyurtmalar yuklanmadi');
  return data ?? [];
});
export const updateOrderStatus = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(data => z.object({ id: z.string().uuid(), status: z.enum(ORDER_STATUSES) }).parse(data))
  .handler(async ({ context, data }) => {
    const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
    if (roleError || !canManageAllOrders((roles ?? []).map(row => row.role))) throw new Error('Admin huquqi kerak');
    const { data: row, error } = await context.supabase.from('orders').update({ status: data.status }).eq('id', data.id).select('id, status').single();
    if (error || !row) throw new Error('Buyurtma holati yangilanmadi');
    return row;
  });