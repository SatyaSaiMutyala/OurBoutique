import { ADVANCE_PCT } from '../../../contract';
import { Box } from '@mui/material';
import { PillButton } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts } from '../../../theme/tokens';

const FADE = 'linear-gradient(90deg, transparent, #000 25%)';

/** Read at render: the advance % is the admin's current setting. */
const points = () => ['Share a photo, sketch or reference', 'Tailor measures you at home — free', `Pay ${ADVANCE_PCT}% after measuring, rest at delivery`];

/** Lavender "Want a Custom Dress or Blouse?" banner with the mannequin (design 01), website scale. */
export function CustomDesignPromo() {
  return (
    <Box
      component="section"
      aria-labelledby="custom-promo-title"
      className="fu d2"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        mt: 7,
        minHeight: 280,
        borderRadius: '28px',
        background: brand.promoLavender,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        component="img"
        src={v2Images.promoMannequin}
        alt="Embroidered purple blouse with a red saree on a mannequin"
        loading="lazy"
        sx={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          height: '100%',
          width: { xs: '40%', lg: '42%' },
          objectFit: 'cover',
          objectPosition: 'left center',
          display: 'block',
          maskImage: FADE,
          WebkitMaskImage: FADE,
        }}
      />
      <Box sx={{ position: 'relative', p: { xs: '36px 40px', lg: '44px 56px' }, maxWidth: { xs: '62%', lg: '58%' } }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            height: 30,
            padding: '0 12px 0 10px',
            borderRadius: 9,
            background: brand.tagBg,
            fontSize: 14,
            fontWeight: 500,
            color: colors.text,
          }}
        >
          <Icon name="scissors" size={17} color={brand.plum} strokeWidth={1.8} />
          Tailoring
        </span>
        <h2
          id="custom-promo-title"
          style={{
            margin: '14px 0 0',
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: 'clamp(28px, 2.6vw, 36px)',
            lineHeight: 1.15,
            letterSpacing: -0.4,
            color: brand.heading,
          }}
        >
          Want a Custom Dress or Blouse?
        </h2>
        <p style={{ margin: '10px 0 0', fontSize: 17, lineHeight: 1.55, color: colors.text }}>
          Share your design or style, and get it stitched by our boutique partners.
        </p>
        <ul style={{ listStyle: 'none', margin: '14px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
          {points().map(p => (
            <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 14.5, color: colors.textBody }}>
              <Icon name="check" size={16} color={brand.magenta} strokeWidth={2.4} />
              {p}
            </li>
          ))}
        </ul>
        <PillButton to={paths.tailoring} size="lg" shine style={{ marginTop: 22, padding: '0 24px 0 28px' }}>
          Upload Design
        </PillButton>
      </Box>
    </Box>
  );
}
