import { Bell } from "lucide-react";
import { requireAuth } from "@/lib/auth/index";
import { createClient } from "@/lib/supabase/server";
import { NotificationsList } from "@/components/student/NotificationsList";

export default async function NotificationsPage() { const user = await requireAuth("/dashboard/notifications"); const supabase = await createClient(); const { data } = await supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }); return <NotificationsList initialNotifications={data ?? []} />; }
