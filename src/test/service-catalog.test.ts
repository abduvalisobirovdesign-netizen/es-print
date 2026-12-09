import { describe, expect, it } from 'vitest';
import { priceCart } from '@/lib/catalog';
import { ALL_OPTIONS, bookletDesignPrice, deliveryCustomerShare, canManageAllOrders, canManageBrand, ORDER_STATUSES } from '@/lib/service-catalog';
describe('ES PRINT narx qoidalari', () => {
  const rules: [string, number, number][] = [
    ['vizitka-premium-lam',1,1200],['vizitka-premium-lam',300,1000],['vizitka-premium',1,1000],['vizitka-premium',300,800],['vizitka-lam',299,800],['vizitka-lam',300,700],['vizitka-nolam',299,600],['vizitka-nolam',300,500],
    ['buklet',300,1800],['buklet',500,1500],['buklet',800,1200],['buklet',1000,1100],
    ['futbolka-xb',3,70000],['futbolka-xb',6,60000],['futbolka-xb',11,55000],['futbolka-xb',21,50000],['futbolka-xb',31,45000],['futbolka-xb',71,40000],['futbolka-xb',101,35000],
    ['futbolka-amina',3,85000],['futbolka-amina',6,75000],['futbolka-amina',11,65000],['futbolka-amina',21,60000],['futbolka-amina',51,55000],['futbolka-amina',81,50000],
    ['futbolka-bogcha',30,45000],['futbolka-bogcha',51,40000],['futbolka-bogcha',71,35000],
    ['kepka',1,50000],['kepka',6,45000],['kepka',11,40000],['kepka',31,35000],['kepka',101,30000],
    ['akril-menu',1,40000],['akril-menu',6,38000],['akril-menu',11,35000],['akril-menu',21,30000],['akril-menu',50,30000],['akril-menu',51,28000],
  ];
  it.each(rules)('%s at %i units costs %i each', (id,qty,price) => { expect(priceCart([{id,qty}])[0]?.price).toBe(price); });
  for (const opt of ALL_OPTIONS) {
    if (opt.min > 1) it(`${opt.id} rejects below its minimum`, () => { expect(priceCart([{ id: opt.id, qty: opt.min - 1 }])).toEqual([]); });
    for (const tier of opt.tiers.slice(1)) {
      it(`${opt.id} applies discount exactly at ${tier.min}`, () => {
        expect(priceCart([{id:opt.id,qty:tier.min-1}])[0]?.price).not.toBe(tier.price);
        expect(priceCart([{id:opt.id,qty:tier.min}])[0]?.price).toBe(tier.price);
      });
    }
  }
  it('booklet design costs 50000 at 1000 units',()=>expect(bookletDesignPrice(1000)).toBe(50000));
  it('booklet design is free above 1000 units',()=>expect(bookletDesignPrice(1001)).toBe(0));
  it('includes design charge with booklet only',()=>expect(priceCart([{id:'buklet',qty:1000},{id:'buklet-design',qty:1}]).at(-1)?.price).toBe(50000));
  it('free design line retained above 1000',()=>expect(priceCart([{id:'buklet',qty:1001},{id:'buklet-design',qty:1}]).at(-1)?.price).toBe(0));
  it('customer pays half the delivery charge',()=>expect(deliveryCustomerShare(40000)).toBe(20000));
  it('brand cannot manage all orders',()=>expect(canManageAllOrders(['brand','customer'])).toBe(false));
  it('admin can manage orders',()=>expect(canManageAllOrders(['admin'])).toBe(true));
  it('customer cannot manage brand listings',()=>expect(canManageBrand(['customer'])).toBe(false));
  it('brand can manage own listings',()=>expect(canManageBrand(['brand'])).toBe(true));
  it('supports three requested order states',()=>expect(ORDER_STATUSES).toEqual(['Qabul qilindi','Tayyor','Yetkazildi']));
});