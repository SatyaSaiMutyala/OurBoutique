import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { howItWorksSteps } from '../../../data/home';
import { colors, gradients } from '../../../theme/tokens';
import { SectionTitle } from './SectionTitle';

/** "HOW IT WORKS" — 5 steps joined by an animated line (5 across from md, 3 · 2 per row below). */
export function HowItWorks() {
  return (
    <Box
      component="section"
      id="how"
      aria-labelledby="home-how"
      sx={{
        background: 'linear-gradient(180deg,#FFF9FB 0%,#FCEAF2 100%)',
        py: { xs: 7, md: 10 },
        mt: { xs: 5, md: 7.5 },
      }}
    >
      <Box className="wrap" sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 4, md: 6 } }}>
        <SectionTitle
          id="home-how"
          eyebrow="HOW IT WORKS"
          title="From your wardrobe to perfect fit in 5 steps"
          subtitle="The same simple flow as our app — book in 2 minutes, track every stitch."
        />
        <Box sx={{ position: 'relative' }}>
          <Box
            component="span"
            aria-hidden="true"
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              left: '10%',
              right: '10%',
              top: 42,
              height: 3,
              background: '#F3D3E1',
            }}
          >
            <span
              className="hfill"
              style={{ display: 'block', height: '100%', background: `linear-gradient(90deg,${colors.accent},${colors.primary})` }}
            />
          </Box>
          <GridContainer component="ol" spacing={3} sx={{ justifyContent: 'center', listStyle: 'none', m: 0, p: 0 }}>
            {howItWorksSteps.map((s, i) => (
              <GridItem key={s.title} component="li" size={{ xs: 6, sm: 4, md: 12 / 5 }}>
                <div
                  className={`fu d${i + 1}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: 12,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <span
                    style={{
                      position: 'relative',
                      width: 84,
                      height: 84,
                      borderRadius: '50%',
                      background: colors.white,
                      border: '2px solid #F3C3D6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 10px 24px rgba(122,10,78,0.12)',
                    }}
                  >
                    <Icon name={s.icon} size={34} color={colors.primary} strokeWidth={1.7} />
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: gradients.primaryButton,
                        color: colors.white,
                        fontWeight: 700,
                        fontSize: 13,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {i + 1}
                    </span>
                  </span>
                  <b style={{ fontSize: 17 }}>{s.title}</b>
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: colors.textBody, maxWidth: 210 }}>{s.text}</span>
                </div>
              </GridItem>
            ))}
          </GridContainer>
        </Box>
      </Box>
    </Box>
  );
}
