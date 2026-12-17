import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts } from '../../../theme/tokens';

/**
 * Boutiques hero (design 02 "Book a Tailor" banner at desktop scale): pink card · serif title (live count) ·
 * subtitle · "Your Style Our Stitch ♡" plum pill · sewing-machine photo on the right fading in from the left.
 */
export function BoutiquesBanner({ title }: { title: string }) {
  return (
    <Box
      className="fu"
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        minHeight: { xs: 180, md: 240 },
        borderRadius: '24px',
        background: brand.heroPink,
        border: `1px solid ${brand.cardBorder}`,
        boxShadow: brand.cardShadow,
        overflow: 'hidden',
      }}
    >
      <Box
        component="img"
        src={v2Images.tailorBanner}
        alt=""
        sx={{
          position: 'absolute',
          right: 0,
          top: 0,
          height: '100%',
          width: { xs: '55%', md: '52%' },
          objectFit: 'cover',
          objectPosition: 'right center',
          maskImage: 'linear-gradient(90deg, transparent, black 25%)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, black 25%)',
        }}
      />
      <Box sx={{ position: 'relative', zIndex: 1, p: { xs: '24px 20px', md: '36px 48px' }, maxWidth: { xs: '70%', md: '56%' } }}>
        <Box
          component="h1"
          aria-live="polite"
          sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 26, sm: 32, md: 42 }, fontWeight: 700, lineHeight: 1.15, color: brand.heading }}
        >
          {title}
        </Box>
        <Box component="p" sx={{ m: '8px 0 0 0', fontSize: { xs: 15, md: 18 }, color: colors.textBody }}>
          Home visit available today · use <b style={{ color: brand.plum }}>FIRST100</b> for ₹100 off
        </Box>
        <Box
          component="span"
          sx={{
            mt: 2.25,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            height: 44,
            px: 2.5,
            borderRadius: 999,
            background: brand.plum,
            color: colors.white,
            fontWeight: 600,
            fontSize: 15.5,
          }}
        >
          Your Style Our Stitch
          <Icon name="heart" size={18} color={colors.white} strokeWidth={2} />
        </Box>
      </Box>
    </Box>
  );
}
