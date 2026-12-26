import { createClient } from "@/lib/supabase/server";
import { AssessmentManager } from "@/components/admin/AssessmentManager";
import { SubmissionReview } from "@/components/admin/SubmissionReview";

export default async function AdminAssignmentsPage() {
  const supabase = await createClient();
  const [{ data: courses }, { data: assignments }, { data: quizzes }, { data: submissions }] = await Promise.all([
    supabase.from("courses").select("id, title").order("title"),
    supabase.from("assignments").select("id, title, max_marks, is_published, course:courses(title)").eq("is_archived", false).order("created_at", { ascending: false }),
    supabase.from("quizzes").select("id, title, max_attempts, is_published, course:courses(title)").order("created_at", { ascending: false }),
    supabase.from("assignment_submissions").select("id, assignment_id, student_id, submission_text, submission_url, submitted_at, status, marks, feedback, assignment:assignments(title, max_marks), student:profiles(full_name, email)").order("submitted_at", { ascending: false }),
  ]);
  return <><AssessmentManager courses={courses ?? []} initialAssignments={assignments ?? []} initialQuizzes={quizzes ?? []} /><SubmissionReview submissions={submissions ?? []} /></>;
}
