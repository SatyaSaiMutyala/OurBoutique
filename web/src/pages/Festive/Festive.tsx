import { BridalJourney } from '../../features/campaign/components/BridalJourney';
import { FestiveHero } from '../../features/campaign/components/FestiveHero';
import { FestiveOffers } from '../../features/campaign/components/FestiveOffers';
import { Lookbook } from '../../features/campaign/components/Lookbook';

/** Bridal & Festive campaign (design 03): hero + live countdown → offers → bridal journey → lookbook. */
export function Festive() {
  return (
    <>
      <FestiveHero />
      <FestiveOffers />
      <BridalJourney />
      <Lookbook />
    </>
  );
}
