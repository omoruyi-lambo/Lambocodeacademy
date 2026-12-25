import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function getAdminContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  const { data: profile } = await supabase.from("profiles").select("role, is_suspended").eq("id", user.id).single();
  if (!profile || profile.role !== "admin" || profile.is_suspended) return { response: NextResponse.json({ error: "Admin access required." }, { status: 403 }) };
  return { supabase, user, profile };
}

export function cleanList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value ?? "").split("\n").map((item) => item.trim()).filter(Boolean);
}

export function slugify(value) { return String(value ?? "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
