import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { HERO_INTERVAL_MS, heroAvatars, heroSlides } from '../../../data/home';
import { colors, fonts } from '../../../theme/tokens';
import { HeroSearchForm } from './HeroSearchForm';
import { HeroVisual } from './HeroVisual';

/** Home hero: 3 auto-advancing slides (5s) with clickable dots; text + photo re-animate on each change. */
export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const slide = heroSlides[index];

  // Restart the 5s timer whenever the slide changes (also after a dot click).
  useEffect(() => {
    const t = window.setTimeout(() => setIndex(i => (i + 1) % heroSlides.length), HERO_INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [index]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      style={{ background: slide.bg, transition: 'background .8s ease', position: 'relative', overflow: 'hidden' }}
    >
      <Box
        component="span"
        aria-hidden="true"
        className="float"
        sx={{
          position: 'absolute',
          right: '6%',
          top: 40,
          width: { xs: 260, md: 420 },
          height: { xs: 260, md: 420 },
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.35)',
        }}
      />
      <Box className="wrap" sx={{ position: 'relative', pt: { xs: 4, md: 7 }, pb: { xs: 5, md: 8 } }}>
        <GridContainer columnSpacing={5} rowSpacing={5} sx={{ alignItems: 'center' }}>
          <GridItem size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <span
                key={`eyebrow-${index}`}
                className="slidein"
                style={{
                  alignSelf: 'flex-start',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 14px',
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.75)',
                  fontSize: 12.5,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  color: colors.primary,
                }}
              >
                <Icon name="sparkle" size={14} color={colors.primary} fill={colors.pink300} />
                {slide.eyebrow}
              </span>
              <h1
                key={`title-${index}`}
                className="slidein"
                style={{
                  margin: 0,
                  fontFamily: fonts.heading,
                  fontSize: 'clamp(34px, 5vw, 66px)',
                  fontWeight: 600,
                  lineHeight: 1.05,
                  color: colors.heading,
                }}
              >
                {slide.t1}
                <br />
                <span style={{ color: colors.primary, fontStyle: 'italic' }}>{slide.t2}</span>
              </h1>
              <p
                key={`sub-${index}`}
                className="slidein d1"
                style={{ margin: 0, fontSize: 18, lineHeight: 1.6, color: colors.textBody, maxWidth: 520 }}
              >
                {slide.sub}
              </p>

              <HeroSearchForm />

              <div className="fu d3" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex' }}>
                  {heroAvatars.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid #FFFFFF',
                        marginLeft: i === 0 ? 0 : -12,
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontSize: 14, color: colors.textBody }}>
                  <b style={{ color: colors.text }}>50,000+ women</b> got their perfect fit this year
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                {heroSlides.map((s, i) => {
                  const active = i === index;
                  return (
                    <button
                      key={s.eyebrow}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show banner ${i + 1}`}
                      aria-pressed={active}
                      style={{
                        width: active ? 30 : 8,
                        height: 8,
                        borderRadius: 4,
                        border: 'none',
                        background: active ? colors.primary : 'rgba(142,22,85,0.3)',
                        cursor: 'pointer',
                        transition: 'all .35s',
                        padding: 0,
                      }}
                    />
                  );
                })}
              </div>
            </Box>
          </GridItem>
          <GridItem size={{ xs: 12, md: 6 }}>
            <HeroVisual slide={slide} index={index} />
          </GridItem>
        </GridContainer>
      </Box>
    </section>
  );
}
