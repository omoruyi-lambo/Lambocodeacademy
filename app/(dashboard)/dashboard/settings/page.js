import { requireAuth } from "@/lib/auth/index";
import { SettingsPanel } from "@/components/student/SettingsPanel";

export default async function SettingsPage() { await requireAuth("/dashboard/settings"); return <SettingsPanel />; }
