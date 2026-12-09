export type PriceTier = { min: number; price: number };
export type ServiceOption = { id: string; name: string; short: string; price: number; min: number; tiers: PriceTier[] };
const option = (id: string, name: string, min: number, tiers: PriceTier[]): ServiceOption => ({ id, name, short: name, min, tiers, price: tiers[0]?.price ?? 0 });
export const VIZITKA_OPTIONS: ServiceOption[] = [
  option('vizitka-premium-lam', 'Premium Gold / Silver / Laminat', 1, [{ min: 1, price: 1200 }, { min: 300, price: 1000 }]),
  option('vizitka-premium', 'Premium Gold / Silver', 1, [{ min: 1, price: 1000 }, { min: 300, price: 800 }]),
  option('vizitka-lam', '300gr qog‘oz / Laminat', 1, [{ min: 1, price: 800 }, { min: 300, price: 700 }]),
  option('vizitka-nolam', '300gr qog‘oz', 1, [{ min: 1, price: 600 }, { min: 300, price: 500 }]),
];
export const SERVICE_OPTIONS: Record<string, ServiceOption[]> = {
  vizitka: VIZITKA_OPTIONS,
  buklet: [option('buklet', 'Buklet — bosib chiqarish', 300, [{ min: 300, price: 1800 }, { min: 500, price: 1500 }, { min: 800, price: 1200 }, { min: 1000, price: 1100 }])],
  futbolka: [
    option('futbolka-xb', 'Xb Trikotaj futbolka', 3, [{ min: 3, price: 70000 }, { min: 6, price: 60000 }, { min: 11, price: 55000 }, { min: 21, price: 50000 }, { min: 31, price: 45000 }, { min: 71, price: 40000 }, { min: 101, price: 35000 }]),
    option('futbolka-amina', 'Amina futbolka', 3, [{ min: 3, price: 85000 }, { min: 6, price: 75000 }, { min: 11, price: 65000 }, { min: 21, price: 60000 }, { min: 51, price: 55000 }, { min: 81, price: 50000 }]),
    option('futbolka-bogcha', 'Bog‘cha uchun futbolka + shortik', 30, [{ min: 30, price: 45000 }, { min: 51, price: 40000 }, { min: 71, price: 35000 }]),
  ],
  kepka: [option('kepka', 'Logo yoki rasmli kepka', 1, [{ min: 1, price: 50000 }, { min: 6, price: 45000 }, { min: 11, price: 40000 }, { min: 31, price: 35000 }, { min: 101, price: 30000 }])],
  akril: [option('akril-menu', 'Akril menu stend', 1, [{ min: 1, price: 40000 }, { min: 6, price: 38000 }, { min: 11, price: 35000 }, { min: 21, price: 30000 }, { min: 51, price: 28000 }])],
};
export const ALL_OPTIONS = Object.values(SERVICE_OPTIONS).flat();
export function unitPrice(option: ServiceOption, qty: number): number {
  return option.tiers.reduce((price, tier) => qty >= tier.min ? tier.price : price, option.price);
}
export function bookletDesignPrice(qty: number): number { return qty > 1000 ? 0 : 50000; }
export function deliveryCustomerShare(cost: number): number { return cost * 0.5; }
export const ORDER_STATUSES = ['Qabul qilindi', 'Tayyor', 'Yetkazildi'] as const;
export function canManageAllOrders(roles: string[]): boolean { return roles.includes('admin'); }
export function canManageBrand(roles: string[]): boolean { return roles.includes('brand'); }
export const CATALOG_CATEGORIES = [['taklifnoma','Taklifnoma'],['etiketka','Etiketka'],['dizayn','Dizayn'],['vizitka','Vizitka'],['buklet','Buklet'],['futbolka','Futbolkalar'],['kepka','Kepkalar'],['akril','Akril menu']] as const;
export const catalogLineId = (id: string) => `p:${id}`;
/** Admin-added product → a priced option; tiers sorted, invalid ones dropped. */
export function catalogOption(row: { id: string; name: string; min_qty: number; tiers: unknown }): ServiceOption | null {
  const raw = Array.isArray(row.tiers) ? row.tiers : [];
  const tiers = raw.flatMap((t): PriceTier[] => {
    if (!t || typeof t !== 'object') return [];
    const min = Number((t as Record<string, unknown>)['min']); const price = Number((t as Record<string, unknown>)['price']);
    return Number.isInteger(min) && min >= 1 && Number.isInteger(price) && price > 0 ? [{ min, price }] : [];
  }).sort((a, b) => a.min - b.min);
  if (!tiers.length) return null;
  return option(catalogLineId(row.id), row.name, Math.max(1, row.min_qty), tiers);
}
