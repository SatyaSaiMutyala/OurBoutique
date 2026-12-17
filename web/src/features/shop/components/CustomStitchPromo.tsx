import { Box } from '@mui/material';
import { PillButton } from '../../../components/brand';
import { paths } from '../../../constants/routes';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts } from '../../../theme/tokens';
import { photoFade } from './ui';

/** Lavender "Want a Custom Dress or Blouse?" banner with the mannequin (design 03), linking into tailoring. */
export function CustomStitchPromo() {
  return (
    <Box
      component="section"
      aria-labelledby="custom-promo-title"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: { md: 220, lg: 240 },
        display: 'flex',
        alignItems: 'center',
        borderRadius: '24px',
        background: brand.promoLavender,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <img
        src={v2Images.promoMannequin}
        alt="Embroidered purple blouse with a red saree on a mannequin"
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          height: '100%',
          width: '42%',
          objectFit: 'cover',
          objectPosition: 'left center',
          maskImage: photoFade,
          WebkitMaskImage: photoFade,
          display: 'block',
        }}
      />
      <Box sx={{ position: 'relative', p: { md: '32px 40px', lg: '36px 56px' }, maxWidth: '62%' }}>
        <h2
          id="custom-promo-title"
          style={{ margin: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: 'clamp(26px, 2.4vw, 34px)', lineHeight: 1.2, color: brand.heading }}
        >
          Want a Custom Dress or Blouse?
        </h2>
        <p style={{ margin: '10px 0 0', fontSize: 16.5, lineHeight: 1.6, color: colors.textBody, maxWidth: 520 }}>
          Share your design or style, and get it stitched by our boutique partners — measurements are taken at your doorstep.
        </p>
        <div style={{ marginTop: 22 }}>
          <PillButton to={paths.tailoring} size="lg" shine>
            Upload Design
          </PillButton>
        </div>
      </Box>
    </Box>
  );
}
