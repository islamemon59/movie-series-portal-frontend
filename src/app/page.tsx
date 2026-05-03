import { HeroSection } from "@/components/home/hero-section";
import {
  AiRecommendationsSection,
  DiscoveryWorkflowSection,
  EditorialSection,
  FaqSection,
  FinalCtaSection,
  GenreAtlasSection,
  MembershipBenefitsSection,
  PlatformOverviewSection,
  SupportSection,
} from "@/components/home/landing-sections";
import { FeaturedSection } from "@/components/home/featured-section";
import { TopRatedSection } from "@/components/home/top-rated-section";
import { NewlyAddedSection } from "@/components/home/newly-added-section";
import { PricingPreview } from "@/components/home/pricing-preview";

export default function HomePage() {
  return (
    <div className="pb-12">
      <HeroSection />
      <PlatformOverviewSection />
      <DiscoveryWorkflowSection />
      <FeaturedSection />
      <TopRatedSection />
      <NewlyAddedSection />
      <AiRecommendationsSection />
      <GenreAtlasSection />
      <MembershipBenefitsSection />
      <PricingPreview />
      <EditorialSection />
      <SupportSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
}
