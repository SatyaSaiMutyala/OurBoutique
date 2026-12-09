import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { colors, fonts, gradients } from '../../../theme/tokens';

const STACK = [
  { src: images.looks.greenSilkBlouse, rotate: -6 },
  { src: images.looks.pinkChikankari, rotate: 3 },
  { src: images.looks.emeraldZariBlouse, rotate: -2 },
];

/** Pink "32 boutiques near you" banner with the rotated photo stack + shine sweep. */
export function BoutiquesBanner({ title }: { title: string }) {
  return (
    <Box
      className="fu shine"
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 2, sm: 3 },
        flexWrap: 'wrap',
        p: { xs: '22px 20px', sm: '26px 30px' },
        borderRadius: '24px',
        background: gradients.pinkBanner,
        overflow: 'hidden',
        minHeight: 150,
      }}
    >
      <Box sx={{ position: 'relative', zIndex: 1, flex: { xs: '1 1 100%', sm: '1 1 360px' }, minWidth: 0 }}>
        <Box
          component="h1"
          aria-live="polite"
          sx={{ m: 0, fontFamily: fonts.heading, fontSize: { xs: 26, sm: 32, md: 36 }, fontWeight: 600, color: colors.heading }}
        >
          {title}
        </Box>
        <Box component="p" sx={{ m: '6px 0 0 0', fontSize: { xs: 14.5, sm: 16 }, color: colors.heading }}>
          Home visit available today · use <b>FIRST100</b> for ₹100 off
        </Box>
      </Box>
      <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', pl: { xs: 0.5, sm: 0 } }}>
        {STACK.map((p, i) => (
          <Box
            key={p.src}
            component="img"
            src={p.src}
            alt=""
            sx={{
              width: { xs: 72, sm: 96 },
              height: { xs: 90, sm: 120 },
              borderRadius: '18px',
              objectFit: 'cover',
              objectPosition: 'top',
              border: `4px solid ${colors.white}`,
              ml: i === 0 ? 0 : { xs: '-16px', sm: '-22px' },
              transform: `rotate(${p.rotate}deg)`,
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
