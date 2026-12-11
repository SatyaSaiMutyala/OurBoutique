import { useMediaQuery } from '@mui/material';
import { paths } from '../../../constants/routes';
import { LOOKBOOK_ID, festiveOffers } from '../../../data/campaign';
import { AppHeader, AppScreen } from '../../components';
import { Section } from '../HomeScreen/components/Section';
import { fadeInUp } from '../HomeScreen/components/anim';
import { BridalJourney } from './components/BridalJourney';
import { FestiveHeroCard } from './components/FestiveHeroCard';
import { LookbookGrid } from './components/LookbookGrid';
import { OfferCard } from './components/OfferCard';

/** Bridal & Festive campaign in the app style: hero + countdown → offers → bridal journey → lookbook. */
export function FestiveScreen() {
  const tablet = useMediaQuery('(min-width: 600px)', { noSsr: true });
  return (
    <AppScreen
      header={<AppHeader title="Bridal & Festive Edit" subtitle="Festive Week · up to 25% off" backTo={paths.home} />}
      padding="0 0 24px"
    >
      <FestiveHeroCard />

      <Section title="Celebrate with these deals" animateIndex={1}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${tablet ? 2 : 1}, minmax(0, 1fr))`, gap: 12 }}>
          {festiveOffers.map((o, i) => (
            <OfferCard key={o.code} offer={o} className={fadeInUp(i + 1)} />
          ))}
        </div>
      </Section>

      <BridalJourney />

      <Section id={LOOKBOOK_ID} title="Brides who stitched with us" animateIndex={2} style={{ scrollMarginTop: 80 }}>
        <LookbookGrid columns={tablet ? 3 : 2} />
      </Section>
    </AppScreen>
  );
}
