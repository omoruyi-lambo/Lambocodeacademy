"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, LoaderCircle, Lock } from "lucide-react";

const SAVE_INTERVAL = 15000;

export function LessonViewer({ course, lessons, modules, progress, initialLessonId }) {
  const [lessonId, setLessonId] = useState(initialLessonId);
  const [items, setItems] = useState(progress);
  const [playback, setPlayback] = useState(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [videoError, setVideoError] = useState("");
  const [speed, setSpeed] = useState(1);
  const videoRef = useRef(null);
  const lesson = lessons.find((item) => item.id === lessonId) || lessons[0];
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const currentProgress = items.find((item) => item.lesson_id === lesson.id);
  const completed = Boolean(currentProgress?.completed);
  const moduleItems = useMemo(() => modules.map((module) => ({ ...module, lessons: lessons.filter((item) => item.module_id === module.id) })).filter((module) => module.lessons.length), [modules, lessons]);

  useEffect(() => {
    let cancelled = false;
    // Reset the external playback request when the selected lesson changes.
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
  function selectLesson(id) { if (id !== lesson.id) { updateProgress(completed); setLessonId(id); } }

  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"><main className="min-w-0"><div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-navy text-white">{loadingVideo ? <LoaderCircle className="h-8 w-8 animate-spin text-orange" /> : playback?.playbackUrl ? <video ref={videoRef} controls playsInline className="h-full w-full" src={playback.playbackUrl} onError={() => setVideoError("The video could not be played. Please refresh and try again.")} playbackRate={speed} /> : playback?.iframeUrl ? <iframe title={lesson.title} src={playback.iframeUrl} className="h-full w-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <div className="max-w-sm px-6 text-center"><CircleAlert className="mx-auto h-10 w-10 text-orange" /><p className="mt-3 text-sm text-white/75">{videoError || "Video is not available yet."}</p></div>}</div>{playback?.playbackUrl && <div className="mt-3 flex items-center justify-end gap-2 text-xs text-ink/60"><span>Speed</span><select value={speed} onChange={(event) => { const value = Number(event.target.value); setSpeed(value); if (videoRef.current) videoRef.current.playbackRate = value; }} className="rounded-md border border-navy/15 bg-white px-2 py-1"><option value="0.75">0.75x</option><option value="1">1x</option><option value="1.25">1.25x</option><option value="1.5">1.5x</option><option value="1.75">1.75x</option><option value="2">2x</option></select></div>}<div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm text-orange">{course.title} · Lesson {index + 1}</p><h2 className="mt-1 text-2xl font-bold text-navy">{lesson.title}</h2><p className="mt-3 leading-7 text-ink/65">{lesson.description || "Lesson description will be added by the academy."}</p></div><button onClick={() => updateProgress(!completed)} className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${completed ? "bg-green-50 text-green-700" : "bg-orange text-white"}`}><CheckCircle2 className="h-4 w-4" />{completed ? "Completed" : "Mark complete"}</button></div><div className="mt-6 flex justify-between border-t border-navy/10 pt-5"><button disabled={index === 0} onClick={() => selectLesson(lessons[index - 1]?.id)} className="inline-flex items-center gap-2 text-sm text-ink/60 disabled:opacity-30"><ChevronLeft className="h-4 w-4" />Previous</button><button disabled={index === lessons.length - 1} onClick={() => selectLesson(lessons[index + 1]?.id)} className="inline-flex items-center gap-2 text-sm text-orange disabled:opacity-30">Next<ChevronRight className="h-4 w-4" /></button></div></main><aside className="rounded-xl border border-navy/10 bg-white p-5"><h3 className="font-semibold text-navy">Course curriculum</h3><div className="mt-4 space-y-4">{moduleItems.map((module) => <div key={module.id}><p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{module.title}</p><div className="mt-2 space-y-1">{module.lessons.map((item) => { const done = items.some((entry) => entry.lesson_id === item.id && entry.completed); return <button key={item.id} onClick={() => selectLesson(item.id)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${item.id === lesson.id ? "bg-orange/10 text-navy" : "text-ink/65 hover:bg-surface"}`}>{done ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" /> : <Lock className="h-3.5 w-3.5 shrink-0 text-ink/30" />}{item.title}</button>; })}</div></div>)}</div><p className="mt-5 border-t border-navy/10 pt-4 text-xs text-ink/45">Progress is saved automatically while you watch. Mark lessons complete when you finish them.</p></aside></div>;
}
