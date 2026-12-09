import { useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SERVICE_OPTIONS, unitPrice, type ServiceOption } from '@/lib/service-catalog';
import { formatSum, type CartLine } from '@/lib/catalog';
import vizitka from '@/assets/vizitka.webp';
import buklet from '@/assets/buklet.webp';
import futbolka from '@/assets/futbolka.webp';
import kepka from '@/assets/kepka.webp';
import akril from '@/assets/akril.webp';
import etiketka from '@/assets/etiketka.webp';

export const SERVICE_IMAGES: Record<string, string> = { vizitka: vizitka, buklet: buklet, futbolka: futbolka, kepka: kepka, akril: akril, etiketka: etiketka };
export type SetQuantity = (id: string, name: string, price: number, qty: number) => void;
export function ProductScreen({ category, cart, setQty }: { category: string; cart: CartLine[]; setQty: SetQuantity }) {
  return <div className="space-y-5">
    <figure><img src={SERVICE_IMAGES[category]} alt={category === 'akril' ? 'Akril menu stend namunasi' : `${category} namunasi`} className="aspect-[4/3] w-full rounded-lg object-cover" /><figcaption className="mt-1 text-right text-[10px] text-muted-foreground">Namunaviy tasvir</figcaption></figure>
    {category === 'vizitka' && <p className="text-sm text-muted-foreground">Barchasi oldi-orqa pechat bilan. Ko‘p sonli buyurtmalarda narx kelishiladi.</p>}
    {category === 'futbolka' && <p className="text-sm text-muted-foreground">Logo yoki rasmingizni bosamiz. O‘zingiz olib kelgan futbolka va matolarga pechat narxi alohida kelishiladi.</p>}
    {category === 'kepka' && <p className="text-sm text-muted-foreground">Kepkaga brendingiz logosi yoki rasmingiz bosiladi.</p>}
    {category === 'akril' && <p className="text-sm text-muted-foreground">Mustahkam, chiroyli va uzoq muddat foydalanish uchun akril menu stendlar.</p>}
    {(SERVICE_OPTIONS[category] ?? []).map(option => <ProductOption key={option.id} option={option} cart={cart} setQty={setQty} />)}
    {category === 'buklet' && <div className="space-y-3 border-t border-border pt-4 text-sm">
      <label className="flex items-center justify-between gap-3 font-semibold"><span>Dizayn xizmati · 50 000 so‘m</span><input type="checkbox" checked={cart.some(line => line.id === 'buklet-design')} disabled={!cart.some(line => line.id === 'buklet')} onChange={e => setQty('buklet-design','Buklet dizayni',50000,e.target.checked ? 1 : 0)} className="size-5 accent-primary" /></label>
      <p className="text-success">1 000 tadan oshiq buyurtmada dizayn — bepul.</p>
      <p className="text-muted-foreground">1 000 tadan oshiq buyurtmalar uchun alohida chegirma kelishiladi. Boshqa viloyatlarga ham yuboramiz: yetkazib berish narxining 50% sizdan. 1 000 tadan oshsa yetkazishda ham chegirma bor.</p>
    </div>}
  </div>;
}
export function ProductOption({ option, cart, setQty }: { option: ServiceOption; cart: CartLine[]; setQty: SetQuantity }) {
  const current = cart.find(line => line.id === option.id)?.qty ?? 0;
  const [draft, setDraft] = useState(option.min);
  const quantity = current || draft;
  const change = (qty: number) => {
    const next = Math.min(100000, Math.max(0, Math.floor(qty)));
    setDraft(next);
    if (current) setQty(option.id,option.name,unitPrice(option,next),next);
  };
  return <article className="rounded-lg border border-border bg-card p-4 shadow-card">
    <h3 className="font-bold">{option.name}</h3>
    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">{option.tiers.map((tier,index) => {
      const next = option.tiers[index+1];
      return <span key={tier.min}>{tier.min}{next ? `–${next.min-1}` : '+'} dona · <b className="text-foreground">{formatSum(tier.price)}</b></span>;
    })}</div>
    <div className="mt-4 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1"><Button variant="outline" size="icon" aria-label={`${option.name}: kamaytirish`} onClick={() => change(Math.max(option.min,quantity-1))}><Minus /></Button><input aria-label={`${option.name}: soni`} className="h-9 w-16 rounded-md border border-input bg-background text-center font-semibold" inputMode="numeric" value={quantity} onChange={e => change(Number(e.target.value.replace(/\D/g,'')))} /><Button variant="outline" size="icon" aria-label={`${option.name}: ko‘paytirish`} onClick={() => change(quantity+1)}><Plus /></Button></div>
      <span className="text-sm font-bold text-primary">{formatSum(unitPrice(option,quantity))}<span className="block text-right text-[10px] font-normal text-muted-foreground">/ dona</span></span>
    </div>
    <div className="mt-3 flex flex-wrap gap-1">{[...new Set([option.min,...option.tiers.slice(1).map(t => t.min)])].map(qty => <Button key={qty} size="sm" variant={qty === quantity ? 'secondary' : 'outline'} onClick={() => change(qty)}>{qty} dona</Button>)}</div>
    <p className="mt-3 flex justify-between text-sm"><span>Jami</span><b>{formatSum(unitPrice(option,quantity)*quantity)}</b></p>
    {quantity < option.min && <p className="mt-2 text-xs text-destructive">Kamida {option.min} dona.</p>}
    <Button className="mt-3 w-full" disabled={quantity<option.min} onClick={() => setQty(option.id,option.name,unitPrice(option,quantity),quantity)}><ShoppingBag />{current ? 'Savatda' : 'Savatga qo‘shish'}</Button>
  </article>;
}