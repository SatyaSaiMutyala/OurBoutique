import { FaqSection } from '../../features/home/components/FaqSection';
import { HelpPartner } from '../../features/home/components/HelpPartner';
import { HeroSlider } from '../../features/home/components/HeroSlider';
import { HowItWorks } from '../../features/home/components/HowItWorks';
import { PromoCards } from '../../features/home/components/PromoCards';
import { ReferralBand } from '../../features/home/components/ReferralBand';
import { ShopByStyle } from '../../features/home/components/ShopByStyle';
import { StatsStrip } from '../../features/home/components/StatsStrip';
import { StyleInspiration } from '../../features/home/components/StyleInspiration';
import { Testimonials } from '../../features/home/components/Testimonials';
import { TopBoutiques } from '../../features/home/components/TopBoutiques';
import { TrackSection } from '../../features/home/components/TrackSection';

/** Home (design 01-home): hero slider → stats → styles → how it works → promos → boutiques → looks → track → stories → help → FAQ. */
export function Home() {
  return (
    <>
      <HeroSlider />
      <StatsStrip />
      <ShopByStyle />
      <HowItWorks />
      <PromoCards />
      <ReferralBand />
      <TopBoutiques />
      <StyleInspiration />
      <TrackSection />
      <Testimonials />
      <HelpPartner />
      <FaqSection />
    </>
  );
}
