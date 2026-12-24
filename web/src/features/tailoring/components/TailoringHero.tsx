import { ADVANCE_PCT } from '../../../contract';
import { Box } from '@mui/material';
import { BrandStepper, TAILOR_STEPS } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts, shadows, gradients } from '../../../theme/tokens';

const FADE = 'linear-gradient(90deg, transparent, #000 25%)';

/**
 * Design 02 hero at website scale: pink card · serif "Book a Tailor" (the page h1) · subtitle ·
 * "Your Style Our Stitch ♡" · sewing-machine photo fading in on the right · the 1-2-3 booking steps.
 */
export function TailoringHero({ onCta }: { onCta: () => void }) {
  return (
    <Box
      component="section"
      aria-labelledby="tailoring-title"
      className="fu"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '28px',
        background: brand.heroPink,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <Box
        component="img"
        src={v2Images.tailorBanner}
        alt="Sewing machine with silk fabric and a measuring tape"
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: { xs: '52%', lg: '50%' },
          height: '100%',
          objectFit: 'cover',
          objectPosition: '70% 50%',
          display: 'block',
          maskImage: FADE,
          WebkitMaskImage: FADE,
        }}
      />
      <Box sx={{ position: 'relative', p: { xs: '40px 40px 28px', lg: '52px 56px 32px' }, maxWidth: { xs: '58%', lg: '54%' } }}>
        <Box
          component="h1"
          id="tailoring-title"
          sx={{ m: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: { xs: 40, lg: 50 }, lineHeight: 1.08, letterSpacing: -0.8, color: brand.heading }}
        >
          Book a Tailor
        </Box>
        <p style={{ margin: '12px 0 0', fontSize: 18, lineHeight: 1.5, color: colors.text }}>Get your designs stitched with expert tailors</p>
        <p style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.55, color: colors.textMuted, maxWidth: 440 }}>
          Booking is free. Your tailor measures you at home; you pay {ADVANCE_PCT}% after the measurement and the rest at delivery.
        </p>
        <button
          type="button"
          onClick={onCta}
          className="press shine"
          style={{
            marginTop: 22,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            height: 48,
            padding: '0 22px 0 26px',
            border: 'none',
            borderRadius: 999,
            background: gradients.primaryButton,
            boxShadow: shadows.button,
            color: '#fff',
            fontFamily: 'inherit',
            fontSize: 16.5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Your Style Our Stitch
          <Icon name="heart" size={20} color="#fff" strokeWidth={2} />
        </button>
        <Box
          sx={{
            mt: 3.5,
            maxWidth: 520,
            px: 2.5,
            py: 1.5,
            borderRadius: '18px',
            background: 'rgba(255,255,255,0.82)',
            backdropFilter: 'blur(6px)',
            border: `1px solid ${brand.cardBorder}`,
          }}
        >
          <BrandStepper steps={TAILOR_STEPS} active={0} />
        </Box>
      </Box>
    </Box>
  );
}
