"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MuxPlayer from "@mux/mux-player-react";
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, FileText, LoaderCircle, Lock } from "lucide-react";

const SAVE_INTERVAL = 15000;
const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];

export function LessonViewer({ course, lessons, modules, progress, resources = [], initialLessonId }) {
  const [lessonId, setLessonId] = useState(initialLessonId);
  const [items, setItems] = useState(progress);
  const [playback, setPlayback] = useState(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [videoError, setVideoError] = useState("");
  const [curriculumOpen, setCurriculumOpen] = useState(false);
  const videoRef = useRef(null);
  const lesson = lessons.find((item) => item.id === lessonId) || lessons[0];
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const currentProgress = items.find((item) => item.lesson_id === lesson.id);
  const completed = Boolean(currentProgress?.completed);
  const completedCount = lessons.filter((item) => items.some((entry) => entry.lesson_id === item.id && entry.completed)).length;
  const moduleItems = useMemo(() => modules.map((module) => ({ ...module, lessons: lessons.filter((item) => item.module_id === module.id) })).filter((module) => module.lessons.length), [modules, lessons]);
  const lessonResources = [...resources.filter((resource) => resource.lesson_id === lesson.id), ...(Array.isArray(lesson.resources) ? lesson.resources.map((resource, index) => ({ id: `lesson-resource-${index}`, ...resource })) : [])];

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlayback(null); setVideoError(""); setLoadingVideo(true);
    fetch(`/api/video/playback?lesson_id=${encodeURIComponent(lesson.id)}`).then(async (response) => { const result = await response.json(); if (!response.ok) throw new Error(result.error || "Video could not be loaded."); return result; }).then((result) => { if (!cancelled) setPlayback(result); }).catch((error) => { if (!cancelled) setVideoError(error.message); }).finally(() => { if (!cancelled) setLoadingVideo(false); });
    return () => { cancelled = true; };
  }, [lesson.id]);

  useEffect(() => { if (videoRef.current && currentProgress?.last_position) videoRef.current.currentTime = currentProgress.last_position; }, [playback, currentProgress?.last_position]);

  const updateProgress = useCallback(async (completedValue = completed, position = videoRef.current?.currentTime || currentProgress?.last_position || 0) => {
    const response = await fetch("/api/student/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lesson_id: lesson.id, completed: completedValue, last_position: Math.round(position) }) });
    if (response.ok) { const result = await response.json(); setItems((current) => [...current.filter((item) => item.lesson_id !== lesson.id), result.progress]); }
  }, [completed, currentProgress?.last_position, lesson.id]);

  useEffect(() => { const timer = window.setInterval(() => { if (videoRef.current && !videoRef.current.paused) updateProgress(completed); }, SAVE_INTERVAL); return () => { window.clearInterval(timer); updateProgress(completed); }; }, [completed, updateProgress]);

  function selectLesson(id) { if (id !== lesson.id) { updateProgress(completed); setLessonId(id); setCurriculumOpen(false); window.history.replaceState(null, "", `?lesson=${id}`); } }

  return <div>
    <div className="mb-4 flex items-center justify-between rounded-xl border border-navy/10 bg-white px-4 py-3"><div className="min-w-0"><p className="text-xs text-ink/50">Course progress</p><p className="mt-1 text-sm font-semibold text-navy">{completedCount} of {lessons.length} lessons completed</p></div><div className="ml-4 h-2 w-32 overflow-hidden rounded-full bg-navy/10 sm:w-48"><div className="h-full rounded-full bg-orange" style={{ width: `${lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0}%` }} /></div></div>
    <div className="mb-4 lg:hidden"><button type="button" onClick={() => setCurriculumOpen((open) => !open)} className="flex w-full items-center justify-between rounded-xl border border-navy/10 bg-white px-4 py-3 text-left font-semibold text-navy"><span>Course curriculum</span><ChevronDown className={`h-5 w-5 transition-transform ${curriculumOpen ? "rotate-180" : ""}`} /></button>{curriculumOpen && <Curriculum modules={moduleItems} items={items} currentId={lesson.id} onSelect={selectLesson} />}</div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"><main className="min-w-0"><div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-navy text-white">{loadingVideo ? <LoaderCircle className="h-8 w-8 animate-spin text-orange" /> : playback?.playbackId ? <MuxPlayer ref={videoRef} className="h-full w-full" playbackId={playback.playbackId} tokens={{ playback: playback.playbackToken }} playbackRates={PLAYBACK_RATES} metadata={{ video_title: lesson.title, video_id: lesson.id }} onError={() => setVideoError("The video could not be played. Please refresh and try again.")} /> : <div className="max-w-sm px-6 text-center"><CircleAlert className="mx-auto h-10 w-10 text-orange" /><p className="mt-3 text-sm text-white/75">{videoError || "Video is not available yet."}</p></div>}</div><div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm text-orange">{course.title} · Lesson {index + 1}</p><h2 className="mt-1 text-2xl font-bold text-navy">{lesson.title}</h2><p className="mt-3 leading-7 text-ink/65">{lesson.description || "No lesson description has been added yet."}</p></div><button onClick={() => updateProgress(!completed)} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${completed ? "bg-green-50 text-green-700" : "bg-orange text-white"}`}><CheckCircle2 className="h-4 w-4" />{completed ? "Completed" : "Mark complete"}</button></div>{lessonResources.length > 0 && <section className="mt-6 rounded-xl border border-navy/10 bg-white p-5"><h3 className="font-semibold text-navy">Lesson materials</h3><div className="mt-3 space-y-2">{lessonResources.map((resource) => <Link key={resource.id} href={resource.url || `/api/lesson-resources/${resource.id}/download`} target={resource.url ? "_blank" : undefined} rel={resource.url ? "noreferrer" : undefined} className="flex items-center gap-3 rounded-lg bg-surface px-3 py-3 text-sm text-navy hover:bg-orange/10"><FileText className="h-4 w-4 shrink-0 text-orange" /><span className="min-w-0 flex-1 truncate">{resource.title}</span><span className="text-xs text-ink/45">{resource.url ? "Open link" : "Download"}</span></Link>)}</div></section>}<div className="mt-6 flex justify-between border-t border-navy/10 pt-5"><button disabled={index === 0} onClick={() => selectLesson(lessons[index - 1]?.id)} className="inline-flex items-center gap-2 text-sm text-ink/60 disabled:opacity-30"><ChevronLeft className="h-4 w-4" />Previous</button><button disabled={index === lessons.length - 1} onClick={() => selectLesson(lessons[index + 1]?.id)} className="inline-flex items-center gap-2 text-sm text-orange disabled:opacity-30">Next<ChevronRight className="h-4 w-4" /></button></div></main><aside className="hidden rounded-xl border border-navy/10 bg-white p-5 lg:block"><h3 className="font-semibold text-navy">Course curriculum</h3><Curriculum modules={moduleItems} items={items} currentId={lesson.id} onSelect={selectLesson} /><p className="mt-5 border-t border-navy/10 pt-4 text-xs leading-5 text-ink/45">Progress saves automatically while you watch. Lessons are only completed when you mark them complete.</p></aside></div>
  </div>;
}

function Curriculum({ modules, items, currentId, onSelect }) {
  return <div className="mt-4 space-y-4">{modules.map((module) => <div key={module.id}><p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{module.title}</p><div className="mt-2 space-y-1">{module.lessons.map((item) => { const done = items.some((entry) => entry.lesson_id === item.id && entry.completed); return <button key={item.id} onClick={() => onSelect(item.id)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${item.id === currentId ? "bg-orange/10 text-navy" : "text-ink/65 hover:bg-surface"}`}>{done ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" /> : <Lock className="h-3.5 w-3.5 shrink-0 text-ink/30" />}{item.title}</button>; })}</div></div>)}</div>;
}
