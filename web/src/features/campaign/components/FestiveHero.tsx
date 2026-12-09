import { Box } from '@mui/material';
import { Button, Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { BRIDAL_FITTING_PATH, FESTIVE_WEEK_ENDS_AT, LOOKBOOK_ID, festiveHeroImages } from '../../../data/campaign';
import { colors, fonts } from '../../../theme/tokens';
import { Countdown } from './Countdown';

const imgBase = { width: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' } as const;

/** Festive hero: gold ring · title · live countdown · CTAs · 3-photo collage. */
export function FestiveHero() {
  const scrollToLookbook = () =>
    document.getElementById(LOOKBOOK_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <section
      aria-labelledby="festive-title"
      style={{
        position: 'relative',
        background: 'linear-gradient(120deg,#3C0721 0%,#7A0A4E 55%,#A3196A 100%)',
        color: colors.white,
        overflow: 'hidden',
      }}
    >
      <Box
        component="span"
        aria-hidden="true"
        className="ring"
        sx={{
          position: 'absolute',
          right: '18%',
          top: 80,
          width: { xs: 240, md: 360 },
          height: { xs: 240, md: 360 },
          borderRadius: '50%',
          border: '2px solid rgba(255,209,92,0.35)',
        }}
      />
      <Box className="wrap" sx={{ position: 'relative', py: { xs: 5, md: 8 } }}>
        <GridContainer columnSpacing={5} rowSpacing={5} sx={{ alignItems: 'center' }}>
          <GridItem size={{ xs: 12, md: 6 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <span
                style={{
                  alignSelf: 'flex-start',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 9px',
                  borderRadius: 20,
                  background: colors.gold,
                  color: '#3A2400',
                  fontSize: 13,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon name="gift" size={14} color="#3A2400" strokeWidth={2.2} />
                FESTIVE WEEK · 1–14 DEC
              </span>
              <h1
                id="festive-title"
                className="fu"
                style={{ margin: 0, fontFamily: fonts.heading, fontSize: 'clamp(36px, 5vw, 68px)', fontWeight: 600, lineHeight: 1.05 }}
              >
                The Bridal &amp;
                <br />
                <span style={{ fontStyle: 'italic', color: '#FFD7E8' }}>Festive Edit</span>
              </h1>
              <p className="fu d1" style={{ margin: 0, fontSize: 18, lineHeight: 1.6, opacity: 0.9, maxWidth: 520 }}>
                Maggam blouses, lehenga cholis and designer gowns from 120+ boutiques — measured at home, stitched for your
                big day.
              </p>
              <Countdown end={FESTIVE_WEEK_ENDS_AT} />
              <div className="fu d3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Button variant="pink" to={BRIDAL_FITTING_PATH} endIcon="chevronRight">
                  Book bridal fitting
                </Button>
                <Button
                  variant="ghostLight"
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
          </GridItem>
          <GridItem size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: { xs: '12px', sm: '16px' }, maxWidth: 520 }}>
              <Box
                component="img"
                className="fu d1"
                src={festiveHeroImages.main.src}
                alt={festiveHeroImages.main.alt}
                sx={{
                  ...imgBase,
                  height: { xs: 260, sm: 340 },
                  borderRadius: '160px 160px 20px 20px',
                  border: '6px solid rgba(255,255,255,0.2)',
                }}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: '12px', sm: '16px' }, pt: { xs: 4, sm: 6.25 } }}>
                <Box
                  component="img"
                  className="fu d2"
                  src={festiveHeroImages.top.src}
                  alt={festiveHeroImages.top.alt}
                  sx={{ ...imgBase, height: { xs: 170, sm: 220 }, borderRadius: '20px' }}
                />
                <Box
                  component="img"
                  className="fu d3"
                  src={festiveHeroImages.bottom.src}
                  alt={festiveHeroImages.bottom.alt}
                  sx={{ ...imgBase, height: { xs: 130, sm: 170 }, borderRadius: '20px' }}
                />
              </Box>
            </Box>
          </GridItem>
        </GridContainer>
      </Box>
    </section>
  );
}
