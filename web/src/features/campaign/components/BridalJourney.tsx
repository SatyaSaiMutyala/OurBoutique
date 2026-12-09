import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { bridalSteps } from '../../../data/campaign';
import { colors } from '../../../theme/tokens';
import { SectionTitle } from '../../home/components/SectionTitle';

/** "BRIDAL JOURNEY" plum band — 5 step cards (5 across at lg, 3 · 2 · 1 below). */
export function BridalJourney() {
  return (
    <Box
      component="section"
      aria-labelledby="festive-journey"
      sx={{
        mt: { xs: 7, md: 10 },
        background: 'linear-gradient(160deg,#A3196A 0%,#7A0A4E 70%,#660C33 100%)',
        color: colors.white,
      }}
    >
      <Box className="wrap" sx={{ py: { xs: 6, md: 8.75 }, display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}>
        <SectionTitle
          id="festive-journey"
          light
          eyebrow="BRIDAL JOURNEY"
          title="Your outfit, planned to the day"
          subtitle="An extra trial fitting is included in every bridal booking."
        />
        <GridContainer component="ol" spacing={2} sx={{ justifyContent: 'center', listStyle: 'none', m: 0, p: 0 }}>
          {bridalSteps.map((s, i) => (
            <GridItem key={s.title} component="li" size={{ xs: 12, sm: 6, md: 4, lg: 12 / 5 }}>
              <div
                className={`fu d${i + 1}`}
                style={{
                  height: '100%',
                  padding: 22,
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: 'rgba(249,161,186,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={s.icon} size={22} color={colors.pink400} strokeWidth={1.8} />
                  </span>
                  <b style={{ fontSize: 13, opacity: 0.7 }}>STEP {i + 1}</b>
                </span>
                <b style={{ fontSize: 17 }}>{s.title}</b>
                <span style={{ fontSize: 14, opacity: 0.85, lineHeight: 1.5 }}>{s.text}</span>
              </div>
            </GridItem>
          ))}
        </GridContainer>
      </Box>
    </Box>
  );
}
