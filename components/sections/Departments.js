import { Container } from "@/components/ui/Container";
import { ArrowUpRight, Bot, Code2, Palette } from "lucide-react";

const departments = [
  { icon: Bot, number: "01", slug: "ai-automation", title: "AI & Automation", text: "Understand the tools and thinking shaping the next generation of work.", color: "bg-[#f1e8df]" },
  { icon: Code2, number: "02", slug: "software-web-development", title: "Software & Web Development", text: "Learn to design, build and ship useful digital products from the ground up.", color: "bg-[#e5ecf0]" },
  { icon: Palette, number: "03", slug: "graphics-digital-design", title: "Graphics & Digital Design", text: "Turn ideas into clear, compelling visual experiences for the modern web.", color: "bg-[#eee9e3]" },
];

export function Departments() {
      return <section className="bg-surface" aria-labelledby="departments-heading"><Container className="py-20 lg:py-28"><div className="max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Where you can grow</p><h2 id="departments-heading" className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-5xl">Choose a direction.<br />Make it yours.</h2></div><div className="mt-12 grid gap-5 md:grid-cols-3">{departments.map(({ icon: Icon, number, slug, title, text, color }) => <article key={title} className={`${color} group min-h-[310px] rounded-2xl p-7 transition-transform hover:-translate-y-1`}><div className="flex items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/75 text-navy"><Icon className="h-6 w-6" /></span><span className="font-mono text-sm text-navy/45">{number}</span></div><div className="mt-20"><h3 className="text-xl font-semibold text-navy">{title}</h3><p className="mt-3 text-sm leading-6 text-ink/65">{text}</p><a href={`/departments/${slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy">Explore department <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></a></div></article>)}</div></Container></section>;
}
