import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { Icon } from '../../../components/common';
import { LOGIN_COPY, LOGIN_TRUST } from '../../../data/auth';
import { BRAND_NAME } from '../../../data/site';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts, shadows } from '../../../theme/tokens';

const BG = brand.heroPink;

/** Left half of the login card: brand, headline, trust bullets and a floating look photo (md+). */
export function LoginBrandPanel() {
  const [lead, ...rest] = LOGIN_COPY.headline.split(', ');
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        background: BG,
        px: { xs: 2.5, sm: 4, lg: 5.5 },
        py: { xs: 3, sm: 4, md: 5.5 },
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.5, md: 2.5 },
      }}
    >
      <span
        aria-hidden="true"
        className="float"
        style={{
          position: 'absolute',
          right: -80,
          top: -60,
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.35)',
          pointerEvents: 'none',
        }}
      />
      <Box className="slidein" sx={{ position: 'relative', alignSelf: 'flex-start', p: '6px 12px', borderRadius: '16px', background: colors.white, boxShadow: brand.cardShadow }}>
        <img src={v2Images.logo} alt={BRAND_NAME} style={{ display: 'block', height: 52, width: 'auto' }} />
      </Box>
      <Box
        component="h1"
        className="slidein"
        sx={{
          m: 0,
          position: 'relative',
          fontFamily: fonts.heading,
          fontWeight: 700,
          fontSize: { xs: 26, sm: 32, lg: 40 },
          lineHeight: 1.12,
          color: brand.heading,
        }}
      >
        {lead},
        <br />
        <span style={{ color: brand.magenta, fontStyle: 'italic' }}>{rest.join(', ')}</span>
      </Box>
      <Box
        component="p"
        className="slidein d1"
        sx={{ m: 0, display: { xs: 'none', sm: 'block' }, fontSize: 16, lineHeight: 1.6, color: colors.textBody, maxWidth: 420, position: 'relative' }}
      >
        {LOGIN_COPY.sub}
      </Box>
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          position: 'relative',
          display: 'flex',
          flexDirection: { xs: 'row', md: 'column' },
          flexWrap: 'wrap',
          gap: { xs: 1, md: 1.75 },
        }}
      >
        {LOGIN_TRUST.map((t, i) => (
          <Box
            component="li"
            key={t.title}
            className={`fu d${i + 2}`}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 0.75, md: 1.5 },
              px: { xs: 1.25, md: 0 },
              py: { xs: 0.75, md: 0 },
              borderRadius: '18px',
              background: { xs: 'rgba(255,255,255,0.75)', md: 'transparent' },
            }}
          >
            <Box
              component="span"
              sx={{
                width: { xs: 'auto', md: 42 },
                height: { xs: 'auto', md: 42 },
                borderRadius: '12px',
                background: { xs: 'transparent', md: colors.white },
                boxShadow: { xs: 'none', md: brand.cardShadow },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name={t.icon} size={18} color={brand.magenta} />
            </Box>
            <span>
              <Box component="b" sx={{ display: 'block', fontSize: { xs: 12.5, md: 15 }, color: brand.heading, whiteSpace: 'nowrap' }}>
                {t.title}
              </Box>
              <Box component="span" sx={{ display: { xs: 'none', md: 'block' }, fontSize: 13, color: colors.textMuted }}>
                {t.sub}
              </Box>
            </span>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', mt: 'auto', pt: 1, position: 'relative' }}>
        <img
          src={images.looks.pinkChikankari}
          alt="Pink chikankari kurti stitched by a partner boutique"
          className="float"
          style={{
            width: '100%',
            maxWidth: 260,
            aspectRatio: '4 / 5',
            objectFit: 'cover',
            borderRadius: 18,
            border: `6px solid ${colors.white}`,
            boxShadow: shadows.floating,
          }}
        />
      </Box>
    </Box>
  );
}
