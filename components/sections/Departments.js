import Link from "next/link";
import { ArrowUpRight, Bot, Code2, Palette } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getDatabaseDepartments } from "@/lib/data/courses-server";

const departmentStyles = {
  "ai-automation": { icon: Bot, color: "bg-[#f1e8df]" },
  "software-web-development": { icon: Code2, color: "bg-[#e5ecf0]" },
  "graphics-digital-design": { icon: Palette, color: "bg-[#eee9e3]" },
};

export async function Departments() {
  const { departments, error } = await getDatabaseDepartments();
  return <section className="bg-surface" aria-labelledby="departments-heading"><Container className="py-20 lg:py-28"><div className="max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Where you can grow</p><h2 id="departments-heading" className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-5xl">Choose a direction.<br />Make it yours.</h2></div>{error ? <div className="mt-12 rounded-2xl border border-orange/20 bg-orange/5 p-8 text-sm text-ink/65">{error}</div> : departments.length ? <div className="mt-12 grid gap-5 md:grid-cols-3">{departments.map((department, index) => { const style = departmentStyles[department.slug] || departmentStyles["ai-automation"]; const Icon = style.icon; return <article key={department.id} className={`${style.color} group min-h-[310px] rounded-2xl p-7 transition-transform hover:-translate-y-1`}><div className="flex items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/75 text-navy"><Icon className="h-6 w-6" /></span><span className="font-mono text-sm text-navy/45">{String(index + 1).padStart(2, "0")}</span></div><div className="mt-20"><h3 className="text-xl font-semibold text-navy">{department.name}</h3><p className="mt-3 text-sm leading-6 text-ink/65">{department.description || "Explore practical courses in this learning path."}</p><Link href={`/departments/${department.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy">Explore department <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></Link></div></article>; })}</div> : <div className="mt-12 rounded-2xl border border-dashed border-navy/20 bg-white p-8 text-sm text-ink/60">No departments are available yet.</div>}</Container></section>;
}
