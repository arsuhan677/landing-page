import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server", success: false }, { status: 500 });
  }
  const admin = createClient(supabaseUrl, serviceRoleKey);
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return NextResponse.json({ error: "Missing authorization" }, { status: 401 });
  const userClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error } = await userClient.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error: dbErr } = await admin.from("capi_secrets").select("access_token, updated_at").eq("id", "global").maybeSingle();
  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  const token = data?.access_token ?? null;
  const masked = token ? "•".repeat(Math.min(token.length, 8)) + token.slice(-4) : null;
  return NextResponse.json({ has_token: !!token, masked, updated_at: data?.updated_at ?? null });
}

export async function POST(req: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server", success: false }, { status: 500 });
  }
  const admin = createClient(supabaseUrl, serviceRoleKey);
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return NextResponse.json({ error: "Missing authorization" }, { status: 401 });
  const userClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error } = await userClient.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const token = (body.access_token || "").trim();
  if (!token) return NextResponse.json({ error: "access_token is required", success: false }, { status: 400 });

  const { error: dbErr } = await admin.from("capi_secrets").upsert({ id: "global", access_token: token, updated_at: new Date().toISOString() });
  if (dbErr) return NextResponse.json({ error: dbErr.message, success: false }, { status: 500 });
  return NextResponse.json({ success: true });
}