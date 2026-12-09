# ES PRINT — sayt kodi (VS Code uchun)

Bu ES PRINT saytining to‘liq kodi: sahifalar, xizmatlar, narxlar, savat,
buyurtma, Music promo, Humo animatsiyasi va admin boshqaruvi.

## VS Code’da ishga tushirish

1. Arxivni oching (masalan `es-print-source.zip` → bir papkaga chiqaring).
2. VS Code’ni oching: **File → Open Folder** → ochilgan papkani tanlang.
3. Terminalni oching (VS Code’da: **Terminal → New Terminal**) va yozing:

```sh
bun install
bun run dev
```

4. Brauzerda **http://localhost:8080** manzilini oching.

Bun o‘rnatilmagan bo‘lsa (Windows):

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

macOS yoki Linux uchun:

```sh
curl -fsSL https://bun.sh/install | bash
```

Bun o‘rniga Node.js ham ishlaydi: `npm install` va `npm run dev`.

## Nimalar bu nusxada bor

- `src/` — butun sayt kodi (sahifalar, dizayn, narxlar, animatsiyalar)
- `src/assets/` — logotip, xizmat rasmlari va musiqa fayllari (haqiqiy fayllar)
- `drizzle/migrations/` — bazaga qilingan o‘zgarishlar (jadval va huquqlar)
- `.env` — sayt ishlaydigan backend manzili va kalitlari
- `supabase/config.toml` — backend sozlamasi

## Backend (ma’lumotlar bazasi, kirish, rasm saqlash)

Sayt Google orqali kirish, buyurtmalarni saqlash va rasmlarni yuklash uchun
Lovable’dagi backendga ulangan. `.env` faylidagi manzillar shuning uchun
kerak — ular o‘chirib tashlanmasin.

Telegram xabari uchun bitta sir kerak: bot tokini. Uni Lovable’da
**Project Settings → Secrets** ichiga `TELEGRAM_BOT_TOKEN` deb qo‘yishadi.
Bu nusxada token yo‘q — xavfsizlik uchun.

## Boshqa buyruqlar

```sh
bun run test     # tekshiruvlar
bun run lint     # kod tekshiruvi
bun run build    # ishga tayyor nusxa yig‘ish
```

## Yodda tuting

- Kodni bu yerda o‘zgartirsangiz, Lovable’dagi sayt o‘zgarib ketmaydi.
  Orqaga qaytarish uchun kodni GitHub orqali ulash ma’qul
  (Lovable: **Project settings → Git**).
- `.env` faylida faqat ochiq kalitlar bor; maxfiy token bu yerda emas.
