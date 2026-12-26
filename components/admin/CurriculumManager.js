"use client";

import { useState } from "react";
import { LoaderCircle, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CurriculumManager({ course, initialModules }) {
  const [modules, setModules] = useState(initialModules);
  const [title, setTitle] = useState("");
  const [lesson, setLesson] = useState({ module_id: "", title: "", estimated_duration: "", is_free_preview: false });
  const [message, setMessage] = useState(null);
  const [uploading, setUploading] = useState("");

  async function load() {
    const response = await fetch(`/api/admin/curriculum?course_id=${course.id}`);
    const result = await response.json();
    if (response.ok) setModules(result.modules); else setMessage({ type: "error", text: result.error });
  }

  async function addModule(event) {
    event.preventDefault();
    if (!title.trim()) return;
    const response = await fetch("/api/admin/curriculum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ course_id: course.id, type: "module", title }) });
    const result = await response.json();
    if (!response.ok) return setMessage({ type: "error", text: result.error });
    setTitle(""); setModules((current) => [...current, { ...result.item, lessons: [] }]);
  }

  async function addLesson(event) {
    event.preventDefault();
    if (!lesson.title.trim() || !lesson.module_id) return;
    const response = await fetch("/api/admin/curriculum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...lesson, course_id: course.id, type: "lesson" }) });
    const result = await response.json();
    if (!response.ok) return setMessage({ type: "error", text: result.error });
    setLesson({ module_id: "", title: "", estimated_duration: "", is_free_preview: false });
    setModules((current) => current.map((module) => module.id === result.item.module_id ? { ...module, lessons: [...module.lessons, result.item] } : module));
  }

  async function remove(type, id) {
    if (!window.confirm("Delete this curriculum item?")) return;
    const response = await fetch(`/api/admin/curriculum?type=${type}&id=${id}`, { method: "DELETE" });
    if (response.ok) load();
  }

  async function uploadVideo(lessonId, file) {
    if (!file) return;
    if (!file.type.startsWith("video/")) return setMessage({ type: "error", text: "Choose a video file." });
    setUploading(lessonId); setMessage(null);
    try {
      const urlResponse = await fetch("/api/admin/videos/upload-url", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lesson_id: lessonId }) });
      const upload = await urlResponse.json(); if (!urlResponse.ok) throw new Error(upload.error);
      const form = new FormData(); form.append("file", file);
      const uploadResponse = await fetch(upload.uploadUrl, { method: "POST", body: form }); if (!uploadResponse.ok) throw new Error("The video upload failed.");
      const attachResponse = await fetch("/api/admin/videos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lesson_id: lessonId, upload_id: upload.uploadId }) });
      const attached = await attachResponse.json(); if (!attachResponse.ok) throw new Error(attached.error);
      setMessage({ type: "success", text: "Video uploaded. It will appear after Mux finishes processing." }); await load();
    } catch (error) { setMessage({ type: "error", text: error.message }); } finally { setUploading(""); }
  }

  return <div>
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange">Curriculum builder</p>
    <h1 className="mt-2 text-3xl font-bold text-navy">{course.title}</h1>
    <p className="mt-2 text-sm text-ink/60">Build lessons and upload protected videos through Mux.</p>
    {message && <p className={`mt-5 rounded-lg px-4 py-3 text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message.text}</p>}
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">{modules.map((module) => <section key={module.id} className="rounded-xl border border-navy/10 bg-white"><div className="flex items-center justify-between gap-3 border-b border-navy/8 p-5"><div><h2 className="font-semibold text-navy">{module.module_order}. {module.title}</h2><p className="mt-1 text-xs text-ink/55">{module.lessons?.length || 0} lessons</p></div><button onClick={() => remove("module", module.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button></div>{module.lessons?.length ? <div className="divide-y divide-navy/8">{module.lessons.map((item) => <div key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium text-navy">{item.lesson_order}. {item.title}</p><p className="mt-1 text-xs text-ink/55">{item.is_published ? "Published" : "Draft lesson"}{item.is_free_preview ? " · Free preview" : ""}{item.estimated_duration ? ` · ${item.estimated_duration} minutes` : ""}</p></div><div className="flex items-center gap-3"><label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-orange"><input type="file" accept="video/*" className="sr-only" disabled={uploading === item.id} onChange={(event) => uploadVideo(item.id, event.target.files?.[0])} />{uploading === item.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{uploading === item.id ? "Uploading" : "Upload video"}</label><button onClick={() => remove("lesson", item.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button></div></div>)}</div> : <p className="p-5 text-sm text-ink/55">No lessons yet.</p>}</section>)}{!modules.length && <div className="rounded-xl border border-dashed border-navy/20 bg-white p-10 text-center text-sm text-ink/55">No modules yet. Add the first module to begin.</div>}</div>
      <aside className="space-y-4"><form onSubmit={addModule} className="rounded-xl border border-navy/10 bg-white p-5"><h2 className="font-semibold text-navy">Add module</h2><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Module title" className="mt-4 h-11 w-full rounded-lg border border-navy/15 px-3 text-sm" /><Button type="submit" variant="accent" size="sm" className="mt-3"><Plus className="h-4 w-4" />Add module</Button></form><form onSubmit={addLesson} className="rounded-xl border border-navy/10 bg-white p-5"><h2 className="font-semibold text-navy">Add lesson</h2><select required value={lesson.module_id} onChange={(event) => setLesson({ ...lesson, module_id: event.target.value })} className="mt-4 h-11 w-full rounded-lg border border-navy/15 px-3 text-sm"><option value="">Choose module</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}</select><input required value={lesson.title} onChange={(event) => setLesson({ ...lesson, title: event.target.value })} placeholder="Lesson title" className="mt-3 h-11 w-full rounded-lg border border-navy/15 px-3 text-sm" /><input type="number" min="1" value={lesson.estimated_duration} onChange={(event) => setLesson({ ...lesson, estimated_duration: event.target.value })} placeholder="Duration in minutes (optional)" className="mt-3 h-11 w-full rounded-lg border border-navy/15 px-3 text-sm" /><label className="mt-3 flex items-center gap-2 text-sm text-ink/70"><input type="checkbox" checked={lesson.is_free_preview} onChange={(event) => setLesson({ ...lesson, is_free_preview: event.target.checked })} className="h-4 w-4 accent-orange" />Allow free preview</label><Button type="submit" variant="outline" size="sm" className="mt-3"><Plus className="h-4 w-4" />Add lesson</Button></form></aside>
    </div>
  </div>;
}
