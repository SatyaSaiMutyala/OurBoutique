import { Box } from '@mui/material';
import { PillButton } from '../../../components/brand';
import { Icon, type IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors, fonts } from '../../../theme/tokens';

const FADE = 'linear-gradient(90deg, transparent, #000 22%)';

const PROMISES: { icon: IconName; text: string }[] = [
  { icon: 'shieldCheck', text: 'Verified tailors' },
  { icon: 'home', text: 'Free home measurement' },
  { icon: 'truck', text: 'Delivered in 3–4 days' },
];

const Dot = () => <span style={{ color: brand.plum, margin: '0 8px' }}>•</span>;

/**
 * Desktop hero (design 01, website scale): peach card · "Discover • Book • Shop" ·
 * serif "Your Complete Fashion Destination" · Book Tailor + Shop Dresses pills · model photo fading in on the right.
 */
export function HomeHero() {
  return (
    <Box
      component="section"
      aria-labelledby="home-hero-title"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: { md: 400, lg: 440 },
        borderRadius: '28px',
        background: brand.heroPeach,
        border: '1px solid #F6E1D6',
        boxShadow: brand.cardShadow,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        component="img"
        src={v2Images.heroModel}
        alt="Smiling woman in a purple embroidered kurta"
        className="fu d1"
        sx={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          height: '100%',
          width: { xs: '46%', lg: '44%' },
          objectFit: 'cover',
          objectPosition: '60% 20%',
          display: 'block',
          maskImage: FADE,
          WebkitMaskImage: FADE,
        }}
      />

      {/* Floating proof card on the photo. */}
      <Box
        aria-hidden
        className="fu d4"
        sx={{
          position: 'absolute',
          right: { xs: 20, lg: 36 },
          bottom: { xs: 20, lg: 32 },
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 2,
          py: 1.25,
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(6px)',
          boxShadow: brand.cardShadowHover,
        }}
      >
        <span
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            background: brand.pinkCard,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="star" size={20} color={brand.star} fill={brand.star} strokeWidth={1.2} />
        </span>
        <span style={{ lineHeight: 1.25 }}>
          <b style={{ display: 'block', fontSize: 16, color: brand.heading }}>4.8 average rating</b>
          <span style={{ fontSize: 13, color: colors.textMuted }}>from 50,000+ happy women</span>
        </span>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, p: { xs: '44px 40px', lg: '56px 64px' }, maxWidth: { xs: '60%', lg: '58%' } }}>
        <p className="fu" style={{ margin: 0, fontFamily: fonts.heading, fontStyle: 'italic', fontSize: 20, color: colors.text }}>
          Discover
          <Dot />
          Book
          <Dot />
          Shop
        </p>
        <Box
          component="h1"
          id="home-hero-title"
          className="fu d1"
          sx={{
            m: '10px 0 0',
            fontFamily: fonts.heading,
            fontWeight: 700,
            fontSize: { xs: 40, lg: 52 },
            lineHeight: 1.08,
            letterSpacing: -0.8,
            color: brand.heading,
          }}
        >
          Your Complete{' '}
          <br />
          Fashion Destination
        </Box>
        <p className="fu d2" style={{ margin: '12px 0 0', fontSize: 18, fontWeight: 500, color: brand.plum }}>
          Tailoring | Dresses | Boutiques
        </p>
        <p className="fu d2" style={{ margin: '10px 0 0', fontSize: 16.5, lineHeight: 1.6, color: colors.textBody, maxWidth: 480 }}>
          Get outfits stitched by verified boutique tailors who measure you at home, or shop ready-made dresses from
          Hyderabad’s favourite boutiques.
        </p>
        <div className="fu d3" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 26 }}>
          <PillButton to={paths.tailoring} size="lg" ringIcon shine style={{ padding: '0 16px 0 28px', gap: 16 }}>
            Book Tailor
          </PillButton>
          <PillButton to={paths.shop} size="lg" variant="outline" style={{ padding: '0 24px 0 28px' }}>
            Shop Dresses
          </PillButton>
        </div>
        <ul
          className="fu d4"
          aria-label="Our promise"
          style={{ listStyle: 'none', margin: '28px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '10px 22px' }}
        >
          {PROMISES.map(p => (
            <li key={p.text} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 14.5, color: colors.text }}>
              <Icon name={p.icon} size={18} color={brand.plum} strokeWidth={1.9} />
              {p.text}
            </li>
          ))}
        </ul>
      </Box>
    </Box>
  );
}
