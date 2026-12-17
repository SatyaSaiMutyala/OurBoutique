import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Button, Icon, type IconName } from '../../components/common';
import { GridContainer, GridItem } from '../../components/layout';
import { paths } from '../../constants/routes';
import { brand, colors, fonts, shadows } from '../../theme/tokens';

type QuickLink = { icon: IconName; label: string; sub: string; to: string };

const QUICK_LINKS: QuickLink[] = [
  { icon: 'truck', label: 'Track order', sub: 'See where your outfit is', to: paths.trackLatest },
  { icon: 'sparkle', label: 'Festive Edit', sub: 'Bridal & festive looks', to: paths.festive },
  { icon: 'user', label: 'My account', sub: 'Orders, measurements & more', to: paths.account() },
];

/** Friendly 404 in the design language. */
export function NotFound() {
  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: brand.heroPink,
        py: { xs: 7, md: 11 },
      }}
    >
      <span
        aria-hidden="true"
        className="float"
        style={{
          position: 'absolute',
          right: '6%',
          top: 40,
          width: 'min(420px, 70vw)',
          aspectRatio: '1',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.35)',
          pointerEvents: 'none',
        }}
      />
      <Box className="wrap" sx={{ position: 'relative', textAlign: 'center' }}>
        <Box
          className="pop"
          sx={{
            width: { xs: 104, md: 128 },
            height: { xs: 104, md: 128 },
            mx: 'auto',
            borderRadius: '50%',
            background: colors.white,
            boxShadow: shadows.floating,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="hanger" size={64} color={brand.plum} strokeWidth={1.6} className="bob" />
        </Box>
        <Box
          component="span"
          className="fu d1"
          sx={{ display: 'block', mt: 3, fontSize: 13, fontWeight: 700, letterSpacing: 2, color: brand.magenta }}
        >
          ERROR 404
        </Box>
        <Box
          component="h1"
          className="fu d2"
          sx={{
            m: '8px 0 0',
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: 'clamp(34px, 5vw, 60px)',
            lineHeight: 1.08,
            color: brand.heading,
          }}
        >
          Page not found
        </Box>
        <Box
          component="p"
          className="fu d3"
          sx={{ m: '14px auto 0', maxWidth: 520, fontSize: { xs: 16, md: 18 }, lineHeight: 1.6, color: colors.textBody }}
        >
          Looks like this page went out for alterations. Let’s get you back to something that fits.
        </Box>
        <Box className="fu d4" sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', mt: 3.5 }}>
          <Button to={paths.home} startIcon="home" shine style={{ flex: '1 1 180px', maxWidth: 220 }}>
            Go home
          </Button>
          <Button to={paths.boutiques} variant="outline" startIcon="search" style={{ flex: '1 1 180px', maxWidth: 220 }}>
            Find a tailor
          </Button>
        </Box>
        <Box sx={{ maxWidth: 860, mx: 'auto', mt: { xs: 5, md: 7 } }}>
          <GridContainer spacing={2} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {QUICK_LINKS.map((q, i) => (
              <GridItem key={q.label} size={{ xs: 12, sm: 4 }} component="li">
                <Link
                  to={q.to}
                  className={`fu d${i + 5} card-h`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    height: '100%',
                    padding: 16,
                    borderRadius: 18,
                    background: brand.lavenderCard,
                    border: `1px solid ${brand.cardBorder}`,
                    boxShadow: brand.cardShadow,
                    color: colors.text,
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: brand.chipTile,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={q.icon} size={20} color={brand.plum} />
                  </span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <b style={{ display: 'block', fontSize: 15, color: brand.heading }}>{q.label}</b>
                    <span style={{ display: 'block', fontSize: 13, color: colors.textMuted }}>{q.sub}</span>
                  </span>
                  <Icon name="arrowRight" size={18} color={brand.magenta} />
                </Link>
              </GridItem>
            ))}
          </GridContainer>
        </Box>
      </Box>
    </Box>
  );
}
