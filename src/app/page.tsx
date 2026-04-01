import { HeroSection } from "@/components/home/hero-section";
import { FeaturedSection } from "@/components/home/featured-section";
import { TopRatedSection } from "@/components/home/top-rated-section";
import { NewlyAddedSection } from "@/components/home/newly-added-section";
import { PricingPreview } from "@/components/home/pricing-preview";

export default function HomePage() {
  return (
    <div className="space-y-12 pb-12">
      <HeroSection />
      <FeaturedSection />
      <TopRatedSection />
      <NewlyAddedSection />
      <PricingPreview />
    </div>
  );
}
