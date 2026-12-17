import { Box } from '@mui/material';
import { PillButton } from '../../../components/brand';
import { Icon, type IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { PRODUCTS, SHOP_CATEGORIES } from '../../../data/shop';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts } from '../../../theme/tokens';
import { photoFade } from './ui';

const HIGHLIGHTS: { icon: IconName; label: string }[] = [
  { icon: 'truck', label: 'Free delivery' },
  { icon: 'shieldCheck', label: '7-day returns' },
  { icon: 'store', label: 'Verified boutiques' },
];

/** Pink "Shop Dresses" hero (design 03, desktop): copy on the left, model photo fading in on the right. */
export function ShopHero() {
  return (
    <Box
      component="section"
      aria-labelledby="shop-hero-title"
      className="fu"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '28px',
        background: brand.heroPink,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        minHeight: { md: 360, lg: 420 },
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        component="img"
        src={v2Images.heroModel}
        alt="Smiling woman in a purple embroidered kurta"
        sx={{
          position: 'absolute',
          right: 0,
          top: 0,
          height: '100%',
          width: { md: '50%', lg: '52%' },
          objectFit: 'cover',
          objectPosition: 'center top',
          maskImage: photoFade,
          WebkitMaskImage: photoFade,
          display: 'block',
        }}
      />
      <Box sx={{ position: 'relative', p: { md: '40px 44px', lg: '52px 64px' }, maxWidth: { md: '56%', lg: '54%' } }}>
        <p style={{ margin: 0, fontFamily: fonts.heading, fontStyle: 'italic', fontSize: 20, color: brand.heading }}>
          Discover <span aria-hidden>•</span> Book <span aria-hidden>•</span> Shop
        </p>
        <h1
          id="shop-hero-title"
          style={{
            margin: '10px 0 0',
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: 'clamp(34px, 3.6vw, 52px)',
            lineHeight: 1.1,
            letterSpacing: -0.5,
            color: brand.heading,
          }}
        >
          Shop Dresses
          <span style={{ display: 'block', color: brand.plum }}>from Top Boutiques</span>
        </h1>
        <p style={{ margin: '14px 0 0', fontSize: 18, color: brand.magenta, fontWeight: 500 }}>
          {SHOP_CATEGORIES.slice(0, 4)
            .map(c => c.name)
            .join(' | ')}
        </p>
        <p style={{ margin: '10px 0 0', fontSize: 16, lineHeight: 1.6, color: colors.textBody, maxWidth: 460 }}>
          {PRODUCTS.length}+ ready-to-wear styles, hand-finished by Hyderabad&rsquo;s partner boutiques and delivered to your door.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26 }}>
          <PillButton to={paths.shopCategory('all')} size="lg" shine>
            Explore Now
          </PillButton>
          <PillButton to={paths.tailoring} size="lg" variant="outline" icon="scissors">
            Get it Stitched
          </PillButton>
        </div>
        <ul style={{ listStyle: 'none', margin: '26px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '10px 22px' }}>
          {HIGHLIGHTS.map(h => (
            <li key={h.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, fontWeight: 500, color: brand.heading }}>
              <Icon name={h.icon} size={18} color={brand.magenta} strokeWidth={2} />
              {h.label}
            </li>
          ))}
        </ul>
      </Box>
    </Box>
  );
}
