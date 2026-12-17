import { useMediaQuery } from '@mui/material';
import { paths } from '../../../constants/routes';
import { LOOKBOOK_ID, festiveOffers } from '../../../data/campaign';
import { AppHeader, AppScreen } from '../../components';
import { SectionTitle } from '../../components/brand';
import { app } from '../../theme';
import { fadeInUp } from '../HomeScreen/components/anim';
import { BridalJourney } from './components/BridalJourney';
import { FestiveHeroCard } from './components/FestiveHeroCard';
import { LookbookGrid } from './components/LookbookGrid';
import { OfferCard } from './components/OfferCard';

/** Bridal & Festive campaign in the redesign language: pink hero + countdown → offers → bridal journey → lookbook. */
export function FestiveScreen() {
  const tablet = useMediaQuery('(min-width: 600px)', { noSsr: true });
  return (
    <AppScreen
      header={<AppHeader title="Bridal & Festive Edit" subtitle="Festive Week · up to 25% off" backTo={paths.home} />}
      padding={`4px ${app.brand.gutter}px 24px`}
      gap={24}
    >
      <FestiveHeroCard />

      <section aria-labelledby="festive-deals" className={fadeInUp(1)}>
        <SectionTitle id="festive-deals">Celebrate with these deals</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${tablet ? 2 : 1}, minmax(0, 1fr))`, gap: 12 }}>
          {festiveOffers.map((o, i) => (
            <OfferCard key={o.code} offer={o} className={fadeInUp(i + 1)} />
          ))}
        </div>
      </section>

      <BridalJourney />

      <section id={LOOKBOOK_ID} aria-labelledby="festive-lookbook" className={fadeInUp(2)} style={{ scrollMarginTop: 140 }}>
        <SectionTitle id="festive-lookbook">Brides who stitched with us</SectionTitle>
        <LookbookGrid columns={tablet ? 3 : 2} />
      </section>
    </AppScreen>
  );
}
