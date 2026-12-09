import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { styleCategories } from '../../../data/categories';
import type { StyleCategory } from '../../../types/models';
import { colors } from '../../../theme/tokens';
import { formatINR } from '../../../utils/format';
import { SectionTitle } from './SectionTitle';

function CategoryCard({ category: c, delay }: { category: StyleCategory; delay: number }) {
  return (
    <Link
      to={paths.boutiquesFor(c.id)}
      className={`card-h fu d${delay}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRadius: 22,
        overflow: 'hidden',
        background: colors.white,
        border: `1px solid ${colors.border}`,
        color: colors.text,
      }}
    >
      <div className="zoom" style={{ aspectRatio: '1 / 1', background: colors.tintPink }}>
        <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
      <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <b style={{ fontSize: 17 }}>{c.name}</b>
          <div style={{ fontSize: 13, color: colors.textMuted }}>from {formatINR(c.priceFrom)}</div>
        </div>
        <span
          style={{
            width: 34,
            height: 34,
            flexShrink: 0,
            borderRadius: '50%',
            background: colors.tintPink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="chevronRight" size={18} color={colors.primary} strokeWidth={2.2} />
        </span>
      </div>
    </Link>
  );
}

/** "SHOP BY STYLE" — 6 categories (6 · 3 · 2 across). */
export function ShopByStyle() {
  return (
    <Box
      component="section"
      aria-labelledby="home-styles"
      className="wrap"
      sx={{ pt: { xs: 7, md: 10 }, pb: 2.5, display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}
    >
      <SectionTitle
        id="home-styles"
        eyebrow="SHOP BY STYLE"
        title="What would you like stitched?"
        subtitle="Pick a style, choose a boutique near you and we’ll send a tailor home."
      />
      <GridContainer spacing={{ xs: 2, md: 2.5 }}>
        {styleCategories.map((c, i) => (
          <GridItem key={c.id} size={{ xs: 6, md: 4, lg: 2 }}>
            <CategoryCard category={c} delay={i + 1} />
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
