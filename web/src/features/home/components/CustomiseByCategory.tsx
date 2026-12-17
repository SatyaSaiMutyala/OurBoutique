import { Link } from 'react-router-dom';
import { SectionTitle } from '../../../components/brand';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { styleCategories } from '../../../data/categories';
import { formatINR } from '../../../utils/format';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors } from '../../../theme/tokens';

/** "Customise by Category" (design 01) → Book Tailor filtered by style. */
const CUSTOMISE = [
  { name: 'Blouses', image: v2Images.categories.blouses, style: 'blouse' },
  { name: 'Kurtis', image: v2Images.categories.kurtis, style: 'kurti-set' },
  { name: 'Lehengas', image: v2Images.categories.lehengas, style: 'lehenga' },
  { name: 'Long Gowns', image: v2Images.categories.gowns, style: 'gown' },
];

const priceOf = (style: string) => styleCategories.find(c => c.id === style)?.priceFrom;

/** Four photo tiles (photo · name · "Stitching from ₹…") linking to `/tailoring?style=…`. */
export function CustomiseByCategory() {
  return (
    <section aria-labelledby="customise-title" style={{ marginTop: 56 }}>
      <SectionTitle id="customise-title" viewAllTo={paths.tailoring} subtitle="Pick a style — a verified tailor stitches it to your measurements.">
        Customise by Category
      </SectionTitle>
      <GridContainer spacing={2.5}>
        {CUSTOMISE.map((c, i) => {
          const from = priceOf(c.style);
          return (
            <GridItem key={c.style} size={{ xs: 6, md: 3 }}>
              <Link
                to={paths.tailoringFor(c.style)}
                aria-label={`Customise ${c.name}`}
                className={`card-h fu d${i + 1}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  borderRadius: 20,
                  overflow: 'hidden',
                  background: '#F7EFEA',
                  boxShadow: brand.cardShadow,
                  textDecoration: 'none',
                  color: colors.text,
                }}
              >
                <img src={c.image} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }} />
                <span style={{ padding: '14px 12px 16px', textAlign: 'center', background: '#FBF6F3' }}>
                  <span style={{ display: 'block', fontSize: 17, fontWeight: 700, color: brand.heading }}>{c.name}</span>
                  {from ? (
                    <span style={{ display: 'block', marginTop: 3, fontSize: 14, color: colors.textMuted }}>Stitching from {formatINR(from)}</span>
                  ) : null}
                </span>
              </Link>
            </GridItem>
          );
        })}
      </GridContainer>
    </section>
  );
}
