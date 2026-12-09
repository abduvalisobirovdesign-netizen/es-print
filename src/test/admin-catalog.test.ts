import { describe, it, expect } from 'vitest';
import { catalogOption } from '@/lib/service-catalog';
import { priceCart } from '@/lib/catalog';
describe('admin catalog pricing', () => {
  const opt = catalogOption({ id: 'abc', name: 'Taklifnoma', min_qty: 50, tiers: [{ min: 100, price: 3000 }, { min: 50, price: 4000 }] })!;
  it('uses tier price by quantity', () => {
    expect(priceCart([{ id: 'p:abc', qty: 60 }], [opt])[0]?.price).toBe(4000);
    expect(priceCart([{ id: 'p:abc', qty: 100 }], [opt])[0]?.price).toBe(3000);
  });
  it('rejects below minimum and unknown items', () => {
    expect(priceCart([{ id: 'p:abc', qty: 10 }], [opt])).toEqual([]);
    expect(priceCart([{ id: 'p:abc', qty: 60 }])).toEqual([]);
  });
});
