import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

async function requireSession() {
  const { getRequest } = await import("@tanstack/react-start/server");
  const { lovable } = await import("@/integrations/lovable.server");
  const request = getRequest();
  const session = request ? await lovable.auth.getClientSession({ request }) : null;
  if (!session) throw new Error("Avval tizimga kiring");
  return session;
}

const orderSchema = z.object({
  items: z.array(z.object({ id: z.string().max(50), qty: z.number().int().min(1).max(100000) })).min(1).max(20),
  phone: z.string().trim().min(7).max(30),
  address: z.string().trim().min(3).max(300),
  telegram: z.string().trim().max(60).optional(),
  comment: z.string().trim().max(1000).optional(),
});

export type OrderDTO = {
  id: string; order_number: string; status: string; total: number; created_at: string;
  telegram_sent: boolean; items: { name: string; qty: number; price: number }[];
};

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => orderSchema.parse(d))
  .handler(async ({ data }) => {
    const session = await requireSession();
    const { priceCart, cartTotal } = await import("./catalog");
    const { sendTelegramOrder } = await import("./orders.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { catalogOption } = await import("./service-catalog");
    const productIds = data.items.filter(i => i.id.startsWith("p:")).map(i => i.id.slice(2)).filter(id => /^[0-9a-f-]{36}$/.test(id));
    const extra = [];
    if (productIds.length) {
      const { data: rows } = await supabaseAdmin.from("admin_products").select("id, name, min_qty, tiers").in("id", productIds).eq("active", true);
      for (const r of rows ?? []) { const o = catalogOption(r); if (o) extra.push(o); }
    }
    const items = priceCart(data.items, extra);
    if (items.length === 0) throw new Error("Savat bo'sh");
    if (data.items.some(item => !items.some(line => line.id === item.id))) throw new Error('Xizmat yoki buyurtma soni noto‘g‘ri');
    const total = cartTotal(items);
    const orderNumber = `ES-${Date.now().toString(36).toUpperCase()}`;
    const email = session.user.email ?? null;
    const { data: row, error } = await supabaseAdmin.from("orders").insert({
      order_number: orderNumber, user_id: session.user.id, email, phone: data.phone, address: data.address,
      telegram: data.telegram || null, comment: data.comment || null, items, total,
    }).select("id").single();
    if (error || !row) { console.error(error); throw new Error("Buyurtmani saqlab bo'lmadi"); }
    const sent = await sendTelegramOrder({
      orderNumber, email, name: session.user.name ?? null, phone: data.phone, address: data.address,
      telegram: data.telegram || null, comment: data.comment || null, items, total,
    });
    if (sent) await supabaseAdmin.from("orders").update({ telegram_sent: true }).eq("id", row.id);
    return { orderNumber, telegramSent: sent };
  });

export const listMyOrders = createServerFn({ method: "GET" }).handler(async (): Promise<OrderDTO[]> => {
  const session = await requireSession();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("orders")
    .select("id, order_number, status, total, created_at, telegram_sent, items")
    .eq("user_id", session.user.id).order("created_at", { ascending: false }).limit(50);
  if (error) { console.error(error); return []; }
  return (data ?? []).map((r) => ({ ...r, items: (r.items as OrderDTO["items"]) ?? [] }));
});
