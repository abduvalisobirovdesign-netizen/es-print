export type CartLine = { id: string; name: string; price: number; qty: number };

import { ALL_OPTIONS, unitPrice, bookletDesignPrice, type ServiceOption } from './service-catalog';
export { VIZITKA_OPTIONS } from './service-catalog';

export const ADMIN = {
  phone: "+998950790212",
  phoneLabel: "+998 95 079 02 12",
  telegram: "https://t.me/abduvali_sobirov",
  telegramHandle: "@abduvali_sobirov",
  address: "Andijon viloyati, Andijon shahar, Eski shahar, Uztelecom ro'parasida",
  maps: "https://maps.app.goo.gl/ivguTT8JmCdh6XZr8",
  instagram: "https://www.instagram.com/es_printuz?gwpx=NmNpcmdkdnR2amMx",
  youtube: "https://www.youtube.com/@es_printuz",
  channel: "https://t.me/es_printuz",
};

export function lineTotal(l: Pick<CartLine, "price" | "qty">): number {
  return Math.max(0, Math.floor(l.qty)) * l.price;
}
export function cartTotal(lines: Pick<CartLine, "price" | "qty">[]): number {
  return lines.reduce((s, l) => s + lineTotal(l), 0);
}
export function formatSum(n: number): string {
  return n.toLocaleString("ru-RU").replace(/\u00a0/g, " ") + " so'm";
}
/** Server-side: rebuild cart lines from trusted prices; unknown ids are dropped. */
export function priceCart(input: { id: string; qty: number }[], extra: ServiceOption[] = []): CartLine[] {
  const out: CartLine[] = [];
  const quantities = new Map<string, number>();
  for (const i of input) {
    if (Number.isFinite(i.qty)) quantities.set(i.id, (quantities.get(i.id) ?? 0) + Math.floor(i.qty));
  }
  for (const [id, qty] of quantities) {
    const opt = ALL_OPTIONS.find((o) => o.id === id) ?? extra.find((o) => o.id === id);
    if (opt && qty >= opt.min && qty <= 100000) out.push({ id: opt.id, name: opt.name, price: unitPrice(opt, qty), qty });
  }
  if (quantities.has('buklet-design')) {
    const booklet = out.find((line) => line.id === 'buklet');
    if (booklet) out.push({ id: 'buklet-design', name: 'Buklet dizayni', price: bookletDesignPrice(booklet.qty), qty: 1 });
  }
  return out;
}
