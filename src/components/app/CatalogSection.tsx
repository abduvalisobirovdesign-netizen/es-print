import { useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { deleteCatalogProduct, listCatalogProducts, saveCatalogProduct } from '@/lib/catalog.functions';
import { catalogOption } from '@/lib/service-catalog';
import type { CartLine } from '@/lib/catalog';
import { ProductOption, type SetQuantity } from './ServiceScreens';

type Category = 'taklifnoma' | 'etiketka' | 'dizayn' | 'vizitka' | 'buklet' | 'futbolka' | 'kepka' | 'akril';
type Row = Awaited<ReturnType<typeof listCatalogProducts>>[number];
const input = 'w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-hidden focus:border-primary';

export function CatalogSection({ category, isAdmin, cart, setQty, intro, sections }: { category: Category; isAdmin: boolean; cart: CartLine[]; setQty: SetQuantity; intro?: ReactNode; sections?: string[] }) {
  const list = useServerFn(listCatalogProducts);
  const remove = useServerFn(deleteCatalogProduct);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['catalog', category], queryFn: () => list({ data: category }) });
  const [editing, setEditing] = useState<{ id: string | null; section: string } | null>(null);
  const del = useMutation({ mutationFn: remove, onSuccess: () => { toast.success('O‘chirildi'); void qc.invalidateQueries({ queryKey: ['catalog', category] }); }, onError: e => toast.error(e.message) });
  const rows = q.data ?? [];
  const groups = sections?.length ? sections : [''];
  const known = new Set(groups);
  const inGroup = (g: string, i: number) => rows.filter(r => r.section === g || (i === 0 && !known.has(r.section)));
  return <div className="space-y-4">
    {intro}
    {q.isLoading ? <p className="text-sm text-muted-foreground">Yuklanmoqda...</p> : q.isError ? <p role="alert" className="text-sm text-destructive">{q.error.message}</p> : groups.map((g, gi) => {
      const items = inGroup(g, gi);
      return <section key={g || 'default'} className="space-y-3">
        {(g || isAdmin) && <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
          <span className="min-w-0 font-semibold">{g || 'Mahsulotlar'}</span>
          {isAdmin ? <Button size="sm" aria-label={`${g || 'Mahsulot'}: qo‘shish`} onClick={() => setEditing({ id: null, section: g })}><Plus />Qo‘shish</Button> : items.length === 0 && <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Tez kunda</span>}
        </div>}
        {editing && editing.id === null && editing.section === g && <ProductForm key={`new-${g}`} category={category} section={g} row={null} onClose={() => setEditing(null)} />}
        {items.map(row => {
          if (editing?.id === row.id) return <ProductForm key={row.id} category={category} section={row.section} row={row} onClose={() => setEditing(null)} />;
          const option = catalogOption(row);
          return <div key={row.id} className={row.active ? '' : 'opacity-60'}>
            {row.image_urls.length > 0 && <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto rounded-t-lg">{row.image_urls.map((u, i) => <img key={u} src={u} alt={`${row.name} — ${i + 1}-rasm`} loading="lazy" className={`aspect-[4/3] shrink-0 snap-center rounded-lg object-cover ${row.image_urls.length > 1 ? 'w-[85%]' : 'w-full'}`} />)}</div>}
            {row.description && <p className="whitespace-pre-wrap bg-card px-4 pt-3 text-sm text-muted-foreground">{row.description}</p>}
            {option && <ProductOption option={option} cart={cart} setQty={setQty} />}
            {isAdmin && <div className="mt-2 flex flex-wrap items-center gap-2">{!row.active && <span className="flex items-center gap-1 text-xs text-muted-foreground"><EyeOff className="size-3" />Yashirilgan</span>}<Button size="sm" variant="outline" onClick={() => setEditing({ id: row.id, section: row.section })}><Pencil />Tahrirlash</Button><Button size="sm" variant="ghost" aria-label={`${row.name}: o‘chirish`} disabled={del.isPending} onClick={() => { if (window.confirm('Mahsulotni o‘chirasizmi?')) del.mutate({ data: row.id }); }}><Trash2 /></Button></div>}
          </div>;
        })}
      </section>;
    })}
  </div>;
}

function ProductForm({ category, section, row, onClose }: { category: Category; section: string; row: Row | null; onClose: () => void }) {
  const save = useServerFn(saveCatalogProduct);
  const qc = useQueryClient();
  const initial = Array.isArray(row?.tiers) ? (row.tiers as { min: number; price: number }[]) : [];
  const [name, setName] = useState(row?.name ?? '');
  const [description, setDescription] = useState(row?.description ?? '');
  const [minQty, setMinQty] = useState(String(row?.min_qty ?? 1));
  const [tiers, setTiers] = useState(() => [0, 1, 2].map(i => ({ min: initial[i] ? String(initial[i].min) : '', price: initial[i] ? String(initial[i].price) : '' })));
  const [active, setActive] = useState(row?.active ?? true);
  const [kept, setKept] = useState<{ path: string; url: string }[]>(() => (row?.image_paths ?? []).map((path, i) => ({ path, url: row?.image_urls[i] ?? '' })));
  const [files, setFiles] = useState<File[]>([]);
  const m = useMutation({
    mutationFn: async () => {
      if (kept.length + files.length > 10) throw new Error('Ko‘pi bilan 10 ta rasm');
      const image_paths = kept.map(k => k.path);
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('JPG, PNG yoki WEBP rasm yuklang (5 MB gacha)');
        const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
        const path = `catalog/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from('brand-images').upload(path, file, { contentType: file.type });
        if (error) throw new Error('Rasm yuklanmadi');
        image_paths.push(path);
      }
      const min_qty = Math.max(1, Number(minQty) || 1);
      const parsed = tiers.map((t, i) => ({ min: i === 0 ? min_qty : Number(t.min), price: Number(t.price) })).filter(t => t.min >= 1 && t.price >= 1);
      if (!parsed.length) throw new Error('Narxni kiriting');
      return save({ data: { ...(row ? { id: row.id } : {}), category, section, name, description, image_paths, min_qty, tiers: parsed, active } });
    },
    onSuccess: () => { toast.success('Saqlandi'); void qc.invalidateQueries({ queryKey: ['catalog', category] }); onClose(); },
    onError: e => toast.error(e.message),
  });
  const setTier = (i: number, key: 'min' | 'price', v: string) => setTiers(ts => ts.map((t, j) => j === i ? { ...t, [key]: v.replace(/\D/g, '') } : t));
  return <form className="space-y-3 rounded-lg border border-border bg-card p-4" onSubmit={e => { e.preventDefault(); m.mutate(); }}>
    <label className="block text-xs font-semibold">Nomi<input required minLength={2} maxLength={120} className={input} value={name} onChange={e => setName(e.target.value)} /></label>
    <label className="block text-xs font-semibold">Ma’lumot<textarea maxLength={2000} rows={3} className={input} value={description} onChange={e => setDescription(e.target.value)} /></label>
    {section && <p className="text-xs font-bold text-primary">{section}</p>}
    {kept.length > 0 && <div className="flex flex-wrap gap-2">{kept.map(k => <div key={k.path} className="relative"><img src={k.url} alt="" className="size-20 rounded-md object-cover" /><button type="button" aria-label="Rasmni olib tashlash" className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground" onClick={() => setKept(ks => ks.filter(x => x.path !== k.path))}><X className="size-3" /></button></div>)}</div>}
    <label className="block text-xs font-semibold">Rasmlar · bir nechtasini tanlang · JPG, PNG, WEBP · 5 MB gacha<input type="file" multiple accept="image/jpeg,image/png,image/webp" className={input} onChange={e => setFiles(f => [...f, ...Array.from(e.target.files ?? [])])} /></label>
    {files.length > 0 && <p className="text-xs text-muted-foreground">Yangi rasmlar: {files.length} ta <button type="button" className="underline" onClick={() => setFiles([])}>tozalash</button></p>}
    <label className="block text-xs font-semibold">Eng kam soni (dona)<input inputMode="numeric" className={input} value={minQty} onChange={e => setMinQty(e.target.value.replace(/\D/g, ''))} /></label>
    <fieldset className="space-y-2"><legend className="text-xs font-semibold">Narx (so‘m / dona)</legend>
      {tiers.map((t, i) => <div key={i} className="grid grid-cols-2 gap-2">
        {i === 0 ? <p className="self-center text-xs text-muted-foreground">{minQty || 1} donadan</p> : <input aria-label={`${i + 1}-narx: necha donadan`} placeholder="… donadan" inputMode="numeric" className={input} value={t.min} onChange={e => setTier(i, 'min', e.target.value)} />}
        <input aria-label={`${i + 1}-narx`} required={i === 0} placeholder={i === 0 ? 'Narx' : 'Chegirmali narx'} inputMode="numeric" className={input} value={t.price} onChange={e => setTier(i, 'price', e.target.value)} />
      </div>)}
    </fieldset>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={active} onChange={e => setActive(e.target.checked)} />Mijozlarga ko‘rinsin</label>
    <div className="flex gap-2"><Button disabled={m.isPending}>{m.isPending ? 'Saqlanmoqda...' : 'Saqlash'}</Button><Button type="button" variant="outline" onClick={onClose}>Bekor qilish</Button></div>
  </form>;
}
