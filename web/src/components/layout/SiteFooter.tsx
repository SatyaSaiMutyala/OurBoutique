import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { images } from '../../assets/images';
import { paths } from '../../constants/routes';
import { BRAND_NAME, footerColumns } from '../../data/site';
import { v2Images } from '../../mobile/assetsV2';
import { brand, colors, gradients } from '../../theme/tokens';
import { useSnackbar } from '../feedback/snackbarContext';
import { GridContainer, GridItem } from './GridContainer';

const storeBadge = (glyph: string, store: string, onClick: () => void): ReactNode => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Get it on ${store}`}
    className="press"
    style={{
      cursor: 'pointer',
      textAlign: 'left',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 16px',
      borderRadius: 999,
      background: colors.darkPlum,
      border: '1px solid rgba(255,255,255,0.2)',
      color: colors.white,
    }}
  >
    <span style={{ fontSize: 22 }} aria-hidden>
      {glyph}
    </span>
    <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
      <span style={{ fontSize: 10, opacity: 0.8 }}>Get it on</span>
      <b style={{ fontSize: 15 }}>{store}</b>
    </span>
  </button>
);

const linkStyle = { color: colors.pink200, fontSize: 14 } as const;

const pillLink = (solid: boolean) =>
  ({
    display: 'inline-flex',
    alignItems: 'center',
    height: 40,
    padding: '0 18px',
    borderRadius: 999,
    fontSize: 14,
    fontWeight: 600,
    background: solid ? brand.navPill : 'transparent',
    color: solid ? brand.plum : colors.white,
    border: solid ? 'none' : '1.5px solid rgba(255,255,255,0.7)',
  }) as const;

/** Plum footer (redesign): v2 logo on a white badge · Tailoring / Shop Dresses pills · app badges · 3 link columns · partner CTA · legal row. */
export function SiteFooter() {
  const { showInfo } = useSnackbar();
  const appSoon = () => showInfo('The My Style Boutique app is launching soon — book on the web meanwhile');
  return (
    <Box component="footer" sx={{ background: gradients.footer, color: colors.pink200 }}>
      <Box className="wrap" sx={{ pt: { xs: 5, md: 7 }, pb: 4.5 }}>
        <GridContainer spacing={{ xs: 4, md: 6 }}>
          <GridItem size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
              <Link
                to={paths.home}
                aria-label={`${BRAND_NAME} home`}
                style={{
                  alignSelf: 'flex-start',
                  display: 'inline-flex',
                  padding: '8px 14px',
                  borderRadius: 18,
                  background: colors.white,
                  boxShadow: brand.cardShadow,
                }}
              >
                <img src={v2Images.logo} alt={BRAND_NAME} style={{ height: 56, width: 'auto', display: 'block' }} />
              </Link>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, maxWidth: 340 }}>
                Verified neighbourhood tailors who come home, measure you, stitch with care and deliver to your door.
              </p>
              <Box component="nav" aria-label="Book or shop" sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                <Link to={paths.tailoring} className="press" style={pillLink(true)}>
                  Tailoring
                </Link>
                <Link to={paths.shop} className="press" style={pillLink(false)}>
                  Shop Dresses
                </Link>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
                {storeBadge('▶', 'Google Play', appSoon)}
                {storeBadge('\uF8FF', 'App Store', appSoon)}
              </Box>
            </Box>
          </GridItem>
          {footerColumns.map(col => (
            <GridItem key={col.title} size={{ xs: 6, sm: 4, md: 'grow' }}>
              <Box component="nav" aria-label={col.title} sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <b style={{ fontSize: 15, color: colors.white, letterSpacing: 0.2 }}>{col.title}</b>
                {col.links.map(l => (
                  <Link key={l.label} to={l.to} style={linkStyle}>
                    {l.label}
                  </Link>
                ))}
              </Box>
            </GridItem>
          ))}
          <GridItem size={{ xs: 12, sm: 12, md: 'auto' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, minWidth: 200 }}>
              <b style={{ fontSize: 15, color: colors.white }}>Partner with us</b>
              <button
                type="button"
                onClick={() => showInfo('Partner sign-up opens in the partner app')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: colors.white,
                  fontSize: 14,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <img
                  src={images.people.lakshmiDevi}
                  alt=""
                  style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
                />
                <span style={{ fontWeight: 600 }}>Register your boutique →</span>
              </button>
            </Box>
          </GridItem>
        </GridContainer>
      </Box>
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
        <Box
          className="wrap"
          sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25, pt: 2, pb: 2.5, fontSize: 13 }}
        >
          <span>© 2026 {BRAND_NAME} · Hyderabad</span>
          <span>Terms · Privacy · Refund policy</span>
        </Box>
      </Box>
    </Box>
  );
}
