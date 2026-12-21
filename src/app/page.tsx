import { HeroSection } from "@/components/home/hero-section";
import { BatchesSection } from "@/components/home/batches-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { BenefitsSection } from "@/components/home/benefits-section";
import { CtaSection } from "@/components/home/cta-section";

export default function Home() {
  return (
    <>
      <HeroSection />
      <BatchesSection />
      <HowItWorksSection />
      <BenefitsSection />
      <CtaSection />
    </>
  );
}
