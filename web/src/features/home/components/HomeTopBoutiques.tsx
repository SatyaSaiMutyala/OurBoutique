import { BoutiqueLogo, LocationLine, PillButton, RatingLine, SectionTitle, TagChip } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { boutiques } from '../../../data/boutiques';
import { formatINR } from '../../../utils/format';
import { brand, colors } from '../../../theme/tokens';

/** Our 3 best-rated partner boutiques (same pick as the phone home). */
/** Read at render: the boutiques come from the API. */
const topBoutiques = () => [...boutiques].sort((a, b) => b.rating - a.rating).slice(0, 3);

/** "Top Boutiques" + View All: cover photo · crest · name · rating · area · tags · "Explore Store →". */
export function HomeTopBoutiques() {
  return (
    <section aria-labelledby="top-boutiques-title" style={{ marginTop: 56 }}>
      <SectionTitle id="top-boutiques-title" viewAllTo={paths.boutiques} subtitle="Hand-picked partners, rated by women across Hyderabad.">
        Top Boutiques
      </SectionTitle>
      <GridContainer component="ul" aria-label="Top boutiques" spacing={2.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {topBoutiques().map((b, i) => (
          <GridItem key={b.id} component="li" size={{ xs: 12, sm: 4 }}>
            <article
              aria-labelledby={`top-boutique-${b.id}`}
              className={`card-h fu d${i + 1}`}
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 20,
                overflow: 'hidden',
                background: '#fff',
                border: `1px solid ${brand.cardBorder}`,
                boxShadow: brand.cardShadow,
              }}
            >
              <div style={{ position: 'relative' }}>
                <img src={b.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block' }} />
                {b.offer ? (
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: brand.badge,
                      color: '#fff',
                      fontSize: 12.5,
                      fontWeight: 700,
                    }}
                  >
                    {b.offer}
                  </span>
                ) : null}
                <span style={{ position: 'absolute', left: 16, bottom: -30, borderRadius: '50%', border: '3px solid #fff', display: 'flex' }}>
                  <BoutiqueLogo name={b.name} size={64} />
                </span>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, padding: '40px 18px 18px' }}>
                <h3 id={`top-boutique-${b.id}`} style={{ margin: 0, fontSize: 19, fontWeight: 700, color: brand.heading }}>
                  {b.name}
                </h3>
                <RatingLine rating={b.rating} reviews={b.reviewsLabel} size={14.5} />
                <LocationLine size={14}>{`${b.area}, Hyderabad`}</LocationLine>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {b.tags.map(t => (
                    <TagChip key={t}>{t}</TagChip>
                  ))}
                </div>
                <div style={{ marginTop: 'auto', paddingTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: colors.textMuted }}>
                    <Icon name="scissors" size={16} color={brand.plum} strokeWidth={1.8} />
                    From <b style={{ color: colors.text }}>{formatINR(b.priceFrom)}</b>
                  </span>
                  <PillButton to={paths.boutique(b.id)} variant="outline" size="sm" ariaLabel={`Explore ${b.name}`}>
                    Explore Store
                  </PillButton>
                </div>
              </div>
            </article>
          </GridItem>
        ))}
      </GridContainer>
    </section>
  );
}
