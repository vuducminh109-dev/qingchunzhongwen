// payOS gọi vào đây khi học viên thanh toán xong → kiểm tra chữ ký → kích hoạt gói.
// Hàm này phải TẮT "Enforce JWT verification" (payOS không gửi token đăng nhập).
// Biến môi trường: PAYOS_CHECKSUM_KEY
import { createClient } from "npm:@supabase/supabase-js@2";

async function hmacHex(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const sortObj = (o: Record<string, unknown>) =>
  Object.keys(o).sort().reduce((a, k) => ((a[k] = o[k]), a), {} as Record<string, unknown>);
// Chuỗi ký theo hướng dẫn payOS: các khoá của `data` xếp theo bảng chữ cái, nối key=value bằng &
function dataString(d: Record<string, unknown>) {
  return Object.keys(d).sort().map((k) => {
    let v: unknown = d[k];
    if (v === null || v === undefined || v === "undefined" || v === "null") v = "";
    else if (Array.isArray(v)) v = JSON.stringify(v.map((x) => (x && typeof x === "object" ? sortObj(x as Record<string, unknown>) : x)));
    else if (typeof v === "object") v = JSON.stringify(v);
    return `${k}=${v}`;
  }).join("&");
}
const ok = (msg = "ok") => new Response(JSON.stringify({ success: true, message: msg }), { headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return ok();               // payOS kiểm tra URL
  const body = await req.json().catch(() => null);
  if (!body?.data || !body?.signature) return ok("ignored");

  const checksum = Deno.env.get("PAYOS_CHECKSUM_KEY")!;
  const expected = await hmacHex(checksum, dataString(body.data));
  if (expected !== String(body.signature).toLowerCase()) {
    return new Response(JSON.stringify({ success: false, message: "invalid signature" }), { status: 400 });
  }
  if (body.data.code !== "00") return ok("not paid");

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await admin.rpc("activate_order", {
    p_code: Number(body.data.orderCode), p_amount: Number(body.data.amount), p_raw: body,
  });
  if (error) return new Response(JSON.stringify({ success: false, message: error.message }), { status: 500 });
  return ok(String(data)); // not_found (dữ liệu thử của payOS) | already_paid | underpaid | activated
});
