import { paths } from '../../../../constants/routes';
import { boutiques } from '../../../../data/boutiques';
import { BoutiqueLogo, LocationLine, PillButton, RatingLine, SectionTitle } from '../../../components/brand';
import { app } from '../../../theme';
import { fadeInUp } from './anim';

/** Our 3 best-rated partner boutiques. */
/** Read at render: the boutiques come from the API. */
const topBoutiques = () => [...boutiques].sort((a, b) => b.rating - a.rating).slice(0, 3);

/** "Top Boutiques" + View All: logo · name · rating · area · "Explore Store →" (design 01/03). */
export function TopBoutiques() {
  return (
    <section aria-labelledby="top-boutiques-title" style={{ marginTop: 20 }}>
      <SectionTitle id="top-boutiques-title" viewAllTo={paths.boutiques}>
        Top Boutiques
      </SectionTitle>
      <ul aria-label="Top boutiques" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {topBoutiques().map((b, i) => (
          <li
            key={b.id}
            className={fadeInUp(i + 1)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 12px 10px 14px',
              borderRadius: 14,
              background: '#fff',
              border: `1px solid ${app.brand.cardBorder}`,
              boxShadow: app.brand.cardShadow,
            }}
          >
            <BoutiqueLogo name={b.name} size={62} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <h3 style={{ margin: 0, fontFamily: app.fonts.sans, fontSize: 15, fontWeight: 600, lineHeight: 1.2, color: app.brand.text }}>
                {b.name}
              </h3>
              <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={12.5} />
              <LocationLine size={12}>{`${b.area}, Hyderabad`}</LocationLine>
            </div>
            <PillButton
              to={paths.boutique(b.id)}
              variant="outline"
              size="sm"
              ariaLabel={`Explore ${b.name}`}
              style={{ alignSelf: 'flex-start', marginTop: 4, height: 30, fontSize: 12.5, padding: '0 10px', gap: 4 }}
            >
              Explore Store
            </PillButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
