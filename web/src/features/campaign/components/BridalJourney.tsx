import { Box } from '@mui/material';
import { Icon, SectionHeader } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { bridalSteps } from '../../../data/campaign';
import { brand, colors, fonts } from '../../../theme/tokens';

/** "BRIDAL JOURNEY" — lavender band with 5 numbered step cards joined like the BrandStepper (5 across at lg, 3 · 2 · 1 below). */
export function BridalJourney() {
  return (
    <Box component="section" aria-labelledby="festive-journey" sx={{ mt: { xs: 7, md: 10 }, background: brand.promoLavender }}>
      <Box className="wrap" sx={{ py: { xs: 6, md: 8 }, display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}>
        <SectionHeader
          id="festive-journey"
          eyebrow="BRIDAL JOURNEY"
          title="Your outfit, planned to the day"
          subtitle="An extra trial fitting is included in every bridal booking."
        />
        <GridContainer component="ol" spacing={2} sx={{ justifyContent: 'center', listStyle: 'none', m: 0, p: 0 }}>
          {bridalSteps.map((s, i) => (
            <GridItem key={s.title} component="li" size={{ xs: 12, sm: 6, md: 4, lg: 12 / 5 }}>
              <div
                className={`card-h fu d${i + 1}`}
                style={{
                  height: '100%',
                  padding: 22,
                  borderRadius: 18,
                  background: colors.white,
                  border: `1px solid ${brand.cardBorder}`,
                  boxShadow: brand.cardShadow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: brand.chipTile,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={s.icon} size={22} color={brand.plum} strokeWidth={1.8} />
                  </span>
                  <span
                    aria-label={`Step ${i + 1}`}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 15,
                      background: brand.plum,
                      color: colors.white,
                      fontWeight: 600,
                      fontSize: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {i + 1}
                  </span>
                </span>
                <b style={{ fontSize: 17, fontFamily: fonts.heading, color: brand.heading }}>{s.title}</b>
                <span style={{ fontSize: 14, color: colors.textMuted, lineHeight: 1.5 }}>{s.text}</span>
              </div>
            </GridItem>
          ))}
        </GridContainer>
      </Box>
    </Box>
  );
}
