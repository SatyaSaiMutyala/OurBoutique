import { paths } from '../../../constants/routes';
import { app } from '../../theme';
import { v2Images } from '../../assetsV2';
import { AppHeader, AppScreen } from '../../components';
import { CategoryTile, SectionTitle } from '../../components/brand';
import { ActionCards } from './components/ActionCards';
import { CustomPromo } from './components/CustomPromo';
import { HeroCard } from './components/HeroCard';
import { OrderSpotlight } from './components/OrderSpotlight';
import { TopBoutiques } from './components/TopBoutiques';
import { fadeInUp } from './components/anim';
import { visuallyHidden } from './components/visuallyHidden';

/** "Customise by Category" (design 01) → Book Tailor filtered by style. */
const CUSTOMISE = [
  { name: 'Blouses', image: v2Images.categories.blouses, style: 'blouse' },
  { name: 'Kurtis', image: v2Images.categories.kurtis, style: 'kurti-set' },
  { name: 'Lehengas', image: v2Images.categories.lehengas, style: 'lehenga' },
  { name: 'Long Gowns', image: v2Images.categories.gowns, style: 'gown' },
];

/** Home (web/design/mobile-v2/01-home.png): logo bar · hero · 3 actions · categories · custom promo · top boutiques. */
export function HomeScreen() {
  return (
    // The header scrolls with the page: the hero photo rises into the logo bar like the design.
    <AppScreen header={<AppHeader />} stickyHeader={false} padding={`0 ${app.brand.gutter}px 24px`}>
      <h1 style={visuallyHidden}>My Style Boutique — tailoring, dresses and boutiques</h1>
      <HeroCard ctaLabel="Book Tailor" ctaTo={paths.tailoring} ringIcon />
      <OrderSpotlight />
      <ActionCards />

      <section aria-labelledby="customise-title" style={{ marginTop: 20 }}>
        <SectionTitle id="customise-title" viewAllTo={paths.tailoring}>
          Customise by Category
        </SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          {CUSTOMISE.map((c, i) => (
            <CategoryTile key={c.style} name={c.name} image={c.image} to={paths.tailoringFor(c.style)} className={fadeInUp(i + 1)} />
          ))}
        </div>
      </section>

      <CustomPromo showTag />
      <TopBoutiques />
    </AppScreen>
  );
}
