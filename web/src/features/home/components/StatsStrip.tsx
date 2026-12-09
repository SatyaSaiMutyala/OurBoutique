import { Box } from '@mui/material';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { homeStats } from '../../../data/home';
import { colors, fonts } from '../../../theme/tokens';

/** White stats strip under the hero: 50,000+ · 1,200+ · 4.8★ · 24 hrs. */
export function StatsStrip() {
  return (
    <section aria-label="Our numbers" style={{ background: colors.white, borderBottom: `1px solid ${colors.border}` }}>
      <Box className="wrap" sx={{ pt: { xs: 2.5, md: 3.25 }, pb: { xs: 2.5, md: 3.25 } }}>
        <GridContainer spacing={{ xs: 1.5, md: 2.5 }}>
          {homeStats.map((s, i) => (
            <GridItem key={s.label} size={{ xs: 6, md: 3 }}>
              <Box
                className={`fu d${i + 1}`}
                sx={{ display: 'flex', alignItems: 'center', gap: { xs: '10px', sm: '14px' }, py: 1 }}
              >
                <Box
                  component="span"
                  sx={{
                    width: { xs: 44, sm: 52 },
                    height: { xs: 44, sm: 52 },
                    flexShrink: 0,
                    borderRadius: '16px',
                    background: colors.tintPink,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name={s.icon} size={26} color={colors.primary} strokeWidth={1.8} />
                </Box>
                <div style={{ minWidth: 0 }}>
                  <b style={{ fontSize: 'clamp(20px, 5.5vw, 26px)', fontFamily: fonts.heading, color: colors.primaryDeep }}>
                    {s.value}
                  </b>
                  <div style={{ fontSize: 14, color: colors.textMuted }}>{s.label}</div>
                </div>
              </Box>
            </GridItem>
          ))}
        </GridContainer>
      </Box>
    </section>
  );
}
