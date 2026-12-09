import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft, Clock, CreditCard, Home, Instagram, LogOut, MapPin, Minus, Music2, Palette, Phone,
  Plus, Printer, Send, ShoppingBag, Sparkles, Truck, User, Youtube, Handshake, Mail, CheckCircle2, AlertCircle, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable-client";
import { ADMIN, priceCart, cartTotal, formatSum, lineTotal, type CartLine } from "@/lib/catalog";
import { createOrder, listMyOrders } from "@/lib/orders.functions";
import { cn } from "@/lib/utils";
import { Button } from '@/components/ui/button';
import { ProductScreen, SERVICE_IMAGES } from './ServiceScreens';
import { EntryScreen, BrandScreen, AdminScreen } from './AccountScreens';
import { CatalogSection } from './CatalogSection';
import { MusicScreen } from './MusicScreen';
import { HumoWelcome } from './HumoWelcome';
import { getMyRoles } from '@/lib/brand.functions';
import { canManageAllOrders, canManageBrand } from '@/lib/service-catalog';
import logoAsset from "@/assets/es-print-logo.png";

type Tab = "home" | "cart" | "kabinet" | "aloqa";
type Screen = null | "buklet" | "futbolka" | "kepka" | "akril" | "etiketka" | "brand" | "admin" | "vizitka" | "dizayn" | "print" | "music" | "taklifnoma" | "partners" | "checkout";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-xl bg-card px-3 py-1.5", className)}>
      <img src={logoAsset} alt="ES PRINT" width={1015} height={300} fetchPriority="high" className="h-8 w-auto" />
    </span>
  );
}

export function EsPrintApp({ authError }: { authError: string | null }) {
  const [tab, setTab] = useState<Tab>("home");
  const [screen, setScreen] = useState<Screen>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [welcomeFinished, setWelcomeFinished] = useState(false);
  const finishWelcome = useCallback(() => setWelcomeFinished(true), []);
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const { data: session, isPending: sessionPending } = lovable.auth.useSession();
  useEffect(() => { if (!session) setWelcomeFinished(false); }, [session]);
  const loadRoles = useServerFn(getMyRoles);
  const roles = useQuery({ queryKey: ['account-roles', session?.user.id], queryFn: () => loadRoles(), enabled: !!session });
  const setQty = (id: string, name: string, price: number, qty: number) =>
    setCart(current => {
      const rest = current.filter(line => line.id !== id);
      const custom = rest.filter(line => line.id.startsWith('p:'));
      const next = [...custom, ...(qty > 0 && id.startsWith('p:') ? [{ id, name, price, qty }] : [])];
      return [...priceCart([...rest.filter(line => !line.id.startsWith('p:')), ...(qty > 0 && !id.startsWith('p:') ? [{ id, qty }] : [])]), ...next];
    });
  if (sessionPending || (session && roles.isLoading)) return <div className="grid min-h-dvh place-items-center bg-background"><div className="entry-reveal text-center"><Logo /><p className="mt-4 text-sm text-muted-foreground">Yuklanmoqda...</p></div></div>;
  if (!session || (roles.data && roles.data.length === 0)) return <div className="min-h-dvh bg-frame sm:py-6"><EntryScreen signedIn={!!session} authError={authError} /></div>;
  if (roles.isError) return <div className="grid min-h-dvh place-items-center bg-background"><div className="text-center"><p className="mb-3 text-destructive">{roles.error.message}</p><Button onClick={() => void roles.refetch()}>Qayta urinish</Button></div></div>;
  const isBrand = canManageBrand(roles.data ?? []);
  const isAdmin = canManageAllOrders(roles.data ?? []);

  return (
    <div className="min-h-dvh bg-frame sm:py-6">
      <div className="entry-reveal relative mx-auto flex min-h-dvh w-full max-w-[440px] flex-col overflow-hidden bg-background font-sans h-dvh sm:h-[calc(100dvh-3rem)] sm:rounded-[2rem] sm:shadow-2xl">
        {authError && (
          <div className="m-4 mb-0 flex items-start gap-2 rounded-xl bg-accent p-3 text-sm text-accent-foreground">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Kirish yakunlanmadi</p>
              <p>{authError}</p>
              <Button variant="ghost" className="mt-1 font-bold underline" onClick={() => void lovable.auth.signIn({ callbackURL: "/", errorCallbackURL: "/", locale: "uz" })}>Qayta urinish</Button>
            </div>
          </div>
        )}
        {!welcomeFinished && <HumoWelcome onComplete={finishWelcome} />}
        <main inert={!welcomeFinished} className="min-h-0 flex-1 overflow-y-auto pb-24">
          {tab === "home" && <HomeTab open={setScreen} isBrand={isBrand} isAdmin={isAdmin} />}
          {tab === "cart" && <CartTab cart={cart} setQty={setQty} onCheckout={() => setScreen("checkout")} onBrowse={() => setTab("home")} />}
          {tab === "kabinet" && <KabinetTab open={setScreen} isBrand={isBrand} isAdmin={isAdmin} />}
          {tab === "aloqa" && <AloqaTab />}
        </main>

        <nav inert={!welcomeFinished} className="absolute inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-border bg-card/95 px-2 pt-2 pb-safe backdrop-blur">
          {([
            ["home", "Asosiy", Home], ["cart", "Savat", ShoppingBag], ["kabinet", "Kabinet", User], ["aloqa", "Aloqa", Phone],
          ] as const).map(([id, label, Icon]) => (
            <Button variant="ghost" key={id} onClick={() => { setTab(id); setScreen(null); }}
              className={cn("h-auto relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold", tab === id ? "text-primary" : "text-muted-foreground")}>
              <Icon className="size-5" />
              {label}
              {id === "cart" && count > 0 && (
                <span className="absolute top-0 right-[22%] min-w-5 rounded-full bg-primary px-1 text-[10px] leading-5 text-primary-foreground">{count > 999 ? "999+" : count}</span>
              )}
            </Button>
          ))}
        </nav>

        {screen && (
          <div className="absolute inset-0 z-30 flex flex-col bg-background animate-in slide-in-from-right-10 fade-in duration-200">
            <header className="flex items-center gap-2 border-b border-border px-3 py-3">
              <Button variant="ghost" onClick={() => setScreen(null)} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-2 text-sm font-bold">
                <ArrowLeft className="size-4" /> Ortga
              </Button>
              <h2 className="min-w-0 flex-1 truncate text-center font-display text-sm font-bold">{SCREEN_TITLES[screen]}</h2>
              <span className="w-[84px]" />
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-32">
              {(screen === "vizitka" || screen === "buklet" || screen === "futbolka" || screen === "kepka" || screen === "akril") && <><ProductScreen category={screen} cart={cart} setQty={setQty} /><div className="mt-5"><CatalogSection category={screen} isAdmin={isAdmin} cart={cart} setQty={setQty} /></div></>}
              {screen === "etiketka" && <CatalogSection category="etiketka" isAdmin={isAdmin} cart={cart} setQty={setQty} intro={<div><img src={SERVICE_IMAGES["etiketka"]} alt="Etiketka namunasi" className="mb-2 aspect-[4/3] w-full rounded-lg object-cover" /><p className="text-xs text-muted-foreground">Namunaviy tasvir</p></div>} sections={["Etiketka va mahsulot yorliqlari"]} />}
              {screen === "brand" && <BrandScreen manage />}
              {screen === "admin" && <AdminScreen />}
              {screen === "dizayn" && <CatalogSection category="dizayn" isAdmin={isAdmin} cart={cart} setQty={setQty} intro={<TaklifnomaButton onClick={() => setScreen("taklifnoma")} />} sections={["Logo dizayn", "Banner va afisha", "Ijtimoiy tarmoq postlari", "Brendbuk"]} />}
              {screen === "taklifnoma" && <CatalogSection category="taklifnoma" isAdmin={isAdmin} cart={cart} setQty={setQty} intro={<TaklifnomaScreen />} sections={["To'y taklifnomasi", "Tug'ilgan kun taklifnomasi", "Korporativ tadbir"]} />}
              {screen === "print" && <PrintScreen open={setScreen} />}
              {screen === "music" && <MusicScreen />}
              {screen === "partners" && <div className="space-y-6"><BrandScreen /><PartnersScreen /></div>}
              {screen === "checkout" && <CheckoutScreen cart={cart} onDone={() => { setCart([]); setScreen(null); setTab("kabinet"); }} />}
            </div>
            {(["vizitka", "buklet", "futbolka", "kepka", "akril", "etiketka", "taklifnoma", "dizayn"].includes(screen)) && count > 0 && (
              <div className="absolute inset-x-0 bottom-0 border-t border-border bg-card p-4 pb-safe">
                <Button variant="ghost" onClick={() => { setScreen(null); setTab("cart"); }} className="flex w-full items-center justify-between rounded-2xl bg-primary px-5 py-4 font-bold text-primary-foreground">
                  <span>Savatga o'tish ({count})</span><span>{formatSum(cartTotal(cart))}</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const SCREEN_TITLES: Record<Exclude<Screen, null>, string> = {
  buklet: "Buklet", futbolka: "Futbolkalar", kepka: "Kepkalar", akril: "Akril menu", etiketka: "Etiketka", brand: "Brend sahifasi", admin: "Admin paneli",
  vizitka: "Vizitka", dizayn: "Dizayn", print: "Print xizmatlari", music: "Music promo",
  taklifnoma: "Taklifnoma", partners: "Hamkor brendlar", checkout: "Buyurtmani rasmiylashtirish",
};

function HomeTab({ open, isBrand, isAdmin }: { open: (s: Screen) => void; isBrand: boolean; isAdmin: boolean }) {
  return (
    <div className="home-reveal">
      <section className="bg-hero px-5 pt-5 pb-8 text-secondary-foreground">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-1 text-[11px] font-bold text-primary-foreground"><Clock className="size-3" /> 24/7</span>
        </div>
        <h1 className="mt-6 font-display text-2xl leading-tight font-bold">ES PRINT</h1>
        <p className="mt-2 text-sm text-secondary-foreground/75">Kutmasdan buyurtma bering. O'zbekiston bo'ylab yetkazib beramiz.</p>
        <Button variant="ghost" onClick={() => open("vizitka")} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">
          <CreditCard className="size-4" /> Vizitka buyurtma qilish
        </Button>
      </section>

      <section className="-mt-4 rounded-t-3xl bg-background px-4 pt-5">
        <h2 className="mb-3 font-display text-sm font-bold">Xizmatlar</h2>
        <div className="grid grid-cols-2 gap-3">
          <ServiceCard icon={<Palette />} title="Dizayn" note="Tez kunda" onClick={() => open("dizayn")} />
          <ServiceCard icon={<Printer />} title="Print xizmatlari" note="Vizitka, buklet va kiyimlar" onClick={() => open("print")} />
          <ServiceCard icon={<Sparkles />} title="Taklifnoma" note="Tez kunda" onClick={() => open("taklifnoma")} />
          <ServiceCard icon={<Music2 />} title="Music promo" note="3 premyera · 1 yangi tizer" onClick={() => open("music")} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {([['vizitka','Vizitkalar','500 so‘mdan'],['buklet','Bukletlar','1 100 so‘mdan'],['futbolka','Futbolkalar','35 000 so‘mdan'],['kepka','Kepkalar','30 000 so‘mdan'],['akril','Akril menu','28 000 so‘mdan'],['etiketka','Etiketka','Tez kunda']] as const).map(([id,title,note]) => <Button variant="ghost" key={id} onClick={() => open(id)} className="h-auto flex-col items-start overflow-hidden rounded-lg border border-border bg-card p-0 text-left shadow-card"><img src={SERVICE_IMAGES[id]} alt={`${title} namunasi`} className="aspect-[4/3] w-full object-cover" /><span className="w-full whitespace-normal p-3"><span className="block font-bold">{title}</span><span className="mt-1 block text-xs text-muted-foreground">{note}</span></span></Button>)}
        </div>
        {(isBrand || isAdmin) && <div className="mt-4 flex gap-2">{isBrand && <Button className="flex-1" onClick={() => open('brand')}>Brend sahifam</Button>}{isAdmin && <Button variant="secondary" className="flex-1" onClick={() => open('admin')}>Admin paneli</Button>}</div>}
        <Button variant="ghost" onClick={() => open("partners")} className="h-auto whitespace-normal mt-3 flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-card">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground"><Handshake className="size-5" /></span>
          <span className="min-w-0 flex-1"><span className="block font-bold">Hamkor brendlar</span><span className="block text-xs text-muted-foreground">ES PRINT bajarmaydigan xizmatlar uchun</span></span>
        </Button>

        <div className="mt-4 flex gap-3 rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">
          <Truck className="size-5 shrink-0 text-primary" />
          <p className="min-w-0">O'zbekiston bo'ylab BTS pochta xizmati yoki yo'nalishdagi transport orqali yetkazamiz. Usul va narx oldindan kelishiladi.</p>
        </div>
      </section>
      <section className="px-5 pt-7 pb-6">
        <h2 className="font-display text-sm font-bold">Buyurtma berish — 6 qadam</h2>
        <ol className="mt-4 space-y-4">
          {[
            'Gmail orqali kiring — keyingi buyurtmada qayta kirish shart emas.',
            'Xizmatni tanlang.',
            'Narx va namunalar bilan tanishing.',
            'Sonini belgilang — savatda jami hisoblanadi. Telefon va manzilni yozing.',
            'Buyurtma adminga yuboriladi, u siz bilan bog‘lanadi.',
            'Holatini Kabinetda kuzating.',
          ].map((step, index) => <li key={step} className="flex items-start gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{index + 1}</span><p className="min-w-0 pt-1 text-sm leading-relaxed text-muted-foreground">{step}</p></li>)}
        </ol>
      </section>
    </div>
  );
}

function ServiceCard({ icon, title, note, onClick }: { icon: ReactNode; title: string; note: string; onClick: () => void }) {
  return (
    <Button variant="ghost" onClick={onClick} className="h-auto min-h-28 whitespace-normal flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-card active:scale-[0.98] transition-transform">
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground [&_svg]:size-5">{icon}</span>
      <span className="min-w-0"><span className="block font-bold leading-tight">{title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{note}</span></span>
    </Button>
  );
}

function QtyControl({ qty, onChange }: { qty: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-muted p-1">
      <Button variant="ghost" aria-label="Kamaytirish" onClick={() => onChange(Math.max(0, qty - 1))} className="grid size-9 place-items-center rounded-full bg-card shadow-card"><Minus className="size-4" /></Button>
      <input aria-label="Soni" inputMode="numeric" value={qty} onChange={(e) => onChange(Math.min(100000, Number(e.target.value.replace(/\D/g, "")) || 0))}
        className="w-14 bg-transparent text-center font-bold outline-hidden" />
      <Button variant="ghost" aria-label="Ko'paytirish" onClick={() => onChange(qty + 1)} className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><Plus className="size-4" /></Button>
    </div>
  );
}

function SoonBadge() {
  return <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">Tez kunda</span>;
}

function TaklifnomaButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" onClick={onClick} className="h-auto whitespace-normal flex w-full items-center gap-3 rounded-2xl bg-primary p-4 text-left text-primary-foreground">
      <Sparkles className="size-6 shrink-0" />
      <span className="min-w-0 flex-1"><span className="block font-display font-bold">Taklifnoma</span><span className="block text-xs opacity-85">To'y, tug'ilgan kun va tadbirlar uchun dizayn</span></span>
    </Button>
  );
}

function TaklifnomaScreen() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-hero p-5 text-secondary-foreground">
        <Sparkles className="size-7 text-primary" />
        <h3 className="mt-3 font-display text-lg font-bold">Taklifnoma dizayni</h3>
        <p className="mt-1 text-sm opacity-80">Quyidagi turlardan tanlang yoki admin bilan bog'lanib kelishing.</p>
      </div>
      <a href={ADMIN.telegram} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-secondary py-4 font-bold text-secondary-foreground"><Send className="size-4" /> Adminga yozish</a>
    </div>
  );
}

function PrintScreen({ open }: { open: (screen: Screen) => void }) {
  return <div className="space-y-3">{([['vizitka','Vizitka'],['buklet','Buklet'],['futbolka','Futbolkalar'],['kepka','Kepkalar'],['akril','Akril menu'],['etiketka','Etiketka']] as const).map(([id,title]) => <Button key={id} variant="outline" className="h-auto w-full justify-start p-3" onClick={() => open(id)}><img src={SERVICE_IMAGES[id]} alt="" className="size-16 rounded-md object-cover" /><span className="whitespace-normal text-left font-bold">{title}</span></Button>)}{["Flayer va listovka", "Stiker", "Banner"].map((t) => <div key={t} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card"><span className="min-w-0 font-semibold">{t}</span><SoonBadge /></div>)}</div>;
}

function PartnersScreen() {
  return (
    <div className="space-y-4 text-sm">
      <p>ES PRINT bajarmaydigan xizmat kerak bo'lsa (masalan, eko-sumka), sizga hamkor brend tavsiya qilinadi va buyurtma tafsilotlari to'g'ridan-to'g'ri o'sha brend administratoriga yuboriladi.</p>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
        <h3 className="font-display font-bold">Hamkorlik shartlari</h3>
        <ul className="mt-3 space-y-2">
          {["1 haftalik bepul sinov muddati", "Buyurtma tushsa narx kelishiladi; buyurtma bo'lmasa sinov uchun haq olinmaydi", "ES PRINTda mavjud xizmatlar takrorlanmaydi (faqat ES PRINT bajara olmaydigan xizmatlar)"].map((t) => (
            <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /><span className="min-w-0">{t}</span></li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl bg-muted p-4">
        <h3 className="font-display font-bold">Kelajak rejasi</h3>
        <p className="mt-2 text-muted-foreground">Avval ES PRINTning o'z xizmatlari bilan boshlaymiz, so'ng O'zbekiston bo'ylab print xizmatlarini yagona raqamli ekotizimga birlashtiramiz.</p>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
        <span className="min-w-0 font-semibold">Hamkor brendlar katalogi</span><SoonBadge />
      </div>
      <a href={ADMIN.telegram} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-primary-foreground"><Handshake className="size-4" /> Hamkor bo'lish</a>
    </div>
  );
}

function CartTab({ cart, setQty, onCheckout, onBrowse }: { cart: CartLine[]; setQty: (id: string, n: string, p: number, q: number) => void; onCheckout: () => void; onBrowse: () => void }) {
  return (
    <div className="p-4">
      <h1 className="font-display text-xl font-bold">Savat</h1>
      {cart.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <ShoppingBag className="size-12 text-muted-foreground" />
          <p className="mt-3 font-semibold">Savat hozircha bo'sh</p>
          <Button variant="ghost" onClick={onBrowse} className="mt-4 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Xizmatlarni ko'rish</Button>
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3">
            {cart.map((l) => (
              <div key={l.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <p className="min-w-0 text-sm font-semibold">{l.name}</p>
                  <Button variant="ghost" aria-label="O'chirish" onClick={() => setQty(l.id, l.name, l.price, 0)} className="text-muted-foreground"><Trash2 className="size-4" /></Button>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{formatSum(l.price)} / dona</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <QtyControl qty={l.qty} onChange={(n) => setQty(l.id, l.name, l.price, n)} />
                  <b className="text-sm">{formatSum(lineTotal(l))}</b>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-secondary p-4 text-secondary-foreground">
            <div className="flex justify-between"><span>Jami</span><b className="font-display">{formatSum(cartTotal(cart))}</b></div>
            <p className="mt-1 text-xs opacity-70">Yetkazib berish narxi admin bilan kelishiladi.</p>
          </div>
          <Button variant="ghost" onClick={onCheckout} className="mt-4 w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground">Buyurtma berish</Button>
        </>
      )}
    </div>
  );
}

function SignInCard({ text }: { text: string }) {
  const router = useRouter();
  const go = (fn: "signIn" | "signUp") => {
    const p = lovable.auth[fn]({ callbackURL: "/", errorCallbackURL: "/", locale: "uz" });
    void p.then((r) => { if (r?.error) toast.error("Kirish yakunlanmadi"); else void router.invalidate(); });
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-center shadow-card">
      <Mail className="mx-auto size-8 text-primary" />
      <p className="mt-2 text-sm">{text}</p>
      <Button variant="ghost" onClick={() => go("signIn")} className="mt-4 w-full rounded-2xl bg-primary py-3.5 font-bold text-primary-foreground">Gmail orqali kirish</Button>
      <Button variant="ghost" onClick={() => go("signUp")} className="mt-2 w-full rounded-2xl bg-muted py-3 text-sm font-bold">Hisob yaratish</Button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1 block text-xs font-bold text-muted-foreground">{label}</span>{children}</label>;
}
const inputCls = "w-full rounded-xl border border-input bg-card px-4 py-3 text-base outline-hidden focus:border-primary";

function CheckoutScreen({ cart, onDone }: { cart: CartLine[]; onDone: () => void }) {
  const { data: session } = lovable.auth.useSession();
  const qc = useQueryClient();
  const submit = useServerFn(createOrder);
  const [phone, setPhone] = useState("+998");
  const [address, setAddress] = useState("");
  const [telegram, setTelegram] = useState("");
  const [comment, setComment] = useState("");
  const m = useMutation({
    mutationFn: submit,
    onSuccess: (r) => {
      void qc.invalidateQueries({ queryKey: ["orders"] });
      if (r.telegramSent) toast.success(`Buyurtma #${r.orderNumber} qabul qilindi va adminga Telegram orqali yuborildi`);
      else toast.warning(`Buyurtma #${r.orderNumber} saqlandi, lekin Telegram xabari yuborilmadi. Admin bilan bog'laning: ${ADMIN.phoneLabel}`);
      onDone();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Xatolik yuz berdi"),
  });
  if (!session) return <SignInCard text="Buyurtma berish uchun Gmail hisobingiz bilan kiring." />;
  const valid = phone.replace(/\D/g, "").length >= 9 && address.trim().length >= 3 && cart.length > 0;
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      if (!valid) return;
      m.mutate({ data: {
        items: cart.map((l) => ({ id: l.id, qty: l.qty })), phone, address,
        ...(telegram.trim() ? { telegram: telegram.trim() } : {}), ...(comment.trim() ? { comment: comment.trim() } : {}),
      } });
    }}>
      <div className="rounded-xl bg-muted p-3 text-sm">Hisob: <b>{session.user.email ?? session.user.name ?? "—"}</b></div>
      <Field label="Telefon raqam *"><input className={inputCls} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></Field>
      <Field label="Yetkazib berish manzili *"><input className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Viloyat, shahar, ko'cha, uy" required /></Field>
      <Field label="Telegram (ixtiyoriy)"><input className={inputCls} value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder="@username" /></Field>
      <Field label="Izoh (ixtiyoriy)"><textarea className={cn(inputCls, "min-h-24")} value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
      <div className="rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">
        {cart.map((l) => <div key={l.id} className="flex justify-between gap-2"><span className="min-w-0 truncate">{l.qty} × {l.name.replace("Vizitka — ", "")}</span><span className="shrink-0">{formatSum(lineTotal(l))}</span></div>)}
        <div className="mt-2 flex justify-between border-t border-secondary-foreground/20 pt-2 font-bold"><span>Jami</span><span>{formatSum(cartTotal(cart))}</span></div>
        <p className="mt-2 text-xs opacity-70">Yetkazish: BTS pochta yoki yo'nalishdagi transport — usul va narx oldindan kelishiladi.</p>
      </div>
      <Button variant="ghost" type="submit" disabled={!valid || m.isPending} className="w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground disabled:opacity-50">
        {m.isPending ? "Yuborilmoqda..." : "Buyurtmani yuborish"}
      </Button>
    </form>
  );
}

function KabinetTab({ open, isBrand, isAdmin }: { open: (screen: Screen) => void; isBrand: boolean; isAdmin: boolean }) {
  const { data: session } = lovable.auth.useSession();
  const router = useRouter();
  const list = useServerFn(listMyOrders);
  const q = useQuery({ queryKey: ["orders", session?.user.id], queryFn: () => list(), enabled: !!session, refetchInterval: 30000 });
  if (!session) return <div className="p-4"><h1 className="mb-4 font-display text-xl font-bold">Kabinet</h1><SignInCard text="Buyurtmalaringizni kuzatish uchun kiring." /></div>;
  return (
    <div className="p-4">
      <div className="flex items-center gap-3 rounded-2xl bg-hero p-4 text-secondary-foreground">
        {session.user.image ? <img src={session.user.image} alt="" className="size-12 rounded-full" /> : <span className="grid size-12 place-items-center rounded-full bg-primary"><User className="size-6" /></span>}
        <div className="min-w-0 flex-1"><p className="truncate font-bold">{session.user.name ?? session.user.email}</p><p className="truncate text-xs opacity-70">{session.user.email}</p></div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={() => { const r = lovable.auth.openAccount({ locale: "uz" }); if (r.error) toast.error("Hisob sahifasi ochilmadi"); }} className="rounded-xl bg-muted py-2.5 text-sm font-bold">Hisobni boshqarish</Button>
        <Button variant="ghost" onClick={() => { void lovable.auth.signOut({ callbackURL: "/" }).then(r => { if (r.error) toast.error("Chiqish yakunlanmadi"); else void router.invalidate(); }); }} className="inline-flex items-center justify-center gap-1 rounded-xl bg-muted py-2.5 text-sm font-bold"><LogOut className="size-4" /> Chiqish</Button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">{isBrand && <Button onClick={() => open("brand")}>Brend sahifam</Button>}{isAdmin && <Button variant="secondary" onClick={() => open("admin")}>Admin paneli</Button>}</div>
      <h2 className="mt-6 mb-3 font-display text-sm font-bold">Buyurtmalarim</h2>
      {q.isLoading ? <p className="text-sm text-muted-foreground">Yuklanmoqda...</p> : (q.data ?? []).length === 0 ? (
        <p className="rounded-2xl bg-card p-5 text-center text-sm text-muted-foreground shadow-card">Hali buyurtmalar yo'q</p>
      ) : (
        <div className="space-y-3">
          {(q.data ?? []).map((o) => (
            <div key={o.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <b className="font-display text-sm">#{o.order_number}</b>
                <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground">{o.status}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("uz-UZ")}</p>
              <ul className="mt-2 text-sm">{o.items.map((i) => <li key={i.name} className="truncate">{i.qty} × {i.name.replace("Vizitka — ", "")}</li>)}</ul>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className={cn("inline-flex items-center gap-1 text-xs", o.telegram_sent ? "text-success" : "text-destructive")}>
                  {o.telegram_sent ? <CheckCircle2 className="size-3.5" /> : <AlertCircle className="size-3.5" />}
                  {o.telegram_sent ? "Adminga yuborildi" : "Telegram yuborilmadi"}
                </span>
                <b>{formatSum(o.total)}</b>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AloqaTab() {
  const rows = [
    { icon: <Phone />, label: "Admin telefoni", value: ADMIN.phoneLabel, href: `tel:${ADMIN.phone}` },
    { icon: <Send />, label: "Admin Telegram", value: ADMIN.telegramHandle, href: ADMIN.telegram },
    { icon: <MapPin />, label: "Manzil", value: ADMIN.address, href: ADMIN.maps },
    { icon: <Send />, label: "Telegram kanal", value: "@es_printuz", href: ADMIN.channel },
    { icon: <Instagram />, label: "Instagram", value: "@es_printuz", href: ADMIN.instagram },
    { icon: <Youtube />, label: "YouTube", value: "@es_printuz", href: ADMIN.youtube },
  ];
  return (
    <div className="p-4">
      <h1 className="font-display text-xl font-bold">Aloqa</h1>
      <div className="mt-4 space-y-2">
        {rows.map((r) => (
          <a key={r.label} href={r.href} target={r.href.startsWith("tel:") ? undefined : "_blank"} rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground [&_svg]:size-5">{r.icon}</span>
            <span className="min-w-0"><span className="block text-xs text-muted-foreground">{r.label}</span><span className="block font-semibold">{r.value}</span></span>
          </a>
        ))}
      </div>
      <a href={ADMIN.maps} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-primary-foreground"><MapPin className="size-4" /> Lokatsiyani ochish</a>
      <p className="mt-6 text-center text-xs text-muted-foreground">ES PRINT · Asoschisi Abduvali Sobirov</p>
    </div>
  );
}
