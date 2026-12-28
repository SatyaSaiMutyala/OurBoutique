import { BoutiqueLogo, LocationLine, PillButton, RatingLine, TagChip } from '../../../components/brand';
import { GridContainer, GridItem } from '../../../components/layout/GridContainer';
import { paths } from '../../../constants/routes';
import { boutiques } from '../../../data/boutiques';
import { brand } from '../../../theme/tokens';

/** Our 3 best-rated partner boutiques. */
/** Read at render: the boutiques come from the API. */
const topBoutiques = () => [...boutiques].sort((a, b) => b.rating - a.rating).slice(0, 3);

/** "Top Boutiques" cards: crest · name · rating · area · tags · Explore Store (design 03, desktop). */
export function TopBoutiquesRow() {
  return (
    <GridContainer component="ul" aria-label="Top boutiques" spacing={3} sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {topBoutiques().map((b, i) => (
        <GridItem key={b.id} component="li" size={{ xs: 12, md: 4 }} className={`fu d${i + 1}`}>
          <article
            className="card-h"
            style={{
              height: '100%',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              padding: 20,
              borderRadius: 18,
              background: '#fff',
              border: `1px solid ${brand.cardBorder}`,
              boxShadow: brand.cardShadow,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <BoutiqueLogo name={b.name} size={64} />
              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <h3 style={{ margin: 0, fontSize: 17.5, fontWeight: 700, color: '#1F1420' }}>{b.name}</h3>
                <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={13.5} />
                <LocationLine size={13.5}>{`${b.area}, Hyderabad`}</LocationLine>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {b.tags.map(t => (
                <TagChip key={t}>{t}</TagChip>
              ))}
            </div>
            <div style={{ marginTop: 'auto' }}>
              <PillButton to={paths.boutique(b.id)} variant="outline" size="sm" ariaLabel={`Explore ${b.name}`}>
                Explore Store
              </PillButton>
            </div>
          </article>
        </GridItem>
      ))}
    </GridContainer>
  );
}
