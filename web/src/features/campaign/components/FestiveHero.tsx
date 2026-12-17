import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { BRIDAL_FITTING_PATH, FESTIVE_WEEK_ENDS_AT, LOOKBOOK_ID, festiveHeroImages } from '../../../data/campaign';
import { brand, colors, fonts } from '../../../theme/tokens';
import { Countdown } from './Countdown';

const imgBase = { width: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' } as const;

/** Festive hero (redesign): pink hero card · serif title · live countdown · plum pills · 3-photo collage fading in from the left. */
export function FestiveHero() {
  const scrollToLookbook = () =>
    document.getElementById(LOOKBOOK_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <Box component="section" aria-labelledby="festive-title" className="wrap" sx={{ pt: 3 }}>
      <Box
        className="fu"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '28px',
          background: brand.heroPink,
          border: `1px solid ${brand.cardBorder}`,
          boxShadow: brand.cardShadow,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' },
          alignItems: 'center',
          gap: { xs: 3, md: 4 },
          p: { xs: '28px 22px', md: '48px 0 48px 56px' },
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'relative', zIndex: 1 }}>
          <span
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 999,
              background: brand.badge,
              color: colors.white,
              fontSize: 13,
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            <Icon name="gift" size={14} color={colors.white} strokeWidth={2.2} />
            FESTIVE WEEK · 1–14 DEC
          </span>
          <h1
            id="festive-title"
            className="fu"
            style={{
              margin: 0,
              fontFamily: fonts.heading,
              fontSize: 'clamp(36px, 4.4vw, 60px)',
              fontWeight: 700,
              lineHeight: 1.08,
              color: brand.heading,
            }}
          >
            The Bridal &amp;
            <br />
            <span style={{ fontStyle: 'italic', color: brand.magenta }}>Festive Edit</span>
          </h1>
          <p className="fu d1" style={{ margin: 0, fontSize: 18, lineHeight: 1.6, color: colors.textBody, maxWidth: 520 }}>
            Maggam blouses, lehenga cholis and designer gowns from 120+ boutiques — measured at home, stitched for your
            big day.
          </p>
          <Countdown end={FESTIVE_WEEK_ENDS_AT} />
          <div className="fu d3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Button to={BRIDAL_FITTING_PATH} endIcon="arrowRight" shine>
              Book bridal fitting
            </Button>
            <Button
              variant="outline"
              href={`#${LOOKBOOK_ID}`}
              onClick={e => {
                e.preventDefault();
                scrollToLookbook();
              }}
            >
              View lookbook
            </Button>
          </div>
        </div>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: { xs: '12px', sm: '16px' },
            pr: { md: 5 },
            maskImage: { md: 'linear-gradient(90deg, transparent, black 18%)' },
            WebkitMaskImage: { md: 'linear-gradient(90deg, transparent, black 18%)' },
          }}
        >
          <Box
            component="img"
            className="fu d1"
            src={festiveHeroImages.main.src}
            alt={festiveHeroImages.main.alt}
            sx={{ ...imgBase, height: { xs: 260, sm: 360 }, borderRadius: '160px 160px 20px 20px', border: `6px solid ${colors.white}` }}
          />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: '12px', sm: '16px' }, pt: { xs: 4, sm: 6 } }}>
            <Box
              component="img"
              className="fu d2"
              src={festiveHeroImages.top.src}
              alt={festiveHeroImages.top.alt}
              sx={{ ...imgBase, height: { xs: 170, sm: 210 }, borderRadius: '20px', border: `4px solid ${colors.white}` }}
            />
            <Box
              component="img"
              className="fu d3"
              src={festiveHeroImages.bottom.src}
              alt={festiveHeroImages.bottom.alt}
              sx={{ ...imgBase, height: { xs: 130, sm: 160 }, borderRadius: '20px', border: `4px solid ${colors.white}` }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
