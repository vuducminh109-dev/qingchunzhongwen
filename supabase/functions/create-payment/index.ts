// Tạo link thanh toán payOS (VietQR) cho học viên đã đăng nhập.
// Biến môi trường cần đặt (Supabase → Edge Functions → Secrets):
//   PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY, SITE_URL (ví dụ https://qingchunchinese.com)
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function hmacHex(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const site = (Deno.env.get("SITE_URL") || "").replace(/\/+$/, "");
    const clientId = Deno.env.get("PAYOS_CLIENT_ID"), apiKey = Deno.env.get("PAYOS_API_KEY"), checksum = Deno.env.get("PAYOS_CHECKSUM_KEY");
    if (!site || !clientId || !apiKey || !checksum) return json({ error: "Cổng thanh toán chưa được cấu hình đầy đủ." }, 500);

    // 1. Xác định học viên từ phiên đăng nhập
    const userClient = createClient(url, anon, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Bạn cần đăng nhập trước khi thanh toán." }, 401);

    // 2. Lấy giá từ bảng plans (không tin giá gửi từ trình duyệt)
    const { plan_id } = await req.json().catch(() => ({}));
    const admin = createClient(url, service);
    const { data: plan } = await admin.from("plans").select("*").eq("id", plan_id).eq("active", true).maybeSingle();
    if (!plan) return json({ error: "Gói không hợp lệ hoặc đã ngừng bán." }, 400);

    // 3. Tạo đơn
    const orderCode = Number(String(Date.now()).slice(-9) + String(Math.floor(Math.random() * 10)));
    const amount = plan.price;
    const description = `QC${plan.plan === "premium" ? "PRE" : "PRO"}${plan.months}`; // tối đa 9 ký tự
    const returnUrl = `${site}/?thanh-toan=ok`;
    const cancelUrl = `${site}/?thanh-toan=huy`;
    const { error: insErr } = await admin.from("orders").insert({
      order_code: orderCode, user_id: user.id, plan_id: plan.id, plan: plan.plan, months: plan.months, amount,
    });
    if (insErr) return json({ error: "Không tạo được đơn, vui lòng thử lại." }, 500);

    // 4. Gọi payOS
    const signature = await hmacHex(checksum,
      `amount=${amount}&cancelUrl=${cancelUrl}&description=${description}&orderCode=${orderCode}&returnUrl=${returnUrl}`);
    const meta = user.user_metadata || {};
    const r = await fetch("https://api-merchant.payos.vn/v2/payment-requests", {
      method: "POST",
      headers: { "x-client-id": clientId, "x-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        orderCode, amount, description, cancelUrl, returnUrl, signature,
        buyerName: meta.full_name || meta.name || undefined,
        buyerEmail: user.email || undefined,
        items: [{ name: plan.label || `${plan.plan} ${plan.months} tháng`, quantity: 1, price: amount }],
        expiredAt: Math.floor(Date.now() / 1000) + 30 * 60,
      }),
    });
    const res = await r.json().catch(() => ({}));
    if (res.code !== "00" || !res.data?.checkoutUrl) {
      await admin.from("orders").update({ status: "failed", raw: res }).eq("order_code", orderCode);
      return json({ error: "payOS: " + (res.desc || "không tạo được link thanh toán") }, 502);
    }
    await admin.from("orders").update({ payment_link_id: res.data.paymentLinkId, checkout_url: res.data.checkoutUrl }).eq("order_code", orderCode);
    return json({ checkoutUrl: res.data.checkoutUrl, orderCode });
  } catch (e) {
    return json({ error: "Lỗi máy chủ: " + (e instanceof Error ? e.message : String(e)) }, 500);
  }
});
