import { CustomDesignPromo } from '../../features/home/components/CustomDesignPromo';
import { CustomiseByCategory } from '../../features/home/components/CustomiseByCategory';
import { FaqSection } from '../../features/home/components/FaqSection';
import { HomeActionCards } from '../../features/home/components/HomeActionCards';
import { HomeHero } from '../../features/home/components/HomeHero';
import { HomeOrderSpotlight } from '../../features/home/components/HomeOrderSpotlight';
import { HomeTopBoutiques } from '../../features/home/components/HomeTopBoutiques';
import { HowItWorks } from '../../features/home/components/HowItWorks';
import { Testimonials } from '../../features/home/components/Testimonials';
import { TrendingNow } from '../../features/home/components/TrendingNow';

/**
 * Desktop Home in the redesign language (web/design/mobile-v2 01 + 03, website scale):
 * peach hero · order spotlight · 3 action cards · Customise by Category · custom-design promo ·
 * Top Boutiques · Trending Now · how it works · stories · FAQ.
 */
export function Home() {
  return (
    <div className="wrap" style={{ paddingTop: 28 }}>
      <HomeHero />
      <HomeOrderSpotlight />
      <HomeActionCards />
      <CustomiseByCategory />
      <CustomDesignPromo />
      <HomeTopBoutiques />
      <TrendingNow />
      <HowItWorks />
      <Testimonials />
      <FaqSection />
    </div>
  );
}
