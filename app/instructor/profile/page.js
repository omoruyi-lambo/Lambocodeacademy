import { getInstructorContext } from "@/lib/auth/instructor-api";
import { InstructorProfileForm } from "@/components/instructor/InstructorProfileForm";
export default async function InstructorProfilePage() { const context = await getInstructorContext(); return <InstructorProfileForm initial={{ ...context.profile, expertise: (context.instructor.expertise || []).join(", "), professional_experience: context.instructor.professional_experience || "" }} />; }
