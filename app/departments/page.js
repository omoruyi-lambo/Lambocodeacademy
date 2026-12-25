import { ArrowRight, Bot, Code2, Palette } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Departments", description: "Explore Lambo Code Academy learning departments." };

const departments = [
  { icon: Bot, title: "AI & Automation", copy: "Build the confidence to work with modern AI tools, automate repetitive tasks and think critically about what comes next." },
  { icon: Code2, title: "Software & Web Development", copy: "Learn the foundations of building websites and software that are useful, accessible and ready for the real world." },
  { icon: Palette, title: "Graphics & Digital Design", copy: "Develop visual thinking and practical design skills for digital products, brands and online experiences." },
];

export default function DepartmentsPage() { return <><section className="bg-navy text-white"><Container className="py-20 lg:py-28"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Learning departments</p><h1 className="mt-4 max-w-3xl text-5xl font-bold tracking-tight sm:text-7xl">Find the work you want to do.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-white/70">Focused learning paths for the skills shaping today’s digital world. More departments will be introduced as the academy grows.</p></Container></section><Container className="py-16 lg:py-24"><div className="grid gap-6 md:grid-cols-3">{departments.map(({ icon: Icon, title, copy }, index) => <article key={title} className="rounded-2xl border border-navy/10 bg-white p-7"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange/10 text-orange"><Icon className="h-6 w-6" /></span><p className="mt-10 font-mono text-sm text-orange">0{index + 1}</p><h2 className="mt-2 text-2xl font-semibold text-navy">{title}</h2><p className="mt-4 text-sm leading-7 text-ink/65">{copy}</p><Button href="/contact" variant="outline" className="mt-7">Ask about this path <ArrowRight className="h-4 w-4" /></Button></article>)}</div></Container></>; }
