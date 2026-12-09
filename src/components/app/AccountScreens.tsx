import { useEffect, useState, type ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useRouter } from '@tanstack/react-router';
import { Store, User, ArrowRight, Plus, Pencil, Trash2, Upload, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { lovable } from '@/integrations/lovable-client';
import { supabase } from '@/integrations/supabase/client';
import { chooseAccountMode, listBrandProducts, saveBrandProduct, deleteBrandProduct, listAdminOrders, updateOrderStatus } from '@/lib/brand.functions';
import { formatSum } from '@/lib/catalog';
import { ORDER_STATUSES } from '@/lib/service-catalog';
import logo from '@/assets/es-print-logo.png';

export function EntryScreen({ signedIn, authError }: { signedIn: boolean; authError: string | null }) {
  const [mode, setMode] = useState<'customer'|'brand'>('customer');
  const router = useRouter();
  const qc = useQueryClient();
  const choose = useServerFn(chooseAccountMode);
  useEffect(() => { if (sessionStorage.getItem('esprint-entry-mode') === 'brand') setMode('brand'); }, []);
  const m = useMutation({ mutationFn: choose, onSuccess: () => { void qc.invalidateQueries({queryKey:['account-roles']}); }, onError: e => toast.error(e.message) });
  const select = (next: 'customer'|'brand') => { setMode(next); sessionStorage.setItem('esprint-entry-mode', next); };
  return <div className="relative mx-auto flex min-h-dvh max-w-[440px] flex-col bg-background sm:min-h-[calc(100dvh-3rem)] sm:overflow-hidden sm:rounded-[2rem]">
    <div className="entry-reveal shrink-0 bg-secondary px-6 pt-8 pb-9 text-secondary-foreground"><img src={logo} alt="ES PRINT" className="h-12 w-auto max-w-full rounded-md bg-card p-2" /><p className="mt-8 font-display text-2xl leading-relaxed font-bold">O‘zbekistonda ilk <span className="text-primary">PRINT</span> yo‘nalishidagi online platforma</p><div className="mt-6 h-1 w-12 bg-primary" /></div>
    <div className="flex-1 px-6 py-7">
      <p className="text-xs font-bold text-primary">ES PRINT</p><h1 className="mt-2 font-display text-2xl font-bold">{signedIn ? 'Hisob turini tanlang' : 'Xush kelibsiz!'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{signedIn ? 'Mijoz yoki brend sifatida davom eting.' : 'Mijoz yoki brend hisobingiz bilan kiring.'}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">{([['customer','Mijoz',User],['brand','Brend',Store]] as const).map(([id,label,Icon]) => <Button key={id} variant={mode===id ? 'default' : 'outline'} aria-pressed={mode===id} className="h-20 flex-col" onClick={() => select(id)}><Icon className="size-6" />{label}</Button>)}</div>
      {authError && <p role="alert" className="mt-4 text-sm text-destructive">Kirish yakunlanmadi: {authError}</p>}
      {signedIn ? <Button className="mt-6 h-12 w-full" disabled={m.isPending} onClick={() => m.mutate({ data:mode })}>{m.isPending ? 'Saqlanmoqda...' : 'Davom etish'}<ArrowRight /></Button> : <>
        <Button className="mt-6 h-12 w-full" onClick={() => { void lovable.auth.signIn({ callbackURL:'/', errorCallbackURL:'/', locale:'uz', loginMethod:'google' }).then(r => { if(r.error) toast.error('Kirish yakunlanmadi'); else { void router.invalidate(); void qc.invalidateQueries({queryKey:['account-roles']}); } }); }}><span className="text-lg font-bold">G</span>Google bilan kirish</Button>
        <Button variant="outline" className="mt-3 h-11 w-full" onClick={() => { void lovable.auth.signUp({ callbackURL:'/', errorCallbackURL:'/', locale:'uz', loginMethod:'email' }).then(r => { if(r.error) toast.error('Ro‘yxatdan o‘tish yakunlanmadi'); else void router.invalidate(); }); }}>Email orqali ro‘yxatdan o‘tish</Button>
      </>}
      <p className="mt-6 text-center text-xs text-muted-foreground">Dizayn va bosib chiqarish xizmati · Andijon</p>
    </div>
  </div>;
}
type Product = Awaited<ReturnType<typeof listBrandProducts>>[number];
const input = 'w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-hidden focus:border-primary';
function Field({ label, children }: { label:string; children:ReactNode }) { return <label className="block text-xs font-semibold"><span className="mb-1 block">{label}</span>{children}</label>; }
export function BrandScreen({ manage = false }: { manage?: boolean }) {
  const { data:session } = lovable.auth.useSession();
  const qc = useQueryClient();
  const list = useServerFn(listBrandProducts);
  const save = useServerFn(saveBrandProduct);
  const remove = useServerFn(deleteBrandProduct);
  const q = useQuery({ queryKey:['brand-products'], queryFn:() => list() });
  const [editing,setEditing] = useState<Product|null>(null);
  const [form,setForm] = useState(false);
  const [brand,setBrand] = useState(''); const [name,setName] = useState(''); const [description,setDescription] = useState(''); const [price,setPrice] = useState(''); const [file,setFile] = useState<File|null>(null);
  const begin = (product:Product|null) => { setEditing(product);setBrand(product?.brand_name??'');setName(product?.name??'');setDescription(product?.description??'');setPrice(product ? String(product.price) : '');setFile(null);setForm(true); };
  const m = useMutation({ mutationFn:async () => {
    if (!session) throw new Error('Avval kiring');
    let image_path = editing?.image_path ?? null;
    if (file) {
      if (file.size>5*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('JPG, PNG yoki WEBP rasm yuklang (5 MB gacha)');
      const extension = file.type==='image/png' ? 'png' : file.type==='image/webp' ? 'webp' : 'jpg';
      image_path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
      const {error} = await supabase.storage.from('brand-images').upload(image_path,file,{contentType:file.type});
      if(error) throw new Error('Rasm yuklanmadi');
    }
    return save({ data:{ ...(editing ? {id:editing.id} : {}),brand_name:brand,name,description,price:Number(price),image_path } });
  },onSuccess:() => {setForm(false);toast.success('Xizmat saqlandi');void qc.invalidateQueries({queryKey:['brand-products']});},onError:e=>toast.error(e.message) });
  const del = useMutation({mutationFn:remove,onSuccess:()=>void qc.invalidateQueries({queryKey:['brand-products']}),onError:e=>toast.error(e.message)});
  const products = (q.data??[]).filter(product => !manage || product.user_id===session?.user.id);
  return <div className="space-y-4">
    <div className="flex items-center justify-between gap-2"><h3 className="font-display text-base font-bold">{manage?'Brend xizmatlarim':'Hamkor brendlar'}</h3>{manage && <Button size="sm" onClick={()=>begin(null)}><Plus />Qo‘shish</Button>}</div>
    {manage && <p className="text-xs text-muted-foreground">ES PRINTda mavjud bo‘lmagan xizmatlaringiz.</p>}
    {form && <form className="space-y-3 border-y border-border py-4" onSubmit={e=>{e.preventDefault();m.mutate();}}>
      <Field label="Brend nomi"><input required minLength={2} maxLength={80} className={input} value={brand} onChange={e=>setBrand(e.target.value)} /></Field>
      <Field label="Xizmat nomi"><input required minLength={2} maxLength={120} className={input} value={name} onChange={e=>setName(e.target.value)} /></Field>
      <Field label="Ma’lumot"><textarea maxLength={2000} className={input} value={description} onChange={e=>setDescription(e.target.value)} /></Field>
      <Field label="Narx (so‘m / dona)"><input required type="number" min={1} max={100000000} className={input} value={price} onChange={e=>setPrice(e.target.value)} /></Field>
      <Field label="Rasm · JPG, PNG, WEBP · 5 MB gacha"><input type="file" accept="image/jpeg,image/png,image/webp" className={input} onChange={e=>setFile(e.target.files?.[0]??null)} /></Field>
      {file && <p className="flex items-center gap-2 text-xs"><Upload className="size-4" />{file.name}</p>}
      <div className="flex gap-2"><Button disabled={m.isPending}>{m.isPending?'Saqlanmoqda...':'Saqlash'}</Button><Button type="button" variant="outline" onClick={()=>setForm(false)}>Bekor qilish</Button></div>
    </form>}
    {q.isLoading ? <p className="text-sm text-muted-foreground">Yuklanmoqda...</p> : q.isError ? <p role="alert" className="text-sm text-destructive">{q.error.message}</p> : !products.length ? <p className="py-6 text-center text-sm text-muted-foreground">Hozircha xizmatlar yo‘q</p> : products.map(product=><article key={product.id} className="overflow-hidden rounded-lg border border-border bg-card">
      {product.image_url && <img src={product.image_url} alt={product.name} className="aspect-[4/3] w-full object-cover" />}
      <div className="p-4"><p className="text-xs font-bold text-primary">{product.brand_name}</p><h4 className="mt-1 font-bold">{product.name}</h4><p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{product.description}</p><p className="mt-3 font-bold">{formatSum(product.price)}</p>
        {manage && <div className="mt-3 flex gap-2"><Button variant="outline" size="sm" onClick={()=>begin(product)}><Pencil />Tahrirlash</Button><Button variant="ghost" size="icon" aria-label={`${product.name}: o‘chirish`} disabled={del.isPending} onClick={()=>{if(window.confirm('Xizmatni o‘chirasizmi?'))del.mutate({data:product.id});}}><Trash2 /></Button></div>}
      </div>
    </article>)}
  </div>;
}
export function AdminScreen() {
  const qc=useQueryClient();const list=useServerFn(listAdminOrders);const update=useServerFn(updateOrderStatus);
  const q=useQuery({queryKey:['admin-orders'],queryFn:()=>list(),refetchInterval:30000});
  const [filter,setFilter]=useState('Barchasi');
  const m=useMutation({mutationFn:update,onSuccess:()=>{toast.success('Buyurtma holati yangilandi');void qc.invalidateQueries({queryKey:['admin-orders']});void qc.invalidateQueries({queryKey:['orders']});},onError:e=>toast.error(e.message)});
  return <div className="space-y-4"><h3 className="font-display font-bold">Buyurtmalarni boshqarish</h3><select aria-label="Holat bo‘yicha saralash" className={input} value={filter} onChange={e=>setFilter(e.target.value)}>{['Barchasi',...ORDER_STATUSES].map(status=><option key={status}>{status}</option>)}</select>
    {q.isLoading ? <p>Yuklanmoqda...</p> : q.isError ? <p className="text-destructive">{q.error.message}</p> : <><p className="text-xs text-muted-foreground">{q.data?.length??0} ta buyurtma</p>{(q.data??[]).filter(order=>filter==='Barchasi'||order.status===filter).map(order=><article key={order.id} className="rounded-lg border border-border bg-card p-4"><div className="flex justify-between gap-2 text-sm"><b>#{order.order_number}</b><span className="text-primary">{order.status}</span></div><p className="mt-2 text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString('uz-UZ')}</p><p className="mt-2 text-sm">{order.email??'Mijoz'}</p><a className="text-sm font-bold text-primary" href={`tel:${order.phone}`}>{order.phone}</a><p className="mt-1 text-sm">{order.address}</p>{order.comment&&<p className="mt-2 text-sm text-muted-foreground">{order.comment}</p>}<ul className="mt-3 text-sm">{Array.isArray(order.items)&&order.items.map((item,index)=>{if(!item||typeof item!=='object'||Array.isArray(item))return null;return <li key={index}>{String(item['qty'])} × {String(item['name'])}</li>;})}</ul><b className="mt-3 block">{formatSum(order.total)}</b><div className="mt-3 flex flex-wrap gap-2">{ORDER_STATUSES.map(status=><Button key={status} size="sm" variant={order.status===status?'secondary':'outline'} disabled={m.isPending||order.status===status} onClick={()=>m.mutate({data:{id:order.id,status}})}>{order.status===status&&<CheckCircle2 />}{status}</Button>)}</div></article>)}</>}
  </div>;
}