import { Hero } from "@/components/sections/Hero";
import { Departments } from "@/components/sections/Departments";
import { PopularCourses } from "@/components/sections/PopularCourses";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { AboutSection } from "@/components/sections/AboutSection";
import { FAQ } from "@/components/sections/FAQ";
import { CTASection } from "@/components/sections/CTASection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Departments />
      <PopularCourses />
      <WhyChooseUs />
      <HowItWorks />
      <AboutSection />
      <FAQ />
      <CTASection />
    </>
  );
}
