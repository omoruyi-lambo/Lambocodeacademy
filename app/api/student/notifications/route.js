import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request) { const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 }); const id = new URL(request.url).searchParams.get("id"); const query = supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id); const { error } = id ? await query.eq("id", id) : await query; if (error) return NextResponse.json({ error: error.message }, { status: 400 }); return NextResponse.json({ ok: true }); }
