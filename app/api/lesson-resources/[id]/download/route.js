import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request, { params }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { id } = await params;
  const { data: resource } = await supabase.from("lesson_resources").select("id, file_path, title").eq("id", id).maybeSingle();
  if (!resource) return NextResponse.json({ error: "Resource not found or access denied." }, { status: 404 });
  const { data, error } = await supabase.storage.from("lesson-resources").createSignedUrl(resource.file_path, 300, { download: resource.title });
  if (error || !data?.signedUrl) return NextResponse.json({ error: "Could not create a secure download." }, { status: 503 });
  return NextResponse.redirect(data.signedUrl);
}
