import { Box } from '@mui/material';
import { Stars } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { testimonials, type Testimonial } from '../../../data/home';
import { colors, fonts } from '../../../theme/tokens';
import { SectionTitle } from './SectionTitle';

function TestimonialCard({ t, delay }: { t: Testimonial; delay: number }) {
  return (
    <Box
      component="figure"
      className={`card-h fu d${delay}`}
      sx={{
        m: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        p: { xs: 3, md: 3.5 },
        borderRadius: '24px',
        background: colors.white,
        border: `1px solid ${colors.border}`,
      }}
    >
      <span aria-hidden="true" style={{ fontFamily: fonts.heading, fontSize: 60, lineHeight: 0.6, color: colors.pink300 }}>
        “
      </span>
      <blockquote style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: colors.textBody }}>{t.quote}</blockquote>
      <Stars value={5} size={16} />
      <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
        <img
          src={t.avatar}
          alt=""
          style={{ width: 54, height: 54, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${colors.tintPink}` }}
        />
        <div>
          <b style={{ fontSize: 16 }}>{t.name}</b>
          <div style={{ fontSize: 13, color: colors.textMuted }}>{t.meta}</div>
        </div>
      </figcaption>
    </Box>
  );
}

/** "LOVED BY WOMEN ACROSS HYDERABAD · Real fits, real stories". */
export function Testimonials() {
  return (
    <Box
      component="section"
      aria-labelledby="home-stories"
      className="wrap"
      sx={{ pt: { xs: 8, md: 11.25 }, display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}
    >
      <SectionTitle id="home-stories" eyebrow="LOVED BY WOMEN ACROSS HYDERABAD" title="Real fits, real stories" />
      <GridContainer spacing={2.75}>
        {testimonials.map((t, i) => (
          <GridItem key={t.name} size={{ xs: 12, md: 4 }}>
            <TestimonialCard t={t} delay={i + 1} />
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
