import { Box } from '@mui/material';
import { SectionTitle } from '../../../components/brand';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { howItWorksSteps } from '../../../data/home';
import { brand, colors, fonts } from '../../../theme/tokens';

/** "How it works" — 5 numbered steps on lavender cards, joined by a soft line (redesign v2 style). */
export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="home-how" style={{ marginTop: 64, scrollMarginTop: 96 }}>
      <SectionTitle id="home-how" subtitle="Book in 2 minutes. Booking is free — you pay only after the home measurement.">
        How Tailoring Works
      </SectionTitle>
      <Box sx={{ position: 'relative' }}>
        <Box
          aria-hidden
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            left: '10%',
            right: '10%',
            top: 46,
            height: 2,
            borderRadius: 2,
            background: '#E9D3E5',
          }}
        />
        <GridContainer component="ol" spacing={2.5} sx={{ listStyle: 'none', m: 0, p: 0, position: 'relative' }}>
          {howItWorksSteps.map((s, i) => (
            <GridItem key={s.title} component="li" size={{ xs: 6, sm: 4, md: 12 / 5 }}>
              <div
                className={`fu d${i + 1}`}
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 10,
                  padding: '18px 14px 22px',
                  boxSizing: 'border-box',
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    width: 60,
                    height: 60,
                    borderRadius: 18,
                    background: brand.lavenderCard,
                    border: `1px solid ${brand.cardBorder}`,
                    boxShadow: brand.cardShadow,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name={s.icon} size={28} color={brand.plum} strokeWidth={1.7} />
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      background: brand.plum,
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: 12.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {i + 1}
                  </span>
                </span>
                <b style={{ fontFamily: fonts.heading, fontSize: 18, color: brand.heading }}>{s.title}</b>
                <span style={{ fontSize: 14.5, lineHeight: 1.5, color: colors.textBody, maxWidth: 220 }}>{s.text}</span>
              </div>
            </GridItem>
          ))}
        </GridContainer>
      </Box>
    </section>
  );
}
