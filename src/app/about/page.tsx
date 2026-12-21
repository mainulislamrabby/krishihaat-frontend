import type { Metadata } from "next";
import { AboutBenefits } from "@/components/about/about-benefits";
import { AboutCta } from "@/components/about/about-cta";
import { AboutHero } from "@/components/about/about-hero";
import { AboutStory } from "@/components/about/about-story";
import { AboutValues } from "@/components/about/about-values";
import { AboutWorkflow } from "@/components/about/about-workflow";

export const metadata: Metadata = {
  title: "About | KrishiHaat",
  description:
    "Learn why KrishiHaat exists — a farm-to-home harvest pre-order platform connecting farmers and buyers through transparent, discoverable harvest batches.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <AboutWorkflow />
      <AboutBenefits />
      <AboutValues />
      <AboutCta />
    </>
  );
}
