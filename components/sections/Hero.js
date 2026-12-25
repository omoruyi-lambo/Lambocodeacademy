import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ArrowRight, Play } from "lucide-react";

export function Hero() {
  return (
    <section className="relative isolate min-h-[680px] overflow-hidden bg-navy text-white lg:min-h-[720px]">
      <video className="absolute inset-0 h-full w-full object-cover opacity-45" autoPlay muted loop playsInline poster="/Lambo-Code-Academy-Logo.png" aria-hidden="true"><source src="/hero.mp4" type="video/mp4" /></video>
      <div className="absolute inset-0 bg-navy/65" />
      <Container className="relative flex min-h-[680px] items-center py-24 lg:min-h-[720px] lg:py-32">
        <div className="max-w-3xl">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.24em] text-orange">Learn. Create. Build. Grow.</p>
          <h1 className="max-w-3xl text-5xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-8xl">Learn Skills.<br /><span className="text-orange">Build Your Future.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-white/78 sm:text-lg">Discover practical digital skills in artificial intelligence, software development, design and more. Learn at your own pace and turn knowledge into real-world opportunities.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Button href="/courses" variant="accent" size="lg">Explore Courses <ArrowRight className="h-4 w-4" /></Button><Button href="/register" variant="light" size="lg">Join the Academy</Button></div>
        </div>
      </Container>
      <div className="absolute bottom-8 right-6 hidden items-center gap-3 text-sm text-white/70 lg:flex"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30"><Play className="ml-0.5 h-4 w-4 fill-current" /></span>Learn by doing</div>
    </section>
  );
}
