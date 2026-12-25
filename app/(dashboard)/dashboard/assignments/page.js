import { requireAuth } from "@/lib/auth/index";
import { createClient } from "@/lib/supabase/server";
import { AssignmentList } from "@/components/student/AssignmentList";

export default async function StudentAssignmentsPage() { const user = await requireAuth("/dashboard/assignments"); const supabase = await createClient(); const { data: enrollmentRows } = await supabase.from("enrollments").select("course_id").eq("student_id", user.id); const courseIds = enrollmentRows?.map((item) => item.course_id) ?? []; const { data: assignments } = courseIds.length ? await supabase.from("assignments").select("id, title, description, submission_instructions, due_date, course:courses(id, title), submissions:assignment_submissions(id, submission_text, submission_url, submitted_at, status, feedback)").in("course_id", courseIds) : { data: [] }; return <AssignmentList assignments={assignments ?? []} />; }
