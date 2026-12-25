import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/auth/admin-api";

export async function GET() {
  const context = await getAdminContext();
  if (context.response) return context.response;
  const tokenId = process.env.MUX_TOKEN_ID;
  const tokenSecret = process.env.MUX_TOKEN_SECRET;
  if (!tokenId || !tokenSecret) return NextResponse.json({ error: "Mux is not configured." }, { status: 503 });
  const { count } = await context.supabase.from("lesson_videos").select("id", { count: "exact", head: true });
  const end = Math.floor(Date.now() / 1000) - 12 * 60 * 60;
  const start = Math.floor(new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() / 1000);
  const usageResponse = await fetch(`https://api.mux.com/video/v1/delivery-usage?timeframe[]=${start}&timeframe[]=${end}&limit=100`, { headers: { Authorization: `Basic ${Buffer.from(`${tokenId}:${tokenSecret}`).toString("base64")}` }, cache: "no-store" });
  const usage = usageResponse.ok ? await usageResponse.json() : { data: [] };
  const deliveredMinutes = (usage.data || []).reduce((total, item) => total + Number(item.delivered_seconds || 0) / 60, 0);
  return NextResponse.json({ storedAssets: count || 0, storageLimit: 10, deliveredMinutes: Math.round(deliveredMinutes * 100) / 100, deliveryLimit: 100000, delayedByHours: 12, warning: (count || 0) >= 10 || deliveredMinutes >= 90000 });
}
