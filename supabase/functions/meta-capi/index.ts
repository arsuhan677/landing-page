import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALLOWED_EVENTS = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase", "Search"];

function sha256Hex(s: string): Promise<string> {
  const enc = new TextEncoder().encode(s.trim().toLowerCase());
  return crypto.subtle.digest("SHA-256", enc).then((b) =>
    Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("")
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(supabaseUrl, serviceRoleKey);

  let body: any;
  try { body = await req.json(); } catch { body = {}; }

  const eventName = body.event_name;
  if (!ALLOWED_EVENTS.includes(eventName)) {
    return new Response(JSON.stringify({ error: "Event not allowed" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  // Load settings + token
  const { data: settings } = await admin.from("site_settings").select("fb_pixel_id, fb_capi_enabled, fb_capi_dataset_id, fb_capi_api_version, fb_capi_test_event_code").limit(1).maybeSingle();
  const { data: secret } = await admin.from("capi_secrets").select("access_token").eq("id", "global").maybeSingle();
  const pixelId = settings?.fb_capi_dataset_id || settings?.fb_pixel_id;
  const token = secret?.access_token;
  if (!settings?.fb_capi_enabled || !pixelId || !token) {
    return new Response(JSON.stringify({ skipped: true, reason: "CAPI disabled or not configured" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const authHeader = req.headers.get("Authorization");
  let user: any = null;
  if (authHeader) {
    const uc = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data } = await uc.auth.getUser();
    user = data?.user ?? null;
  }

  const clientIp = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";

  // Admin-only test mode
  const testMode = !!body.test_mode;
  if (testMode) {
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  // Purchase: load order from DB
  let customData = body.custom_data || {};
  let order: any = null;
  if (eventName === "Purchase") {
    const orderId = customData.order_id;
    if (!orderId) return new Response(JSON.stringify({ error: "order_id required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: o } = await admin.from("orders").select("*, order_items(*)").eq("order_number", orderId).maybeSingle();
    if (!o) return new Response(JSON.stringify({ error: "Order not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    order = o;
    customData = {
      value: order.total,
      currency: body.custom_data?.currency,
      order_id: order.order_number,
      contents: order.order_items?.map((i: any) => ({ id: i.product_id, quantity: i.quantity, item_price: i.price })),
    };
  }

  // Build user_data
  let ud: Record<string, any> = { ...(body.user_data || {}) };
  if (testMode && user?.email) {
    ud.em = user.email;
  }
  if (order) {
    if (order.customer_email) ud.em = order.customer_email;
    if (order.customer_phone) ud.ph = order.customer_phone;
    if (order.customer_name) ud.fn = order.customer_name.split(" ")[0];
    if (order.customer_name) ud.ln = order.customer_name.split(" ").slice(1).join(" ") || undefined;
  }
  // IP/UA
  if (clientIp) ud.client_ip_address = clientIp;
  if (ud.client_user_agent === undefined && typeof navigator === "undefined") {}
  if (body.user_data?.client_user_agent) ud.client_user_agent = body.user_data.client_user_agent;

  // Hash em/ph
  if (ud.em) ud.em = await sha256Hex(String(ud.em));
  if (ud.ph) {
    const digits = String(ud.ph).replace(/\D/g, "");
    ud.ph = await sha256Hex(digits);
  }
  // omit empty
  for (const k of Object.keys(ud)) { if (ud[k] === undefined || ud[k] === null || ud[k] === "") delete ud[k]; }

  const version = settings.fb_capi_api_version || "v20.0";
  const url = `https://graph.facebook.com/${version}/${pixelId}/events`;
  const payload: any = {
    data: [{
      event_name: eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: body.event_id,
      action_source: "website",
      event_source_url: body.event_source_url,
      user_data: ud,
      custom_data: customData,
    }],
  };
  if (settings.fb_capi_test_event_code) {
    payload.test_event_code = settings.fb_capi_test_event_code;
  } else if (body.test_mode && body.test_event_code) {
    payload.test_event_code = body.test_event_code;
  }
  payload.access_token = token;

  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("[meta-capi] Meta error", JSON.stringify(json?.error || json));
    const e = json?.error || {};
    return new Response(JSON.stringify({
      success: false,
      error: e.error_user_msg || e.message || "Meta API error",
      code: e.code,
      error_subcode: e.error_subcode,
      fbtrace_id: e.fbtrace_id,
    }), { status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  if (eventName === "Purchase" && order) {
    await admin.from("orders").update({ fb_purchase_sent: true }).eq("id", order.id);
  }
  return new Response(JSON.stringify({ success: true, ...json }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});