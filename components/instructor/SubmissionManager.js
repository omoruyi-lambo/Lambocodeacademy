"use client";

import { useEffect, useState } from "react";

export function SubmissionManager() {
  const [submissions, setSubmissions] = useState([]);
  const [message, setMessage] = useState("");
  useEffect(() => { fetch("/api/instructor/submissions").then((response) => response.json()).then((result) => setSubmissions(result.submissions || [])); }, []);
  async function review(id, status) {
    const feedback = window.prompt("Feedback for the student (optional):", "");
    const marks = status === "graded" ? window.prompt("Marks awarded:", "0") : undefined;
    const response = await fetch("/api/instructor/submissions", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status, feedback, marks }) });
    if (!response.ok) return setMessage("Could not update this submission.");
    setSubmissions((current) => current.map((item) => item.id === id ? { ...item, status, feedback, marks } : item));
    setMessage("Submission updated.");
  }
  return <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Assessment</p><h1 className="mt-2 text-3xl font-bold text-navy">Assignment submissions</h1><p className="mt-2 text-sm text-ink/60">Review work only from students enrolled in your assigned courses.</p>{message && <p className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}<div className="mt-8 overflow-hidden rounded-xl border border-navy/10 bg-white divide-y divide-navy/8">{submissions.length ? submissions.map((submission) => <article key={submission.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-semibold text-navy">{submission.assignment?.title || "Assignment"}</h2><p className="mt-1 text-sm text-ink/60">{submission.student?.display_name || submission.student?.full_name || "Student"} · {submission.status}</p></div><div className="flex gap-2"><button onClick={() => review(submission.id, "resubmission_required")} className="rounded-lg border border-navy/15 px-3 py-2 text-xs font-semibold text-navy">Request resubmission</button><button onClick={() => review(submission.id, "graded")} className="rounded-lg bg-orange px-3 py-2 text-xs font-semibold text-white">Grade</button></div></div>{submission.submission_text && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ink/70">{submission.submission_text}</p>}{submission.submission_url && <a href={submission.submission_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-orange">Open project link</a>}</article>) : <p className="p-10 text-center text-sm text-ink/55">No submissions are available.</p>}</div></div>;
}
