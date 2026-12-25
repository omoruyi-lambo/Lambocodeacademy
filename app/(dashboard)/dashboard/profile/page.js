import { requireAuth } from "@/lib/auth/index";
import { getStudentContext } from "@/lib/data/student-server";
import { ProfileForm } from "@/components/student/ProfileForm";

export default async function ProfilePage() { await requireAuth("/dashboard/profile"); const { profile } = await getStudentContext(); return <ProfileForm initialProfile={profile ?? { full_name: "", email: "" }} />; }
