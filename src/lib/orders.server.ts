import type { CartLine } from "./catalog";
import { formatSum } from "./catalog";

const ADMIN_CHAT_ID = "6941884401";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendTelegramOrder(o: {
  orderNumber: string; email: string | null; name: string | null; phone: string; address: string;
  telegram: string | null; comment: string | null; items: CartLine[]; total: number;
}): Promise<boolean> {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  if (!token) { console.error("TELEGRAM_BOT_TOKEN missing"); return false; }
  const lines = o.items.map((i, n) => `${n + 1}. ${esc(i.name)}\n   ${i.qty} dona × ${formatSum(i.price)} = <b>${formatSum(i.qty * i.price)}</b>`).join("\n");
  const text = [
    `🆕 <b>Yangi buyurtma — ES PRINT</b>`,
    `🧾 Buyurtma: <b>#${esc(o.orderNumber)}</b>`,
    ``,
    `👤 Mijoz: ${esc(o.name ?? "—")}`,
    `📧 Gmail: ${esc(o.email ?? "—")}`,
    `📞 Telefon: ${esc(o.phone)}`,
    `📍 Manzil: ${esc(o.address)}`,
    `💬 Telegram: ${esc(o.telegram || "—")}`,
    ``,
    `🛒 <b>Mahsulotlar:</b>`,
    lines,
    ``,
    `💰 <b>Jami: ${formatSum(o.total)}</b>`,
    `🚚 Yetkazib berish: BTS pochta yoki yo'nalishdagi transport (narxi kelishiladi)`,
    `📝 Izoh: ${esc(o.comment || "—")}`,
  ].join("\n");
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: ADMIN_CHAT_ID, text, parse_mode: "HTML" }),
    });
    if (!res.ok) { console.error(`Telegram failed [${res.status}]: ${await res.text()}`); return false; }
    return true;
  } catch (e) { console.error("Telegram error", e); return false; }
}
